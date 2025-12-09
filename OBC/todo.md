# Orion_Oportunizze - Lista de Funcionalidades

## Backend & Database
- [x] Configurar schema do banco de dados (briefings, análises, pagamentos, upsells)
- [x] Adicionar integração Stripe para processamento de pagamentos
- [x] Implementar tRPC procedures para briefings e análises
- [x] Integrar LLM para processar briefings e gerar análises dos 8 experts
- [x] Criar sistema de notificação automática para proprietário
- [x] Implementar lógica de NEXUS Score (0-100 com ponderação)
- [x] Criar procedures para upsell de experts individuais (R$50)
- [ ] Implementar geração de relatórios em múltiplos formatos (PDF/CSV/Texto)

## Frontend - Hero Section
- [x] Criar Hero Section com gradiente navy/indigo
- [x] Adicionar título dourado "Orion_Oportunizze Business Copilot"
- [x] Implementar subtexto descritivo
- [x] Criar CTAs para planos Consultant (R$549) e Partner (R$1.890)
- [x] Adicionar botão "Login com Stripe" no canto direito

## Frontend - Galeria de Experts
- [x] Implementar carrossel horizontal responsivo (8 experts)
- [x] Criar cards para IAR, EED, CFO, MKTG, TEND, COO, MONITOR, NEXUS
- [x] Adicionar auto-slide (4s), arrows, swipe mobile, pause hover
- [x] Implementar modal teaser ao clicar em card (resumo + CTA upsell R$50)
- [x] Adicionar animações hover (scale 1.1, borda dourada)

## Frontend - Seção de Tiers
- [x] Criar grid responsivo 1fr 1fr (stack mobile)
- [x] Implementar card Consultant (verde) com descrição e bullets expansíveis
- [x] Implementar card Partner (dourado) com descrição e bullets expansíveis
- [x] Adicionar CTAs "Escolher Consultant" e "Escolher Partner"

## Frontend - Formulário de Briefing
- [x] Criar textarea grande centralizado para briefing
- [x] Implementar botão "Inicie Análise com NEXUS"
- [x] Adicionar gauge NEXUS Score animado (círculo com conic-gradient)
- [x] Implementar animação de rotação do gauge

## Frontend - Dashboard Pós-Autenticação
- [x] Criar layout de dashboard com header dinâmico (NEXUS Score)
- [x] Implementar grid 2-4 col responsivo (mobile 1 col)
- [x] Criar 8 cards de experts com ícone, nome e recomendação
- [x] Implementar lógica Consultant: 3 full + 5 resumo com botão upsell
- [x] Implementar lógica Partner: todos 8 full
- [x] Adicionar botão "Adicionar Completa R$50" para resumos
- [x] Criar botão "Gerar Relatório Estratégico" (sticky mobile, dropdown PDF/CSV/Texto)

## Integração & Autenticação
- [x] Configurar autenticação via Stripe/OAuth
- [x] Implementar redirecionamento para checkout Stripe
- [x] Criar fluxo de pagamento para planos Consultant e Partner
- [x] Implementar checkout mini para upsells de R$50
- [x] Adicionar loading spinner "NEXUS Orquestrando..."

## Estilo & Responsividade
- [x] Aplicar paleta de cores (Navy #0F172A, Neutro #f5f7fa, Verde #4a90e2, Dourado #FFD700)
- [x] Configurar tipografia bold sans-serif (Inter/Arial)
- [x] Implementar animações Fibonacci-like (hover scale 1.05, fade 0.5s)
- [x] Adicionar border-radius 10-15px e shadows suaves
- [x] Garantir mobile-first responsivo (sem overflow, width 100%, max-width 1200px)
- [x] Configurar viewport meta tag

## Testes & Validação
- [x] Criar testes Vitest para procedures principais
- [x] Testar fluxo completo de briefing até relatório
- [x] Validar integração Stripe em ambiente de teste
- [x] Testar responsividade em múltiplos dispositivos

## Página Web Estática de Apresentação
- [x] Criar página web estática interativa com resultados
- [x] Adicionar gráficos e visualizações de dados
- [x] Implementar design moderno e profissional

## Exportação de Relatórios PDF
- [x] Instalar biblioteca jsPDF ou PDFKit para geração de PDF
- [x] Criar helper de geração de PDF com layout profissional
- [x] Implementar tRPC procedure para gerar PDF do relatório
- [x] Adicionar botão de download PDF no Dashboard
- [x] Testar geração de PDF com dados reais


## Ajustes de Acessibilidade
- [x] Ajustar cores do card Consultant para laranja claro (melhorar contraste)
- [x] Implementar tooltips informativos nos itens de cada plano
