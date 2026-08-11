# 🎛️ AudioVolt - Web Audio Synthesizer & Visualizer

> **AudioVolt** es un sintetizador web interactivo diseñado para la exploración sonora y el aprendizaje práctico de acústica, física de ondas y teoría musical.

🌐 **Demo en vivo:** [https://ari0410-prog.github.io/AudioVolt/](https://ari0410-prog.github.io/AudioVolt/)

---

## 📌 Tabla de Contenidos
- [Acerca del Proyecto](#-acerca-del-proyecto)
- [Características Principales](#-características-principales)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Tecnologías Utilizadas](#-tecnologías-utilizadas)
- [Instalación y Uso](#-instalación-y-uso)
- [Impacto Educativo](#-impacto-educativo)
- [Autora](#-autora)

---

## 🚀 Acerca del Proyecto

**AudioVolt** nace como una herramienta modular que permite a los usuarios interactuar visual y auditivamente con la síntesis de sonido en tiempo real. Utilizando la **Web Audio API** y el renderizado dinámico en **Canvas (2D)**, convierte gestos e interacciones en la pantalla en frecuencias armónicas, ofreciendo retroalimentación visual instantánea tanto en forma de onda (dominio del tiempo) como en espectro FFT (frecuencias).

---

## ✨ Características Principales

- 🔊 **Síntesis Multionda:** Selección entre ondas Senoidal (*Sine*), Cuadrada (*Square*), Diente de Sierra (*Sawtooth*) y Triangular (*Triangle*).
- 🎛️ **Módulo de Modulación y Efectos:**
  - Filtro pasa-bajo (*Lowpass Filter*).
  - Efecto Delay de retroalimentación.
  - LFO (Oscilador de Baja Frecuencia) para vibrato/modulación.
  - Modulación de Envolvente ADSR (Attack, Decay, Sustain, Release).
- 📊 **Visualización Dual en Tiempo Real:**
  - **Wave Mode:** Representación osciloscópica del sonido en el dominio del tiempo.
  - **FFT Spectrum Mode:** Análisis de frecuencias en barras de espectro dinámico.
- 🎯 **Modo Cuantizado (Scale Lock):** Ajusta las frecuencias automáticamente a las notas armónicas de la escala cromática.
- 🎙️ **Grabación y Exportación:** Captura secuencias de audio directamente en el navegador y permite su descarga en formato `.webm`.
- 🎚️ **Presets Rápidos:** Sonidos preconfigurados (*Chiptune 8-bit*, *Ambient Pad*, *Bass Synth*).

---

## 📂 Estructura del Proyecto

El código está organizado bajo una arquitectura modular en JavaScript (ES Modules):

```text
AudioVolt/
├── index.html          # Interfaz de usuario HTML5
├── style.css           # Estilos CSS responsive y diseño visual
├── README.md           # Documentación del proyecto
└── js/
    ├── app.js          # Coordinador principal del flujo e interfaz
    ├── audioEngine.js  # Motor de sonido (Web Audio API, ADSR y Presets)
    ├── visualizer.js   # Renderizado dinámico en Canvas (Onda y FFT)
    └── recorder.js     # Módulo de grabación y exportación de audio