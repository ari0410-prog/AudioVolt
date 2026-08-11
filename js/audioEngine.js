export const notasEscala = [
    { nota: 'C3', f: 130.81 }, { nota: 'C#3', f: 138.59 }, { nota: 'D3', f: 146.83 }, { nota: 'D#3', f: 155.56 },
    { nota: 'E3', f: 164.81 }, { nota: 'F3', f: 174.61 }, { nota: 'F#3', f: 185.00 }, { nota: 'G3', f: 196.00 },
    { nota: 'G#3', f: 207.65 }, { nota: 'A3', f: 220.00 }, { nota: 'A#3', f: 233.08 }, { nota: 'B3', f: 246.94 },
    { nota: 'C4', f: 261.63 }, { nota: 'C#4', f: 277.18 }, { nota: 'D4', f: 293.66 }, { nota: 'D#4', f: 311.13 },
    { nota: 'E4', f: 329.63 }, { nota: 'F4', f: 349.23 }, { nota: 'F#4', f: 369.99 }, { nota: 'G4', f: 392.00 },
    { nota: 'G#4', f: 415.30 }, { nota: 'A4', f: 440.00 }, { nota: 'A#4', f: 466.16 }, { nota: 'B4', f: 493.88 },
    { nota: 'C5', f: 523.25 }
];

export class AudioEngine {
    constructor() {
        this.audioCtx = null;
        this.oscilador = null;
        this.gainNode = null;
        this.filtroNode = null;
        this.delayNode = null;
        this.feedbackNode = null;
        this.lfoNode = null;
        this.lfoGain = null;
        this.analyser = null;

        this.tipoOndaActual = 'sine';

        // Parámetros ADSR (en segundos / porcentaje)
        this.adsr = {
            attack: 0.05,
            decay: 0.1,
            sustain: 0.7,
            release: 0.2
        };
    }

    inicializar() {
        if (this.audioCtx) return;

        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        this.oscilador = this.audioCtx.createOscillator();
        this.gainNode = this.audioCtx.createGain();
        this.filtroNode = this.audioCtx.createBiquadFilter();
        this.delayNode = this.audioCtx.createDelay();
        this.feedbackNode = this.audioCtx.createGain();
        this.lfoNode = this.audioCtx.createOscillator();
        this.lfoGain = this.audioCtx.createGain();
        this.analyser = this.audioCtx.createAnalyser();

        this.oscilador.type = this.tipoOndaActual;
        this.gainNode.gain.setValueAtTime(0, this.audioCtx.currentTime);
        this.analyser.fftSize = 1024;

        this.filtroNode.type = 'lowpass';
        this.filtroNode.frequency.setValueAtTime(5000, this.audioCtx.currentTime);

        this.delayNode.delayTime.setValueAtTime(0, this.audioCtx.currentTime);
        this.feedbackNode.gain.setValueAtTime(0.4, this.audioCtx.currentTime);

        this.lfoNode.frequency.setValueAtTime(0, this.audioCtx.currentTime);
        this.lfoGain.gain.setValueAtTime(15, this.audioCtx.currentTime);

        // Conexiones de Audio
        this.oscilador.connect(this.filtroNode);
        this.filtroNode.connect(this.gainNode);

        this.gainNode.connect(this.delayNode);
        this.delayNode.connect(this.feedbackNode);
        this.feedbackNode.connect(this.delayNode);

        this.gainNode.connect(this.analyser);
        this.delayNode.connect(this.analyser);
        this.analyser.connect(this.audioCtx.destination);

        this.lfoNode.connect(this.lfoGain);
        this.lfoGain.connect(this.oscilador.frequency);

        this.oscilador.start();
        this.lfoNode.start();
    }

    reanudarSiEsNecesario() {
        if (!this.audioCtx) this.inicializar();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
    }

    setTipoOnda(tipo) {
        this.tipoOndaActual = tipo;
        if (this.oscilador) this.oscilador.type = tipo;
    }

    // Tocar nota con Envolvente ADSR
    tocarNota(frecuencia, volumenMax = 0.35) {
        if (!this.audioCtx) return;
        const now = this.audioCtx.currentTime;

        this.oscilador.frequency.setTargetAtTime(frecuencia, now, 0.01);

        // Cancelar valores previos
        this.gainNode.gain.cancelScheduledValues(now);

        // Attack & Decay
        const targetVol = volumenMax * this.adsr.sustain;
        this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now);
        this.gainNode.gain.linearRampToValueAtTime(volumenMax, now + this.adsr.attack);
        this.gainNode.gain.linearRampToValueAtTime(targetVol, now + this.adsr.attack + this.adsr.decay);
    }

    apagarSonido() {
        if (this.gainNode && this.audioCtx) {
            const now = this.audioCtx.currentTime;
            this.gainNode.gain.cancelScheduledValues(now);
            this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now);
            this.gainNode.gain.exponentialRampToValueAtTime(0.0001, now + this.adsr.release);
        }
    }

    // Cargar Presets Rápidos
    cargarPreset(nombrePreset) {
        if (nombrePreset === 'chiptune') {
            this.setTipoOnda('square');
            this.adsr = { attack: 0.01, decay: 0.05, sustain: 0.8, release: 0.05 };
            this.setFiltro(8000);
            this.setDelay(0);
        } else if (nombrePreset === 'ambient') {
            this.setTipoOnda('sine');
            this.adsr = { attack: 0.4, decay: 0.3, sustain: 0.9, release: 0.8 };
            this.setFiltro(2000);
            this.setDelay(0.3);
        } else if (nombrePreset === 'bass') {
            this.setTipoOnda('sawtooth');
            this.adsr = { attack: 0.02, decay: 0.2, sustain: 0.4, release: 0.1 };
            this.setFiltro(800);
            this.setDelay(0);
        }
    }

    setFiltro(val) {
        if (this.filtroNode && this.audioCtx) {
            this.filtroNode.frequency.setTargetAtTime(val, this.audioCtx.currentTime, 0.02);
        }
    }

    setDelay(val) {
        if (this.delayNode && this.audioCtx) {
            this.delayNode.delayTime.setTargetAtTime(val, this.audioCtx.currentTime, 0.1);
        }
    }

    setLFO(val) {
        if (this.lfoNode && this.audioCtx) {
            this.lfoNode.frequency.setTargetAtTime(val, this.audioCtx.currentTime, 0.05);
        }
    }
}
