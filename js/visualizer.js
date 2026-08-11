export class Visualizer {
    constructor(canvas, audioEngine) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.audioEngine = audioEngine;

        this.modoEspectro = false;
        this.hueColor = 180;

        this.ajustarTamano();
        window.addEventListener('resize', () => this.ajustarTamano());
    }

    ajustarTamano() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    setModoEspectro(esEspectro) {
        this.modoEspectro = esEspectro;
    }

    setHueColor(hue) {
        this.hueColor = hue;
    }

    renderizar() {
        requestAnimationFrame(() => this.renderizar());

        const analyser = this.audioEngine.analyser;
        if (!analyser) return;

        this.ctx.fillStyle = 'rgba(3, 3, 5, 0.12)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const totalElementos = analyser.frequencyBinCount;
        const datosBuffer = new Uint8Array(totalElementos);

        if (!this.modoEspectro) {
            // Modo Onda (Time Domain)
            analyser.getByteTimeDomainData(datosBuffer);
            this.ctx.lineWidth = 4;
            this.ctx.strokeStyle = `hsl(${this.hueColor}, 100%, 60%)`;
            this.ctx.shadowBlur = 20;
            this.ctx.shadowColor = `hsl(${this.hueColor}, 100%, 50%)`;
            this.ctx.beginPath();

            let sliceWidth = this.canvas.width / totalElementos;
            let x = 0;

            for (let i = 0; i < totalElementos; i++) {
                let v = datosBuffer[i] / 128.0;
                let y = (v * this.canvas.height) / 2;
                if (i === 0) this.ctx.moveTo(x, y);
                else this.ctx.lineTo(x, y);
                x += sliceWidth;
            }
            this.ctx.stroke();
        } else {
            // Modo Espectro (FFT)
            analyser.getByteFrequencyData(datosBuffer);
            this.ctx.shadowBlur = 0;
            let anchoBarra = (this.canvas.width / totalElementos) * 2;
            let x = 0;

            for (let i = 0; i < totalElementos; i++) {
                let alturaBarra = datosBuffer[i] * (this.canvas.height / 300);
                this.ctx.fillStyle = `hsl(${(this.hueColor + i * 0.5) % 360}, 100%, 55%)`;
                this.ctx.fillRect(x, this.canvas.height - alturaBarra, anchoBarra - 2, alturaBarra);
                x += anchoBarra;
            }
        }
        this.ctx.shadowBlur = 0;
    }
}
