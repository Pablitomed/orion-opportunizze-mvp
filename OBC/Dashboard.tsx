import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Download, FileText, FileSpreadsheet, FileDown } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Streamdown } from "streamdown";
import { useLocation, useSearch } from "wouter";

export default function Dashboard() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(useSearch());
  const briefingIdParam = searchParams.get("briefing_id");

  const [briefingContent, setBriefingContent] = useState("");
  const [selectedTier, setSelectedTier] = useState<"CONSULTANT" | "PARTNER">("CONSULTANT");
  const [currentBriefingId, setCurrentBriefingId] = useState<number | null>(
    briefingIdParam ? parseInt(briefingIdParam) : null
  );

  const utils = trpc.useUtils();

  const { data: briefingsData } = trpc.briefing.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: currentBriefing, isLoading: briefingLoading } = trpc.briefing.get.useQuery(
    { id: currentBriefingId! },
    { enabled: !!currentBriefingId }
  );

  const createBriefingMutation = trpc.briefing.create.useMutation({
    onSuccess: (data) => {
      toast.success("Briefing criado com sucesso!");
      setCurrentBriefingId(data.briefingId);
      setBriefingContent("");
      utils.briefing.list.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro ao criar briefing: ${error.message}`);
    },
  });

  const analyzeMutation = trpc.briefing.analyze.useMutation({
    onSuccess: (data) => {
      toast.success(`Análise concluída! NEXUS Score: ${data.nexusScore}`);
      utils.briefing.get.invalidate({ id: currentBriefingId! });
      utils.briefing.list.invalidate();
    },
    onError: (error) => {
      toast.error(`Erro na análise: ${error.message}`);
    },
  });

  const createCheckoutMutation = trpc.payment.createCheckout.useMutation({
    onSuccess: (data) => {
      if (data.url) {
        toast.info("Redirecionando para checkout...");
        window.open(data.url, "_blank");
      }
    },
    onError: (error) => {
      toast.error(`Erro ao criar checkout: ${error.message}`);
    },
  });

  const createUpsellCheckoutMutation = trpc.payment.createUpsellCheckout.useMutation({
    onSuccess: (data) => {
      if (data.url) {
        toast.info("Redirecionando para checkout de upsell...");
        window.open(data.url, "_blank");
      }
    },
    onError: (error) => {
      toast.error(`Erro ao criar checkout: ${error.message}`);
    },
  });

  const handleSubmitBriefing = () => {
    if (!briefingContent.trim() || briefingContent.length < 10) {
      toast.error("Por favor, descreva seu briefing com pelo menos 10 caracteres");
      return;
    }

    createBriefingMutation.mutate({
      content: briefingContent,
      tier: selectedTier,
    });
  };

  const handleAnalyze = () => {
    if (!currentBriefingId) return;
    analyzeMutation.mutate({ briefingId: currentBriefingId });
  };

  const handlePurchaseTier = () => {
    createCheckoutMutation.mutate({
      tier: selectedTier,
      briefingId: currentBriefingId || undefined,
    });
  };

  const handleUpsell = (expertCode: string) => {
    if (!currentBriefingId) return;
    createUpsellCheckoutMutation.mutate({
      briefingId: currentBriefingId,
      expertCode: expertCode as string,
    });
  };

  const getScoreColor = (score?: number) => {
    if (!score) return "text-muted-foreground";
    if (score >= 85) return "text-green-500";
    if (score >= 70) return "text-yellow-500";
    if (score >= 50) return "text-orange-500";
    return "text-red-500";
  };

  const getScoreEmoji = (score?: number) => {
    if (!score) return "⚪";
    if (score >= 85) return "🟢";
    if (score >= 70) return "🟡";
    if (score >= 50) return "🟠";
    return "🔴";
  };

  const downloadPDFMutation = trpc.briefing.downloadPDF.useMutation({
    onSuccess: (data) => {
      const blob = new Blob([Uint8Array.from(atob(data.pdf), c => c.charCodeAt(0))], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = data.filename;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF baixado com sucesso!");
    },
    onError: (error) => {
      toast.error(`Erro ao gerar PDF: ${error.message}`);
    },
  });

  const downloadReport = (format: "txt" | "csv") => {
    if (!currentBriefing) return;

    let content = "";
    const analyses = currentBriefing.analyses || [];

    if (format === "txt") {
      content = `RELATÓRIO ESTRATÉGICO - ORION_OPORTUNIZZE\n\n`;
      content += `NEXUS Score: ${currentBriefing.briefing.nexusScore || "Pendente"}\n`;
      content += `Tier: ${currentBriefing.briefing.tier}\n`;
      content += `Data: ${new Date(currentBriefing.briefing.createdAt).toLocaleDateString("pt-BR")}\n\n`;
      content += `BRIEFING:\n${currentBriefing.briefing.content}\n\n`;
      content += `ANÁLISES DOS EXPERTS:\n\n`;

      analyses.forEach((analysis) => {
        content += `--- ${analysis.expertCode} ---\n`;
        content += `${analysis.content}\n\n`;
      });
    } else {
      content = "Expert,Análise,Completa\n";
      analyses.forEach((analysis) => {
        const cleanContent = analysis.content.replace(/"/g, '""').replace(/\n/g, " ");
        content += `"${analysis.expertCode}","${cleanContent}","${analysis.isFull ? "Sim" : "Não"}"\n`;
      });
    }

    const blob = new Blob([content], { type: format === "txt" ? "text/plain" : "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `relatorio-orion-${currentBriefing.briefing.id}.${format}`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success(`Relatório baixado em formato ${format.toUpperCase()}`);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    setLocation("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Bem-vindo, {user?.name || user?.email}! Crie seu briefing e receba análises estratégicas dos nossos 8 experts IA.
          </p>
        </div>

        {/* Briefing Form */}
        {!currentBriefingId && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Novo Briefing Estratégico</CardTitle>
              <CardDescription>
                Descreva sua ideia, problema ou oportunidade de negócio para receber análises personalizadas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Descreva sua ideia de negócio, desafio estratégico ou oportunidade de mercado..."
                value={briefingContent}
                onChange={(e) => setBriefingContent(e.target.value)}
                rows={6}
                className="resize-none"
              />
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Selecione o Plano</label>
                  <Select value={selectedTier} onValueChange={(value: any) => setSelectedTier(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CONSULTANT">Consultant - R$549</SelectItem>
                      <SelectItem value="PARTNER">Partner - R$1.890</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex gap-4">
              <Button
                onClick={handleSubmitBriefing}
                disabled={createBriefingMutation.isPending}
                className="flex-1"
              >
                {createBriefingMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Criando...
                  </>
                ) : (
                  "Criar Briefing"
                )}
              </Button>
              <Button
                variant="outline"
                onClick={handlePurchaseTier}
                disabled={createCheckoutMutation.isPending}
              >
                Pagar Agora
              </Button>
            </CardFooter>
          </Card>
        )}

        {/* Current Briefing Analysis */}
        {currentBriefingId && (
          <>
            {briefingLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : currentBriefing ? (
              <>
                {/* NEXUS Score Header */}
                <Card className="mb-8 border-primary/50">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Seu Relatório Estratégico</span>
                      <span className={`text-3xl ${getScoreColor(currentBriefing.briefing.nexusScore ?? undefined)}`}>
                        {getScoreEmoji(currentBriefing.briefing.nexusScore ?? undefined)} NEXUS Score:{" "}
                        {currentBriefing.briefing.nexusScore || "Pendente"}
                      </span>
                    </CardTitle>
                    <CardDescription>
                      Plano: {currentBriefing.briefing.tier} | Status: {currentBriefing.briefing.status}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      <strong>Seu Briefing:</strong> {currentBriefing.briefing.content}
                    </p>
                    {currentBriefing.briefing.status === "pending" && (
                      <Button onClick={handleAnalyze} disabled={analyzeMutation.isPending}>
                        {analyzeMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            NEXUS Orquestrando...
                          </>
                        ) : (
                          "Iniciar Análise com NEXUS"
                        )}
                      </Button>
                    )}
                  </CardContent>
                </Card>

                {/* Expert Analyses */}
                {currentBriefing.analyses && currentBriefing.analyses.length > 0 && (
                  <>
                    <div className="grid md:grid-cols-2 gap-6 mb-8">
                      {currentBriefing.analyses.map((analysis) => (
                        <Card key={analysis.id} className={analysis.isFull ? "border-primary/30" : "border-muted"}>
                          <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                              <span>{analysis.expertCode}</span>
                              {!analysis.isFull && (
                                <span className="text-xs bg-muted px-2 py-1 rounded">Resumo</span>
                              )}
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <Streamdown>{analysis.content}</Streamdown>
                          </CardContent>
                          {!analysis.isFull && (
                            <CardFooter>
                              <Button
                                size="sm"
                                variant="outline"
                                className="w-full"
                                onClick={() => handleUpsell(analysis.expertCode as string)}
                                disabled={createUpsellCheckoutMutation.isPending}
                              >
                                Adicionar Completa R$50
                              </Button>
                            </CardFooter>
                          )}
                        </Card>
                      ))}
                    </div>

                    {/* Download Report */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Gerar Relatório Estratégico</CardTitle>
                        <CardDescription>Baixe suas análises em diferentes formatos</CardDescription>
                      </CardHeader>
                      <CardFooter className="flex flex-wrap gap-4">
                        <Button 
                          onClick={() => downloadPDFMutation.mutate({ briefingId: currentBriefingId })}
                          disabled={downloadPDFMutation.isPending}
                          className="bg-primary hover:bg-primary/90 text-primary-foreground"
                        >
                          {downloadPDFMutation.isPending ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Gerando PDF...
                            </>
                          ) : (
                            <>
                              <FileDown className="w-4 h-4 mr-2" />
                              Baixar PDF
                            </>
                          )}
                        </Button>
                        <Button onClick={() => downloadReport("txt")} variant="outline">
                          <FileText className="w-4 h-4 mr-2" />
                          Baixar TXT
                        </Button>
                        <Button onClick={() => downloadReport("csv")} variant="outline">
                          <FileSpreadsheet className="w-4 h-4 mr-2" />
                          Baixar CSV
                        </Button>
                      </CardFooter>
                    </Card>
                  </>
                )}

                {/* Back to New Briefing */}
                <div className="mt-8 text-center">
                  <Button variant="ghost" onClick={() => setCurrentBriefingId(null)}>
                    Criar Novo Briefing
                  </Button>
                </div>
              </>
            ) : null}
          </>
        )}

        {/* Previous Briefings */}
        {briefingsData && briefingsData.length > 0 && !currentBriefingId && (
          <Card>
            <CardHeader>
              <CardTitle>Seus Briefings Anteriores</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {briefingsData.map((briefing) => (
                  <div
                    key={briefing.id}
                    className="p-4 border rounded-lg cursor-pointer hover:border-primary transition-colors"
                    onClick={() => setCurrentBriefingId(briefing.id)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-semibold">{briefing.tier}</span>
                      <span className={`text-sm ${getScoreColor(briefing.nexusScore ?? undefined)}`}>
                        {getScoreEmoji(briefing.nexusScore ?? undefined)} Score: {briefing.nexusScore || "Pendente"}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{briefing.content}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(briefing.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
