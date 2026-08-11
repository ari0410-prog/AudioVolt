import { AudioEngine, notasEscala } from '../js/audioEngine.js';
import { Visualizer } from '../js/visualizer.js';
import { AudioRecorder } from '../js/recorder.js';

// Instancias
const audioEngine = new AudioEngine();
const canvas = document.getElementById('osciloscopio');
const visualizer = new Visualizer(canvas, audioEngine);
let recorder = null;

// DOM
const freqText = document.getElementById('freq-text');
const notaText = document.getElementById('nota-text');

let estaTocando = false;
let modoCuantizado = false;

visualizer.renderizar();

function procesarInteraccion(e) {
    audioEngine.reanudarSiEsNecesario();

    if (!recorder) {
        recorder = new AudioRecorder(audioEngine.audioCtx, audioEngine.analyser);
    }

    const clienteX = e.touches ? e.touches[0].clientX : e.clientX;
    const clienteY = e.touches ? e.touches[0].clientY : e.clientY;

    let frecuencia = 80 + ((clienteX / window.innerWidth) * 600);
    let notaAsignada = '--';

    if (modoCuantizado) {
        let notaCercana = notasEscala[0];
        let difMinima = Infinity;

        notasEscala.forEach(n => {
            let dif = Math.abs(frecuencia - n.f);
            if (dif < difMinima) {
                difMinima = dif;
                notaCercana = n;
            }
        });
        frecuencia = notaCercana.f;
        notaAsignada = notaCercana.nota;
    } else {
        // FIX: antes comparaba contra notaAsignada.f, que siempre era undefined
        // (notaAsignada es un string), así que nunca detectaba la nota más
        // cercana de verdad. Ahora usamos difMinima como en el modo cuantizado.
        let difMinima = Infinity;
        notasEscala.forEach(n => {
            let dif = Math.abs(frecuencia - n.f);
            if (dif < difMinima) {
                difMinima = dif;
                notaAsignada = n.nota;
            }
        });
    }

    const volumen = (1 - (clienteY / window.innerHeight)) * 0.35;

    audioEngine.tocarNota(frecuencia, volumen);

    const hue = (clienteX / window.innerWidth) * 360;
    visualizer.setHueColor(hue);

    freqText.innerText = `${frecuencia.toFixed(2)} Hz`;
    notaText.innerText = notaAsignada;
}

function detenerSonido() {
    audioEngine.apagarSonido();
    freqText.innerText = "0.00 Hz";
    notaText.innerText = "--";
}

// Eventos de superficie (Mouse / Touch)
canvas.addEventListener('mousedown', (e) => { estaTocando = true; procesarInteraccion(e); });
canvas.addEventListener('mousemove', (e) => { if (estaTocando) procesarInteraccion(e); });
window.addEventListener('mouseup', () => { estaTocando = false; detenerSonido(); });

canvas.addEventListener('touchstart', (e) => { estaTocando = true; procesarInteraccion(e); e.preventDefault(); });
canvas.addEventListener('touchmove', (e) => { if (estaTocando) procesarInteraccion(e); e.preventDefault(); });
window.addEventListener('touchend', () => { estaTocando = false; detenerSonido(); });

// Botón de Grabación
const btnRecord = document.getElementById('btn-record');
if (btnRecord) {
    btnRecord.addEventListener('click', () => {
        audioEngine.reanudarSiEsNecesario();
        if (!recorder) {
            recorder = new AudioRecorder(audioEngine.audioCtx, audioEngine.analyser);
        }

        if (!recorder.isRecording) {
            recorder.iniciar();
            btnRecord.innerText = "🔴 Detener y Descargar";
            btnRecord.classList.add('recording');
        } else {
            recorder.detener();
            btnRecord.innerText = "🎙️ Grabar Audio";
            btnRecord.classList.remove('recording');
        }
    });
}

// Botones de Presets (requiere .preset-btn / data-preset en el HTML)
document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const presetName = btn.getAttribute('data-preset');
        audioEngine.cargarPreset(presetName);
    });
});

// FIX: Botones de forma de onda (Sine/Square/Saw/Tri) — antes no tenían listener
document.querySelectorAll('.wave-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.wave-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        audioEngine.setTipoOnda(btn.getAttribute('data-wave'));
    });
});

// Controles base
document.getElementById('btn-quantize')?.addEventListener('click', function() {
    modoCuantizado = !modoCuantizado;
    this.classList.toggle('active', modoCuantizado);
});

document.getElementById('btn-view')?.addEventListener('click', function() {
    const nuevoModo = !visualizer.modoEspectro;
    visualizer.setModoEspectro(nuevoModo);
    this.innerText = nuevoModo ? "📊 Modo FFT" : "📊 Modo Onda";
    this.classList.toggle('active', nuevoModo);
});

// FIX: Sliders de Filter / Echo / Vibe — antes no tenían listener,
// así que setFiltro/setDelay/setLFO nunca se llamaban.
const sliderFiltro = document.getElementById('slider-filter');
const valFiltro = document.getElementById('val-filter');
sliderFiltro?.addEventListener('input', () => {
    const val = Number(sliderFiltro.value);
    audioEngine.setFiltro(val);
    valFiltro.innerText = val >= 1000 ? `${(val / 1000).toFixed(1)}kHz` : `${val}Hz`;
});

const sliderDelay = document.getElementById('slider-delay');
const valDelay = document.getElementById('val-delay');
sliderDelay?.addEventListener('input', () => {
    const val = Number(sliderDelay.value);
    audioEngine.setDelay(val);
    valDelay.innerText = `${val.toFixed(2)}s`;
});

const sliderLfo = document.getElementById('slider-lfo');
const valLfo = document.getElementById('val-lfo');
sliderLfo?.addEventListener('input', () => {
    const val = Number(sliderLfo.value);
    audioEngine.setLFO(val);
    valLfo.innerText = `${val}Hz`;
});
