import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2, ChevronLeft, ChevronRight, HelpCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

// Dados dos tooltips para cada item dos planos
const tooltipData = {
  consultant: {
    analyses: "Plano Consultant inclui análises completas de apenas 3 experts selecionados automaticamente pelo NEXUS. Ideal para validação rápida.",
    nexusScore: "O NEXUS Score varia de 0-100 e indica a viabilidade geral do seu projeto baseado nas análises dos 3 experts selecionados.",
    teasers: "Você recebe resumos breves (teasers) dos outros 5 experts. Para análises completas deles, você pode fazer upsell por R$50 cada.",
    upsell: "Adicione qualquer expert individual por R$50 para obter sua análise completa. Perfeito para aprofundar em áreas específicas.",
  },
  partner: {
    analyses: "Plano Partner inclui análises completas de todos os 8 experts (IAR, EED, CFO, MKTG, TEND, COO, MONITOR, NEXUS). Cobertura 360°.",
    strategic: "Você recebe um plano estratégico detalhado que integra as análises de todos os 8 experts em uma visão coerente e executável.",
    roadmap: "Roadmap executável de 90 dias com milestones, responsabilidades e KPIs. Pronto para ser implementado pelo seu time.",
    report: "Relatório consolidado completo em PDF com todas as análises, recomendações, riscos e oportunidades em um documento profissional.",
  },
};

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedExpert, setSelectedExpert] = useState<any>(null);
  
  const { data: experts = [] } = trpc.experts.list.useQuery();

  // Auto-slide carousel
  useEffect(() => {
    if (isPaused || experts.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % experts.length);
    }, 4000);
    
    return () => clearInterval(interval);
  }, [isPaused, experts.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % experts.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + experts.length) % experts.length);
  };

  // Calculate visible cards based on screen size
  const getVisibleCards = () => {
    if (typeof window === "undefined") return 1;
    if (window.innerWidth >= 1024) return 4;
    if (window.innerWidth >= 640) return 2;
    return 1;
  };

  const [visibleCards, setVisibleCards] = useState(getVisibleCards());

  useEffect(() => {
    const handleResize = () => setVisibleCards(getVisibleCards());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const visibleExperts = experts.slice(currentSlide, currentSlide + visibleCards);
  if (visibleExperts.length < visibleCards && experts.length > 0) {
    visibleExperts.push(...experts.slice(0, visibleCards - visibleExperts.length));
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1e293b] to-[#0F172A]">
        <div className="container relative z-10 py-20 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-[#FFD700] to-[#FFA500] bg-clip-text text-transparent">
            Orion_Oportunizze Business Copilot
          </h1>
          <p className="text-xl md:text-2xl text-foreground/90 mb-12 max-w-3xl mx-auto">
            Seu Copilot IA High-Performance com 8 Experts para Análises, Viabilidade e Roadmaps Executáveis
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
            <Button 
              size="lg" 
              className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold px-8 py-6 text-lg rounded-xl shadow-lg hover:scale-105 transition-all"
              onClick={() => isAuthenticated ? setLocation("/dashboard") : window.open(getLoginUrl(), "_self")}
            >
              Consultant R$549
            </Button>
            <Button 
              size="lg" 
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-8 py-6 text-lg rounded-xl shadow-lg hover:scale-105 transition-all"
              onClick={() => isAuthenticated ? setLocation("/dashboard") : window.open(getLoginUrl(), "_self")}
            >
              Partner R$1.890
            </Button>
          </div>

          {!isAuthenticated && (
            <Button 
              variant="outline" 
              className="border-primary/50 text-foreground hover:bg-primary/10"
              onClick={() => window.open(getLoginUrl(), "_self")}
            >
              Login
            </Button>
          )}
        </div>
      </section>

      {/* Experts Gallery */}
      <section className="py-20 bg-card">
        <div className="container">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 text-primary">
            Conheça Nossos 8 Experts IA – Orquestrados pelo NEXUS
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Cada expert traz uma especialidade única para analisar seu negócio de forma completa e estratégica
          </p>

          <div 
            className="relative"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Carousel Controls */}
            <button
              onClick={prevSlide}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-background/80 hover:bg-background p-2 rounded-full shadow-lg"
              aria-label="Previous"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-background/80 hover:bg-background p-2 rounded-full shadow-lg"
              aria-label="Next"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Cards Container */}
            <div className="overflow-hidden px-12">
              <div className="flex gap-4 transition-transform duration-500">
                {visibleExperts.map((expert, idx) => (
                  <Card
                    key={`${expert.code}-${idx}`}
                    className="flex-shrink-0 w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-0.75rem)] hover:scale-105 hover:border-primary transition-all duration-300 cursor-pointer"
                    onClick={() => setSelectedExpert(expert)}
                  >
                    <CardHeader>
                      <div className="text-5xl mb-4 text-center">{expert.icon}</div>
                      <CardTitle className="text-center text-primary">{expert.name}</CardTitle>
                      <CardDescription className="text-center font-semibold">{expert.title}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-4">
                        {expert.description}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tiers Section */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Consultant Tier */}
            <Card className="border-[#FFA500]/50 hover:border-[#FFA500] transition-colors bg-gradient-to-br from-[#FFA500]/10 to-[#FFD700]/5">
              <CardHeader>
                <CardTitle className="text-2xl bg-gradient-to-r from-[#FFA500] to-[#FFD700] bg-clip-text text-transparent">Plano Consultant - R$549</CardTitle>
                <CardDescription>Validação Rápida e Objetiva</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm">
                  NEXUS seleciona 3 experts automaticamente (ex. IAR, EED, NEXUS), análise focada, 
                  NEXUS Score probabilístico (🟢85-100 Alta), insights básicos acionáveis, riscos iniciais, 
                  KPIs validação. Teaser resumos outros experts para upsell R$50 avulso.
                </p>
                <ul className="text-sm space-y-2 list-disc list-inside text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <span>3 análises completas de experts selecionados</span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-4 h-4 cursor-help text-muted-foreground hover:text-foreground" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        {tooltipData.consultant.analyses}
                      </TooltipContent>
                    </Tooltip>
                  </li>
                  <li className="flex items-center gap-2">
                    <span>NEXUS Score de viabilidade</span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-4 h-4 cursor-help text-muted-foreground hover:text-foreground" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        {tooltipData.consultant.nexusScore}
                      </TooltipContent>
                    </Tooltip>
                  </li>
                  <li className="flex items-center gap-2">
                    <span>Resumos teasers dos outros 5 experts</span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-4 h-4 cursor-help text-muted-foreground hover:text-foreground" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        {tooltipData.consultant.teasers}
                      </TooltipContent>
                    </Tooltip>
                  </li>
                  <li className="flex items-center gap-2">
                    <span>Opção de adicionar experts por R$50 cada</span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-4 h-4 cursor-help text-muted-foreground hover:text-foreground" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        {tooltipData.consultant.upsell}
                      </TooltipContent>
                    </Tooltip>
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full bg-[#FFA500] hover:bg-[#FF9500] text-white font-semibold"
                  onClick={() => isAuthenticated ? setLocation("/dashboard") : window.open(getLoginUrl(), "_self")}
                >
                  Escolher Consultant
                </Button>
              </CardFooter>
            </Card>

            {/* Partner Tier */}
            <Card className="border-primary/50 hover:border-primary transition-colors">
              <CardHeader>
                <CardTitle className="text-2xl text-primary">Plano Partner - R$1.890</CardTitle>
                <CardDescription>Análise Completa Integrada</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm">
                  Todos 8 experts, plano estratégico detalhado, roadmap 90 dias, conteúdo execução, 
                  riscos/mitigações, KPIs acompanhamento. Relatório Estratégico consolidado para 
                  journeys complexos.
                </p>
                <ul className="text-sm space-y-2 list-disc list-inside text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <span>Análises completas dos 8 experts</span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-4 h-4 cursor-help text-muted-foreground hover:text-foreground" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        {tooltipData.partner.analyses}
                      </TooltipContent>
                    </Tooltip>
                  </li>
                  <li className="flex items-center gap-2">
                    <span>Plano estratégico detalhado</span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-4 h-4 cursor-help text-muted-foreground hover:text-foreground" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        {tooltipData.partner.strategic}
                      </TooltipContent>
                    </Tooltip>
                  </li>
                  <li className="flex items-center gap-2">
                    <span>Roadmap executável de 90 dias</span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-4 h-4 cursor-help text-muted-foreground hover:text-foreground" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        {tooltipData.partner.roadmap}
                      </TooltipContent>
                    </Tooltip>
                  </li>
                  <li className="flex items-center gap-2">
                    <span>Relatório consolidado completo</span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-4 h-4 cursor-help text-muted-foreground hover:text-foreground" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        {tooltipData.partner.report}
                      </TooltipContent>
                    </Tooltip>
                  </li>
                </ul>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                  onClick={() => isAuthenticated ? setLocation("/dashboard") : window.open(getLoginUrl(), "_self")}
                >
                  Escolher Partner
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      {/* Expert Modal */}
      <Dialog open={!!selectedExpert} onOpenChange={() => setSelectedExpert(null)}>
        <DialogContent>
          <DialogHeader>
            <div className="text-5xl mb-4 text-center">{selectedExpert?.icon}</div>
            <DialogTitle className="text-center text-2xl text-primary">{selectedExpert?.name}</DialogTitle>
            <DialogDescription className="text-center font-semibold text-lg">
              {selectedExpert?.title}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm">{selectedExpert?.description}</p>
            <Button 
              className="w-full"
              onClick={() => {
                setSelectedExpert(null);
                if (isAuthenticated) {
                  setLocation("/dashboard");
                } else {
                  window.open(getLoginUrl(), "_self");
                }
              }}
            >
              Adicionar por R$50 no Dashboard
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
