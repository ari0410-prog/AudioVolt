export class AudioRecorder {
    constructor(audioCtx, destinationNode) {
        this.audioCtx = audioCtx;
        this.destinationNode = destinationNode;
        this.mediaRecorder = null;
        this.chunks = [];
        this.isRecording = false;
        this.streamDestination = null;
    }

    iniciar() {
        if (!this.audioCtx) return;

        // FIX: si ya existe una conexión de una grabación anterior,
        // desconéctala antes de crear una nueva. Antes, cada llamada a
        // iniciar() creaba un MediaStreamAudioDestinationNode nuevo sin
        // desconectar el anterior, acumulando conexiones fantasma en
        // destinationNode a partir de la 2ª grabación.
        if (this.streamDestination) {
            this.destinationNode.disconnect(this.streamDestination);
            this.streamDestination = null;
        }

        // Crear destino de stream de audio
        this.streamDestination = this.audioCtx.createMediaStreamDestination();
        this.destinationNode.connect(this.streamDestination);

        this.chunks = [];
        this.mediaRecorder = new MediaRecorder(this.streamDestination.stream);

        this.mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) {
                this.chunks.push(e.data);
            }
        };

        this.mediaRecorder.onstop = () => {
            const blob = new Blob(this.chunks, { type: 'audio/webm' });
            const url = URL.createObjectURL(blob);

            // Descarga automática
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = `AudioVolt_Melodia_${Date.now()}.webm`;
            document.body.appendChild(a);
            a.click();

            setTimeout(() => {
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
            }, 100);

            // FIX: liberar la conexión al terminar, así la próxima
            // llamada a iniciar() arranca limpia (defensa extra además
            // del chequeo del inicio de iniciar()).
            if (this.streamDestination) {
                this.destinationNode.disconnect(this.streamDestination);
                this.streamDestination = null;
            }
        };

        this.mediaRecorder.start();
        this.isRecording = true;
    }

    detener() {
        if (this.mediaRecorder && this.isRecording) {
            this.mediaRecorder.stop();
            this.isRecording = false;
        }
    }
}
