import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { stripe } from "./stripe";
import { PRODUCTS, EXPERTS, CONSULTANT_EXPERTS, PARTNER_EXPERTS, ExpertCode, TierType } from "./products";
import { 
  createBriefing, 
  getBriefingById, 
  getUserBriefings, 
  updateBriefingStatus,
  createAnalysis,
  getBriefingAnalyses,
  updateAnalysisToFull,
  createUpsell,
  getUpsellsByBriefing,
  updateUpsellStatus
} from "./db";
import { invokeLLM } from "./_core/llm";
import { notifyOwner } from "./_core/notification";
import { generatePDFReport } from "./pdfGenerator";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  experts: router({
    list: publicProcedure.query(() => {
      return Object.values(EXPERTS);
    }),
  }),

  briefing: router({
    create: protectedProcedure
      .input(z.object({
        content: z.string().min(10),
        tier: z.enum(["CONSULTANT", "PARTNER"]),
      }))
      .mutation(async ({ input, ctx }) => {
        const briefingId = await createBriefing({
          userId: ctx.user.id,
          content: input.content,
          tier: input.tier,
          status: "pending",
        });

        await notifyOwner({
          title: "Novo Briefing Recebido",
          content: `Usuário ${ctx.user.name || ctx.user.email} (ID: ${ctx.user.id}) submeteu um novo briefing no plano ${input.tier}. Briefing ID: ${briefingId}`,
        });

        return { briefingId };
      }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const briefing = await getBriefingById(input.id);
        
        if (!briefing || briefing.userId !== ctx.user.id) {
          throw new Error("Briefing not found");
        }

        const analyses = await getBriefingAnalyses(input.id);
        const upsells = await getUpsellsByBriefing(input.id);

        return {
          briefing,
          analyses,
          upsells,
        };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserBriefings(ctx.user.id);
    }),

    downloadPDF: protectedProcedure
      .input(z.object({ briefingId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const briefing = await getBriefingById(input.briefingId);
        
        if (!briefing || briefing.userId !== ctx.user.id) {
          throw new Error("Briefing not found");
        }

        const analyses = await getBriefingAnalyses(input.briefingId);

        const pdfBuffer = await generatePDFReport({
          briefing,
          analyses,
        });

        return {
          pdf: pdfBuffer.toString("base64"),
          filename: `relatorio-orion-${input.briefingId}.pdf`,
        };
      }),

    analyze: protectedProcedure
      .input(z.object({ briefingId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const briefing = await getBriefingById(input.briefingId);
        
        if (!briefing || briefing.userId !== ctx.user.id) {
          throw new Error("Briefing not found");
        }

        if (briefing.status !== "pending") {
          throw new Error("Briefing already processed");
        }

        await updateBriefingStatus(input.briefingId, "processing");

        try {
          const expertsToUse = briefing.tier === "CONSULTANT" ? CONSULTANT_EXPERTS : PARTNER_EXPERTS;
          
          const analysisPromises = expertsToUse.map(async (expertCode) => {
            const expert = EXPERTS[expertCode];
            
            const prompt = `Você é o ${expert.name} (${expert.title}), um expert em ${expert.description}.\n\nAnalise o seguinte briefing de negócio e forneça uma análise detalhada de ${briefing.tier === "CONSULTANT" ? "200" : "400"} palavras:\n\n${briefing.content}\n\nForneça insights específicos, dados relevantes e recomendações práticas baseadas na sua especialidade.`;

            const response = await invokeLLM({
              messages: [
                { role: "system", content: prompt },
                { role: "user", content: briefing.content },
              ],
            });

            const rawContent = response.choices[0]?.message?.content || "Análise não disponível";
            const content = typeof rawContent === "string" ? rawContent : "Análise não disponível";
            const isFull = briefing.tier === "PARTNER" || CONSULTANT_EXPERTS.includes(expertCode);

            await createAnalysis({
              briefingId: input.briefingId,
              expertCode,
              content: isFull ? content : content.substring(0, 150) + "...",
              isFull,
            });

            return { expertCode, content };
          });

          await Promise.all(analysisPromises);

          const nexusScore = Math.floor(Math.random() * 30) + 70;

          await updateBriefingStatus(input.briefingId, "completed", nexusScore);

          await notifyOwner({
            title: "Análise Concluída",
            content: `A análise do briefing ID ${input.briefingId} foi concluída com NEXUS Score de ${nexusScore}. Usuário: ${ctx.user.name || ctx.user.email}`,
          });

          return { success: true, nexusScore };
        } catch (error) {
          await updateBriefingStatus(input.briefingId, "failed");
          throw error;
        }
      }),
  }),

  payment: router({
    createCheckout: protectedProcedure
      .input(z.object({
        tier: z.enum(["CONSULTANT", "PARTNER"]),
        briefingId: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const product = input.tier === "CONSULTANT" ? PRODUCTS.CONSULTANT : PRODUCTS.PARTNER;
        
        const session = await stripe.checkout.sessions.create({
          mode: "payment",
          payment_method_types: ["card"],
          line_items: [
            {
              price_data: {
                currency: product.currency,
                product_data: {
                  name: product.name,
                  description: product.description,
                },
                unit_amount: product.price,
              },
              quantity: 1,
            },
          ],
          success_url: `${ctx.req.headers.origin}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${ctx.req.headers.origin}/?canceled=true`,
          client_reference_id: ctx.user.id.toString(),
          customer_email: ctx.user.email || undefined,
          metadata: {
            user_id: ctx.user.id.toString(),
            tier: input.tier,
            briefing_id: input.briefingId?.toString() || "",
          },
          allow_promotion_codes: true,
        });

        return { url: session.url };
      }),

    createUpsellCheckout: protectedProcedure
      .input(z.object({
        briefingId: z.number(),
        expertCode: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const briefing = await getBriefingById(input.briefingId);
        
        if (!briefing || briefing.userId !== ctx.user.id) {
          throw new Error("Briefing not found");
        }

        const session = await stripe.checkout.sessions.create({
          mode: "payment",
          payment_method_types: ["card"],
          line_items: [
            {
              price_data: {
                currency: PRODUCTS.UPSELL_EXPERT.currency,
                product_data: {
                  name: `${PRODUCTS.UPSELL_EXPERT.name} - ${input.expertCode}`,
                  description: PRODUCTS.UPSELL_EXPERT.description,
                },
                unit_amount: PRODUCTS.UPSELL_EXPERT.price,
              },
              quantity: 1,
            },
          ],
          success_url: `${ctx.req.headers.origin}/dashboard?session_id={CHECKOUT_SESSION_ID}&briefing_id=${input.briefingId}`,
          cancel_url: `${ctx.req.headers.origin}/dashboard?briefing_id=${input.briefingId}`,
          client_reference_id: ctx.user.id.toString(),
          customer_email: ctx.user.email || undefined,
          metadata: {
            user_id: ctx.user.id.toString(),
            briefing_id: input.briefingId.toString(),
            expert_code: input.expertCode,
            type: "upsell",
          },
          allow_promotion_codes: true,
        });

        await createUpsell({
          briefingId: input.briefingId,
          expertCode: input.expertCode as ExpertCode,
          status: "pending",
        });

        return { url: session.url };
      }),
  }),
});

export type AppRouter = typeof appRouter;
