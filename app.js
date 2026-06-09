// CONTROL DE INTERFAZ: CAMBIO DE PESTAÑAS
// CONTROL DE INTERFAZ: CAMBIO DE PESTAÑAS
function cambiarPestana(pestanaId) {
    // Remover clase activa de todos los contenidos y botones
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

    // Activar la pestaña seleccionada
    document.getElementById(`pes-${pestanaId}`).classList.add('active');
    
    // Activar el botón correspondiente en el menú
    const botonActivo = Array.from(document.querySelectorAll('.tab-menu .tab-btn')).find(btn => btn.innerText.toLowerCase().includes(pestanaId === 'lab' ? 'lab' : 'ing'));
    if (botonActivo) botonActivo.classList.add('active');
    
    // SI SE CAMBIA A LA LAB: Ajustar osciloscopio
    if(pestanaId === 'lab') {
        ajustarResolucionCanvas();
        if(!audioCtx) dibujarLineaBase();
    }
    
    // SI SE CAMBIA A TEORÍA: Forzar al motor 3D a tomar el tamaño real del panel
    if(pestanaId === 'theory') {
        const contenedor3d = document.getElementById('canvas-3d-container');
        if (contenedor3d && escena && camara && renderizador) {
            camara.aspect = contenedor3d.offsetWidth / contenedor3d.offsetHeight;
            camara.updateProjectionMatrix();
            renderizador.setSize(contenedor3d.offsetWidth, contenedor3d.offsetHeight);
        }
    }
}

// CONTROL INTERACTIVO DEL CUERPO DE LA GUITARRA
function mostrarInfo(idComponente) {
    // Ocultar todas las cajas de información
    document.querySelectorAll('.info-box').forEach(box => box.classList.remove('active'));
    // Mostrar la caja seleccionada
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
    if (!analyser || document.getElementById('pes-lab').classList.contains('active') === false) return;
    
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

// --- MOTOR GRÁFICO 3D PARA LA ANATOMÍA DE LA GUITARRA ---
function inicializarGuitarra3D() {
    const contenedor = document.getElementById('canvas-3d-container');
    if (!contenedor) return;

    // 1. Crear la Escena (El espacio virtual 3D)
    const escena = new THREE.Scene();
 escena.background = new THREE.Color('#090b14'); // Con comillas

    // 2. Crear la Cámara (Perspectiva del ojo humano)
    const camara = new THREE.PerspectiveCamera(45, contenedor.offsetWidth / contenedor.offsetHeight, 0.1, 1000);
    camara.position.set(0, 0, 15);

    // 3. Crear el Renderizador (El motor que dibuja los pixeles)
    const renderizador = new THREE.WebGLRenderer({ antialias: true });
    renderizador.setSize(contenedor.offsetWidth, contenedor.offsetHeight);
    contenedor.appendChild(renderizador.domElement);

    // 4. Agregar Luces de Laboratorio (Estilo Neón Cyberpunk)
const luzAmbiental = new THREE.AmbientLight('#1f293d', 1.5); // ¡Con comillas!
    escena.add(luzAmbiental);

const luzDirecionalCian = new THREE.DirectionalLight('#00f2fe', 2); // Con comillas
    luzDirecionalCian.position.set(5, 5, 5);
    escena.add(luzDirecionalCian);

    const luzDirecionalMorada = new THREE.DirectionalLight('#9d4edd', 2); // Con comillas
    luzDirecionalMorada.position.set(-5, -5, 5);
    escena.add(luzDirecionalMorada);

    // 5. Modelado del Cuerpo de la Guitarra (Geometría Estilizada de Ingeniería)
    const grupoGuitarra = new THREE.Group();

    // Cuerpo (Un cilindro achatado de diseño industrial)
const geoCuerpo = new THREE.CylinderGeometry(2.5, 3, 1, 32);
    const matCuerpo = new THREE.MeshStandardMaterial({ 
        color: '#1a1233', // Con comillas
        roughness: 0.3,
        metalness: 0.8 
    });
    const cuerpoMesh = new THREE.Mesh(geoCuerpo, matCuerpo);
    cuerpoMesh.rotation.x = Math.PI / 2; // Acostar el cilindro
    cuerpoMesh.scale.set(1, 0.3, 1.4);   // Darle forma ovoide de guitarra
    grupoGuitarra.add(cuerpoMesh);

    // Mástil / Brazo
// Mástil / Brazo
    const geoMastil = new THREE.BoxGeometry(0.6, 7, 0.3);
    const matMastil = new THREE.MeshStandardMaterial({ color: '#0d0614', roughness: 0.5 }); // Con comillas
    const mastilMesh = new THREE.Mesh(geoMastil, matMastil);

    escena.add(grupoGuitarra);

    // 6. Controles del Mouse (Hacerlo Interactivo)
    const controles = new THREE.OrbitControls(camara, renderizador.domElement);
    controles.enableDamping = true; // Movimiento fluido tipo satélite
    controles.enableZoom = false;   // Evitar que el usuario se aleje demasiado

    // 7. Bucle de Animación Continuo
    function animar() {
        requestAnimationFrame(animar);
        
        // Rotación automática muy suave para darle dinamismo si el usuario no la toca
        if (!controles.state == -1) {
            grupoGuitarra.rotation.y += 0.005;
        }

        controles.update();
        renderizador.render(escena, camara);
    }
    animar();

    // Ajustar el tamaño si cambian la pantalla de horizontal a vertical
    window.addEventListener('resize', () => {
        camara.aspect = contenedor.offsetWidth / contenedor.offsetHeight;
        camara.updateProjectionMatrix();
        renderizador.setSize(contenedor.offsetWidth, contenedor.offsetHeight);
    });
}

// Ejecutar el motor 3D en cuanto cargue la página
window.addEventListener('DOMContentLoaded', () => {
    // Le damos un pequeño retraso para asegurar que los contenedores HTML existan en memoria
    setTimeout(inicializarGuitarra3D, 100);
});