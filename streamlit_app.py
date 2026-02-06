
import streamlit as st
import google.generativeai as genai
import os
import pandas as pd
import json

# Configuración de página
st.set_page_config(
    page_title="Daviplus Air Control",
    page_icon="🌬️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Estilos personalizados para emular la estética de la App de React
st.markdown("""
    <style>
    .main { background-color: #f8fafc; }
    .stMetric {
        background-color: white;
        padding: 15px;
        border-radius: 15px;
        border: 1px solid #e2e8f0;
        box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
    }
    .stButton>button {
        width: 100%;
        border-radius: 12px;
        background-color: #2563eb;
        color: white;
        font-weight: bold;
    }
    div[data-testid="stExpander"] {
        border-radius: 15px;
        border: none;
        background-color: white;
        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    </style>
    """, unsafe_allow_html=True)

# Datos iniciales simulados
if 'locations' not in st.session_state:
    st.session_state.locations = {
        'Duero': {
            'temp': 23.4, 'hum': 45, 'co2': 420,
            'fans': [{'name': 'Extractor Principal', 'speed': 80, 'active': True}, 
                     {'name': 'Impulsor Norte', 'speed': 60, 'active': False}],
            'filters': [{'name': 'HEPA A1', 'health': 85}, {'name': 'Carbon Activo B2', 'health': 42}]
        },
        'Daviplus': {
            'temp': 21.8, 'hum': 52, 'co2': 395,
            'fans': [{'name': 'Climatizador Central', 'speed': 90, 'active': True}, 
                     {'name': 'Retorno Sala A', 'speed': 45, 'active': True}],
            'filters': [{'name': 'Principal G4', 'health': 92}, {'name': 'Final F7', 'health': 15}]
        }
    }

# Sidebar - Marca y Navegación
with st.sidebar:
    st.markdown("# 🌬️ Daviplus")
    st.markdown("### Air Control v2.4")
    st.divider()
    location_name = st.radio("Seleccionar Local", ["Duero", "Daviplus"])
    st.divider()
    st.info("Sistema Online - Protocolo de Purificación Activo")

# Cargar datos del local seleccionado
loc = st.session_state.locations[location_name]

# Header
col_h1, col_h2 = st.columns([3, 1])
with col_h1:
    st.title(f"Control de {location_name}")
    st.caption("Panel de gestión de ventilación y purificación industrial.")

# Fila 1: Indicadores Principales
col1, col2, col3 = st.columns(3)
col1.metric("Temperatura", f"{loc['temp']} °C", "0.2 °C")
col2.metric("Humedad", f"{loc['hum']} %", "-1 %")
col3.metric("Calidad CO2", f"{loc['co2']} ppm", "5 ppm", delta_color="inverse")

# Fila 2: Gráfico y IA
col_graph, col_ai = st.columns([2, 1])

with col_graph:
    st.subheader("Sector de Temperatura (Tendencia)")
    # Simulación de datos de tendencia
    chart_data = pd.DataFrame({
        'Hora': ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'],
        'Temp': [loc['temp']-2, loc['temp']-1, loc['temp']+1, loc['temp']+2, loc['temp']+1, loc['temp']]
    }).set_index('Hora')
    st.area_chart(chart_data, color="#3b82f6")

with col_ai:
    st.subheader("Daviplus Intelligent AI")
    if st.button("🚀 Analizar Ambiente"):
        with st.spinner("Analizando con Daviplus AI..."):
            try:
                # Configuración de Gemini
                api_key = os.environ.get("API_KEY")
                if not api_key:
                    st.error("API_KEY no configurada.")
                else:
                    genai.configure(api_key=api_key)
                    model = genai.GenerativeModel('gemini-3-flash-preview')
                    prompt = f"""Analiza el local {location_name}: Temp {loc['temp']}°C, CO2 {loc['co2']}ppm. 
                    Ventiladores: {loc['fans']}. Filtros: {loc['filters']}.
                    Responde en JSON con campos: 'status' (corto), 'rec' (consejo), 'speed' (0-100)."""
                    
                    response = model.generate_content(prompt)
                    # Limpieza básica para extraer JSON
                    res_text = response.text.replace('```json', '').replace('```', '').strip()
                    advice = json.loads(res_text)
                    
                    st.success(f"**{advice.get('status', 'Análisis Completo')}**")
                    st.write(advice.get('rec', 'Todo funciona correctamente.'))
                    st.info(f"Velocidad sugerida: {advice.get('speed', 50)}%")
            except Exception as e:
                st.error("Error al conectar con la IA.")
    else:
        st.write("Presiona el botón para recibir optimización basada en IA.")

# Fila 3: Controles de Ventiladores y Filtros
st.divider()
col_fans, col_filters = st.columns(2)

with col_fans:
    st.subheader("Ventiladores")
    for i, fan in enumerate(loc['fans']):
        with st.expander(f"⚙️ {fan['name']}", expanded=fan['active']):
            active = st.toggle("Activo", value=fan['active'], key=f"toggle_{location_name}_{i}")
            speed = st.slider("Velocidad (%)", 0, 100, fan['speed'], key=f"speed_{location_name}_{i}")
            # Actualizar estado (simulado)
            loc['fans'][i]['active'] = active
            loc['fans'][i]['speed'] = speed

with col_filters:
    st.subheader("Estado de Filtros")
    for filter in loc['filters']:
        st.write(f"**{filter['name']}**")
        color = "red" if filter['health'] < 30 else "blue"
        st.progress(filter['health'] / 100)
        st.caption(f"Vida útil restante: {filter['health']}%")

# Footer
st.divider()
st.markdown("<center>© 2024 Daviplus Industrial Air Solutions. Todos los derechos reservados.</center>", unsafe_allow_html=True)
