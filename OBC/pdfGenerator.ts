import PDFDocument from "pdfkit";
import { Briefing, Analysis } from "../drizzle/schema";
import { EXPERTS } from "./products";

interface PDFData {
  briefing: Briefing;
  analyses: Analysis[];
}

export async function generatePDFReport(data: PDFData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: {
          top: 50,
          bottom: 50,
          left: 50,
          right: 50,
        },
      });

      const chunks: Buffer[] = [];

      doc.on("data", (chunk) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      // Header with gradient effect (simulated with rectangles)
      doc.rect(0, 0, 612, 120).fill("#0F172A");
      
      // Title
      doc.fontSize(28)
        .fillColor("#FFD700")
        .font("Helvetica-Bold")
        .text("Orion_Oportunizze", 50, 30, { align: "center" });
      
      doc.fontSize(16)
        .fillColor("#FFFFFF")
        .font("Helvetica")
        .text("Relatório Estratégico de Análise", 50, 65, { align: "center" });

      // Reset position after header
      doc.moveDown(3);

      // NEXUS Score Section
      const scoreY = 140;
      doc.fontSize(14)
        .fillColor("#0F172A")
        .font("Helvetica-Bold")
        .text("NEXUS Score de Viabilidade", 50, scoreY);

      const score = data.briefing.nexusScore || 0;
      const scoreColor = score >= 85 ? "#22c55e" : score >= 70 ? "#eab308" : score >= 50 ? "#f97316" : "#ef4444";
      const scoreLabel = score >= 85 ? "Alta Viabilidade" : score >= 70 ? "Viabilidade Média" : score >= 50 ? "Viabilidade Moderada" : "Baixa Viabilidade";

      doc.fontSize(48)
        .fillColor(scoreColor)
        .font("Helvetica-Bold")
        .text(score.toString(), 50, scoreY + 25);

      doc.fontSize(12)
        .fillColor("#64748b")
        .font("Helvetica")
        .text(scoreLabel, 120, scoreY + 45);

      // Metadata
      doc.fontSize(10)
        .fillColor("#64748b")
        .text(`Plano: ${data.briefing.tier}`, 50, scoreY + 70)
        .text(`Data: ${new Date(data.briefing.createdAt).toLocaleDateString("pt-BR")}`, 50, scoreY + 85)
        .text(`Status: ${data.briefing.status}`, 50, scoreY + 100);

      // Briefing Section
      doc.moveDown(2);
      const briefingY = doc.y + 20;
      
      doc.fontSize(16)
        .fillColor("#0F172A")
        .font("Helvetica-Bold")
        .text("Briefing Empresarial", 50, briefingY);

      doc.fontSize(11)
        .fillColor("#334155")
        .font("Helvetica")
        .text(data.briefing.content, 50, briefingY + 25, {
          width: 512,
          align: "justify",
        });

      // Add new page for analyses
      doc.addPage();

      // Analyses Section
      doc.fontSize(18)
        .fillColor("#0F172A")
        .font("Helvetica-Bold")
        .text("Análises dos Experts", 50, 50);

      let currentY = 90;

      data.analyses.forEach((analysis, index) => {
        const expert = EXPERTS[analysis.expertCode as keyof typeof EXPERTS];
        
        // Check if we need a new page
        if (currentY > 700) {
          doc.addPage();
          currentY = 50;
        }

        // Expert header with colored background
        doc.rect(50, currentY, 512, 35)
          .fill("#f1f5f9");

        doc.fontSize(14)
          .fillColor("#0F172A")
          .font("Helvetica-Bold")
          .text(`${expert?.name || analysis.expertCode}`, 60, currentY + 10);

        doc.fontSize(10)
          .fillColor("#64748b")
          .font("Helvetica-Oblique")
          .text(expert?.title || "", 60, currentY + 28);

        currentY += 45;

        // Analysis content
        doc.fontSize(10)
          .fillColor("#334155")
          .font("Helvetica")
          .text(analysis.content, 50, currentY, {
            width: 512,
            align: "justify",
          });

        // Calculate text height to update currentY
        const textHeight = doc.heightOfString(analysis.content, {
          width: 512,
          align: "justify",
        });

        currentY += textHeight + 30;

        // Full/Teaser badge
        if (!analysis.isFull) {
          doc.fontSize(9)
            .fillColor("#f97316")
            .font("Helvetica-Bold")
            .text("[Resumo - Análise completa disponível por R$50]", 50, currentY - 20);
        }

        // Separator line
        if (index < data.analyses.length - 1) {
          doc.strokeColor("#e2e8f0")
            .lineWidth(1)
            .moveTo(50, currentY)
            .lineTo(562, currentY)
            .stroke();
          
          currentY += 20;
        }
      });

      // Add footer to current page
      doc.fontSize(8)
        .fillColor("#94a3b8")
        .font("Helvetica")
        .text(
          "Orion_Oportunizze Business Copilot | Relatório Estratégico",
          50,
          750,
          { align: "center", width: 512 }
        );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}
