let audioCtx = null;
let oscilador = null;
let gainNode = null;
let filtroNode = null;
let delayNode = null;
let feedbackNode = null;
let lfoNode = null;
let lfoGain = null;
let analyser = null;

let estaTocando = false;
let tipoOndaActual = 'sine';
let modoCuantizado = false;
let modoEspectro = false;
let hueColor = 180; 

const canvas = document.getElementById('osciloscopio');
const ctx = canvas.getContext('2d');
const freqText = document.getElementById('freq-text');
const notaText = document.getElementById('nota-text');

const notasEscala = [
    { nota: 'C3', f: 130.81 }, { nota: 'C#3', f: 138.59 }, { nota: 'D3', f: 146.83 }, { nota: 'D#3', f: 155.56 },
    { nota: 'E3', f: 164.81 }, { nota: 'F3', f: 174.61 }, { nota: 'F#3', f: 185.00 }, { nota: 'G3', f: 196.00 },
    { nota: 'G#3', f: 207.65 }, { nota: 'A3', f: 220.00 }, { nota: 'A#3', f: 233.08 }, { nota: 'B3', f: 246.94 },
    { nota: 'C4', f: 261.63 }, { nota: 'C#4', f: 277.18 }, { nota: 'D4', f: 293.66 }, { nota: 'D#4', f: 311.13 },
    { nota: 'E4', f: 329.63 }, { nota: 'F4', f: 349.23 }, { nota: 'F#4', f: 369.99 }, { nota: 'G4', f: 392.00 },
    { nota: 'G#4', f: 415.30 }, { nota: 'A4', f: 440.00 }, { nota: 'A#4', f: 466.16 }, { nota: 'B4', f: 493.88 }, { nota: 'C5', f: 523.25 }
];

function ajustarCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', ajustarCanvas);
ajustarCanvas();

function inicializarSintetizador() {
    if (audioCtx) return;
    
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    oscilador = audioCtx.createOscillator();
    gainNode = audioCtx.createGain();
    filtroNode = audioCtx.createBiquadFilter();
    delayNode = audioCtx.createDelay();
    feedbackNode = audioCtx.createGain();
    lfoNode = audioCtx.createOscillator();
    lfoGain = audioCtx.createGain();
    analyser = audioCtx.createAnalyser();
    
    oscilador.type = tipoOndaActual;
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    analyser.fftSize = 1024;
    
    filtroNode.type = 'lowpass';
    filtroNode.frequency.setValueAtTime(document.getElementById('slider-filter').value, audioCtx.currentTime);
    
    delayNode.delayTime.setValueAtTime(0, audioCtx.currentTime);
    feedbackNode.gain.setValueAtTime(0.4, audioCtx.currentTime);
    
    lfoNode.frequency.setValueAtTime(0, audioCtx.currentTime);
    lfoGain.gain.setValueAtTime(15, audioCtx.currentTime);

    oscilador.connect(filtroNode);
    filtroNode.connect(gainNode);
    
    gainNode.connect(delayNode);
    delayNode.connect(feedbackNode);
    feedbackNode.connect(delayNode);
    
    gainNode.connect(analyser);
    delayNode.connect(analyser);
    analyser.connect(audioCtx.destination);
    
    lfoNode.connect(lfoGain);
    lfoGain.connect(oscilador.frequency);

    oscilador.start();
    lfoNode.start();
    
    renderizarLaboratorio();
}

function procesarInteraccion(e) {
    if (!audioCtx) inicializarSintetizador();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const clienteX = e.touches ? e.touches[0].clientX : e.clientX;
    const clienteY = e.touches ? e.touches[0].clientY : e.clientY;
    
    let frecuencia = 80 + ((clienteX / window.innerWidth) * 600);
    let notaAsignada = '--';

    if (modoCuantizado) {
        let notaCercana = notasEscala[0];
        let difMinima = Infinity;
        notasEscala.forEach(n => {
            let dif = Math.abs(frecuencia - n.f);
            if (dif < difMinima) { difMinima = dif; notaCercana = n; }
        });
        frecuencia = notaCercana.f;
        notaAsignada = notaCercana.nota;
    } else {
        let difMinima = Infinity;
        notasEscala.forEach(n => {
            let dif = Math.abs(frecuencia - n.f);
            if (dif < difMinima) { difMinima = dif; notaAsignada = n.nota; }
        });
    }

    const volumen = (1 - (clienteY / window.innerHeight)) * 0.35;

    oscilador.frequency.setTargetAtTime(frecuencia, audioCtx.currentTime, 0.04);
    gainNode.gain.setTargetAtTime(volumen, audioCtx.currentTime, 0.04);

    hueColor = (clienteX / window.innerWidth) * 360;

    freqText.innerText = `${frecuencia.toFixed(2)} Hz`;
    notaText.innerText = notaAsignada;
}

