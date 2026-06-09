// CONTROL DE INTERFAZ: CAMBIO DE PESTAÑAS
function cambiarPestana(pestanaId) {
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

    document.getElementById(`pes-${pestanaId}`).classList.add('active');
    
    const botonActivo = Array.from(document.querySelectorAll('.tab-menu .tab-btn')).find(btn => btn.innerText.toLowerCase().includes(pestanaId === 'lab' ? 'lab' : 'ing'));
    if (botonActivo) botonActivo.classList.add('active');
    
    if(pestanaId === 'lab') {
        ajustarResolucionCanvas();
        if(!audioCtx) dibujarLineaBase();
    }
}

// CONTROL INTERACTIVO DEL CUERPO DE LA GUITARRA (Muestra los textos al hacer clic)
function mostrarInfo(idComponente) {
    document.querySelectorAll('.info-box').forEach(box => box.classList.remove('active'));
    document.getElementById(`info-${idComponente}`).classList.add('active');
}

// --- PROCESAMIENTO MATEMÁTICO DE SEÑALES DE AUDIO ---
const btnAudio = document.getElementById('btn-audio');
const canvas = document.getElementById('osciloscopio');
const canvasCtx = canvas.getContext('2d');

let audioCtx = null;
let analyser = null;
let dataArray = null;
let bufferLength = 0;

function ajustarResolucionCanvas() {
    if (canvas.offsetWidth > 0) {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    }
}
window.addEventListener('resize', ajustarResolucionCanvas);
ajustarResolucionCanvas();

function dibujarLineaBase() {
    canvasCtx.fillStyle = '#020306';
    canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
    canvasCtx.lineWidth = 2;
    canvasCtx.strokeStyle = '#1e2440';
    canvasCtx.beginPath();
    canvasCtx.moveTo(0, canvas.height / 2);
    canvasCtx.lineTo(canvas.width, canvas.height / 2);
    canvasCtx.stroke();
}
dibujarLineaBase();

async function inicializarAudio() {
    if (audioCtx) return;

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const source = audioCtx.createMediaStreamSource(stream);
        
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 2048;
        bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);
        
        source.connect(analyser);
        
        btnAudio.innerText = "🔌 Señal Eléctrica Conectada";
        btnAudio.style.background = "linear-gradient(135deg, #10b981 0%, #059669 100%)";
        btnAudio.style.cursor = "default";
        
        graficarOsciloscopio();
    } catch (error) {
        alert("Por favor, permite el acceso al micrófono para graficar las ondas.");
    }
}

function graficarOsciloscopio() {
    requestAnimationFrame(graficarOsciloscopio);
    if (!analyser || !document.getElementById('pes-lab').classList.contains('active')) return;
    
    analyser.getByteTimeDomainData(dataArray);
    
    canvasCtx.fillStyle = '#020306';
    canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
    
    canvasCtx.lineWidth = 3;
    canvasCtx.strokeStyle = '#00f2fe';
    canvasCtx.shadowBlur = 12;
    canvasCtx.shadowColor = '#00f2fe';
    canvasCtx.beginPath();
    
    const sliceWidth = canvas.width * 1.0 / bufferLength;
    let x = 0;
    
    for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = v * canvas.height / 2;
        if (i === 0) {
            canvasCtx.moveTo(x, y);
        } else {
            canvasCtx.lineTo(x, y);
        }
        x += sliceWidth;
    }
    canvasCtx.lineTo(canvas.width, canvas.height / 2);
    canvasCtx.stroke();
    canvasCtx.shadowBlur = 0;
}

btnAudio.addEventListener('click', inicializarAudio);