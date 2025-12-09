import streamlit as st
import pandas as pd
from datetime import datetime
import json
from experts.nexus import NEXUS
from experts.expert_iar import ExpertIAR
from utils.export import export_to_markdown

st.set_page_config(
    page_title="Oportunize Business Copilot",
    page_icon="🎯",
    layout="wide",
    initial_sidebar_state="expanded"
)

if "historico" not in st.session_state:
    st.session_state.historico = []
if "nexus" not in st.session_state:
    st.session_state.nexus = NEXUS()
if "expert_iar" not in st.session_state:
    st.session_state.expert_iar = ExpertIAR()

with st.sidebar:
    st.markdown("# 🎯 Oportunize")
    st.markdown("### Business Copilot")
    st.markdown("---")

    pagina = st.radio(
        "Navegação",
        ["🏠 Início", "🔍 Explorar Experts", "⚡ Análise Rápida", "📊 Histórico"],
        label_visibility="collapsed"
    )

    st.markdown("---")
    st.markdown("### Status dos Experts")

    experts_status = st.session_state.nexus.get_experts_catalog()
    for expert_id, info in experts_status.items():
        status_icon = "✅" if info["status"] == "active" else "🔜"
        st.markdown(f"{info['icon']} **{expert_id}** {status_icon}")

if pagina == "🏠 Início":
    st.title("🎯 Oportunize Business Copilot")
    st.markdown("**Inteligência de Negócios Orientada por IA**")
    st.markdown("---")

    st.markdown("## 🧭 NEXUS - Seu Guia Inteligente")

    user_need = st.text_area(
        "Descreva sua necessidade de negócio:",
        placeholder="Ex: Preciso mapear oportunidades no setor bancário...",
        height=100
    )

    if st.button("🎯 Recomendar Expert"):
        if user_need:
            recomendacao = st.session_state.nexus.recommend_expert(user_need)
            expert_info = st.session_state.nexus.get_expert_info(recomendacao)

            st.success(f"✅ Recomendação: **{expert_info['name']}**")
            st.info(expert_info["description"])

            if expert_info["status"] == "active":
                st.info("👉 Vá para **⚡ Análise Rápida** no menu lateral!")
        else:
            st.warning("⚠️ Por favor, descreva sua necessidade.")

elif pagina == "🔍 Explorar Experts":
    st.title("🔍 Catálogo de Experts")
    st.markdown("---")

    experts = st.session_state.nexus.get_experts_catalog()

    for expert_id, info in experts.items():
        with st.expander(f"{info['icon']} {info['name']}", expanded=(info["status"]=="active")):
            st.markdown(f"**{info['tagline']}**")
            st.markdown(info["description"])
            st.markdown(f"**Status:** {info['status']}")

elif pagina == "⚡ Análise Rápida":
    st.title("⚡ Análise Rápida - Expert IAR")
    st.markdown("---")

    with st.form("form_analise"):
        col1, col2 = st.columns(2)

        with col1:
            empresa = st.text_input("🏢 Empresa Target", placeholder="Ex: Bradesco")
            setor = st.text_input("🏭 Setor", placeholder="Ex: Financeiro")

        with col2:
            pais = st.selectbox("🌍 País", ["Brasil", "EUA", "México"])
            objetivo = st.text_area("🎯 Objetivo", placeholder="Ex: Vender automação")

        submitted = st.form_submit_button("🚀 Executar Análise")

    if submitted and empresa and setor:
        with st.spinner("🔄 Processando análise completa..."):
            inputs = {
                "empresa": empresa,
                "setor": setor,
                "pais": pais,
                "objetivo": objetivo
            }

            resultado = st.session_state.expert_iar.analyze(inputs)

            st.session_state.historico.append({
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "empresa": empresa,
                "resultado": resultado
            })

        st.success("✅ Análise concluída com sucesso!")

        col1, col2, col3 = st.columns(3)
        with col1:
            st.metric("Empresa", empresa)
        with col2:
            st.metric("Confiança", f"{resultado['metadata']['confidence_score']:.0%}")
        with col3:
            st.metric("Qualidade", f"{resultado['validation']['checklist_score']}/10")

        tab1, tab2, tab3, tab4, tab5 = st.tabs([
            "🏢 Perfil", "📊 Segmentação", "👔 Decisores", "💰 Revenue", "🗺️ Roadmap"
        ])

        with tab1:
            st.markdown("### 🏢 Perfil da Empresa")
            st.json(resultado["company_profile"])

        with tab2:
            st.markdown("### 📊 Segmentação de Mercado")
            df = pd.DataFrame(resultado["market_segmentation"])
            st.dataframe(df, use_container_width=True)

        with tab3:
            st.markdown("### 👔 Decisores Principais")
            df_dec = pd.DataFrame(resultado["decision_makers"])
            st.dataframe(df_dec, use_container_width=True)

        with tab4:
            st.markdown("### 💰 Modelagem de Receita")
            st.json(resultado["revenue_model"])

        with tab5:
            st.markdown("### 🗺️ Roadmap 30-60-90 Dias")

            col1, col2, col3 = st.columns(3)

            with col1:
                st.markdown("#### 📅 30 Dias")
                for item in resultado['roadmap_30_60_90']['30_dias']:
                    st.markdown(f"- {item}")

            with col2:
                st.markdown("#### 📅 60 Dias")
                for item in resultado['roadmap_30_60_90']['60_dias']:
                    st.markdown(f"- {item}")

            with col3:
                st.markdown("#### 📅 90 Dias")
                for item in resultado['roadmap_30_60_90']['90_dias']:
                    st.markdown(f"- {item}")

        st.markdown("---")
        st.markdown("### 📥 Exportar Resultados")

        col1, col2 = st.columns(2)

        with col1:
            markdown_content = export_to_markdown(resultado, empresa)
            st.download_button(
                "📄 Exportar Markdown",
                markdown_content,
                file_name=f"analise_{empresa}.md",
                mime="text/markdown"
            )

        with col2:
            json_content = json.dumps(resultado, indent=2, ensure_ascii=False)
            st.download_button(
                "📋 Exportar JSON",
                json_content,
                file_name=f"analise_{empresa}.json",
                mime="application/json"
            )

elif pagina == "📊 Histórico":
    st.title("📊 Histórico de Análises")

    if len(st.session_state.historico) == 0:
        st.info("📭 Nenhuma análise realizada ainda.")
    else:
        for idx, item in enumerate(reversed(st.session_state.historico)):
            with st.expander(f"📄 {item['empresa']} - {item['timestamp']}", expanded=(idx==0)):
                st.markdown(f"**Timestamp:** {item['timestamp']}")
                st.markdown(f"**Score:** {item['resultado']['validation']['checklist_score']}/10")
                st.json(item["resultado"])