function apagarSonido() {
    if (gainNode) gainNode.gain.setTargetAtTime(0, audioCtx.currentTime, 0.08);
    freqText.innerText = "0.00 Hz";
    notaText.innerText = "--";
}

function renderizarLaboratorio() {
    requestAnimationFrame(renderizarLaboratorio);
    if (!analyser) return;

    ctx.fillStyle = 'rgba(3, 3, 5, 0.12)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const totalElementos = analyser.frequencyBinCount;
    const datosBuffer = new Uint8Array(totalElementos);

    if (!modoEspectro) {

        analyser.getByteTimeDomainData(datosBuffer);
        ctx.lineWidth = 4;
        ctx.strokeStyle = `hsl(${hueColor}, 100%, 60%)`;
        ctx.shadowBlur = 20;
        ctx.shadowColor = `hsl(${hueColor}, 100%, 50%)`;
        ctx.beginPath();
        
        let sliceWidth = canvas.width / totalElementos;
        let x = 0;
        for (let i = 0; i < totalElementos; i++) {
            let v = datosBuffer[i] / 128.0;
            let y = (v * canvas.height) / 2;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
            x += sliceWidth;
        }
        ctx.stroke();
    } else {

        analyser.getByteFrequencyData(datosBuffer);
        ctx.shadowBlur = 0;
        let anchoBarra = (canvas.width / totalElementos) * 2;
        let x = 0;
        for (let i = 0; i < totalElementos; i++) {
            let alturaBarra = datosBuffer[i] * (canvas.height / 300);
            ctx.fillStyle = `hsl(${(hueColor + i * 0.5) % 360}, 100%, 55%)`;
            ctx.fillRect(x, canvas.height - alturaBarra, anchoBarra - 2, alturaBarra);
            x += anchoBarra;
        }
    }
    ctx.shadowBlur = 0;
}

canvas.addEventListener('mousedown', (e) => { estaTocando = true; procesarInteraccion(e); });
canvas.addEventListener('mousemove', (e) => { if (estaTocando) procesarInteraccion(e); });
window.addEventListener('mouseup', () => { estaTocando = false; apagarSonido(); });
canvas.addEventListener('touchstart', (e) => { estaTocando = true; procesarInteraccion(e); e.preventDefault(); });
canvas.addEventListener('touchmove', (e) => { if (estaTocando) procesarInteraccion(e); e.preventDefault(); });
window.addEventListener('touchend', () => { estaTocando = false; apagarSonido(); });

document.getElementById('btn-quantize').addEventListener('click', function() {
    modoCuantizado = !modoCuantizado;
    this.classList.toggle('active', modoCuantizado);
});

document.getElementById('btn-view').addEventListener('click', function() {
    modoEspectro = !modoEspectro;
    this.innerText = modoEspectro ? "📊 FFT Mode" : "📊 Wave Mode";
    this.classList.toggle('active', modoEspectro);
});

document.querySelectorAll('.wave-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.wave-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        tipoOndaActual = btn.getAttribute('data-wave');
        if (oscilador) oscilador.type = tipoOndaActual;
    });
});

document.getElementById('slider-filter').addEventListener('input', function() {
    document.getElementById('val-filter').innerText = `${Math.round(this.value / 1000)}kHz`;
    if (filtroNode) filtroNode.frequency.setTargetAtTime(this.value, audioCtx.currentTime, 0.02);
});

document.getElementById('slider-delay').addEventListener('input', function() {
    document.getElementById('val-delay').innerText = `${this.value}s`;
    if (delayNode) delayNode.delayTime.setTargetAtTime(this.value, audioCtx.currentTime, 0.1);
});

document.getElementById('slider-lfo').addEventListener('input', function() {
    const v = parseFloat(this.value);
    document.getElementById('val-lfo').innerText = `${v}Hz`;
    if (lfoNode) lfoNode.frequency.setTargetAtTime(v, audioCtx.currentTime, 0.05);
});