
// ____________________CONFIG____________________
let logs = false
function debugC(...args) {
    if (logs) {
        console.log(`[${new Date().toLocaleString('pt-BR')}](__CAPTURA__)`, ...args);
    }
}
function init(obj = {}) {
    if (obj.log) {
        logs = true
    }
}
// |=====|=====|=====|=====||__FUNÇÕES DE CAPTURA__||=====|=====|=====|=====|
let streamTela = null;

// Parar captura
function stopScreen() {
    if (!streamTela) return;
    streamTela.getTracks().forEach(track => track.stop());
    streamTela = null;
    debugC("Captura de tela encerrada e deletada");
}

// Iniciar captura
async function getScreen(obj = {}) {
    debugC("Captura de tela solicitada")
    // se ja existir uma captura, deleta ela e começa uma nova
    if (streamTela) { stopScreen(); }

    // config
    const dataRec = {
        video: {
            frameRate: obj.fps !== undefined ? { ideal: Number(obj.fps ?? 60) } : { ideal: 60 },
            cursor: obj.cursor === false ? "never" : "always",
        },
        audio: obj.audio === true ? {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
            channelCount: 2,
            sampleRate: 48000,
            sampleSize: 16,
            suppressLocalAudioPlayback: false
        } : false,
        systemAudio: obj.audio === true ? "include" : "exclude"
    }
    try {
        streamTela = await navigator.mediaDevices.getDisplayMedia(dataRec);

        streamTela.getVideoTracks()[0]?.addEventListener("ended", () => {
            debugC("Captura encerrada pelo usuário.");
            stopScreen();

            // Avisa o player.js que a captura foi encerrada
            if (typeof obj.onEnded === "function") {
                obj.onEnded();
            }
        });

        const videoTrack = streamTela.getVideoTracks()[0];
        const audioTrack = streamTela.getAudioTracks()[0];
        const video = videoTrack?.getSettings() ?? {};
        const audio = audioTrack?.getSettings() ?? {};

        return {
            success: true,
            erro: null,
            msg: null,
            conteudo: streamTela,
            info: {
                resolucao: `${video.width}x${video.height}`,
                audio: audioTrack ? "true" : "false",
                fps: video.frameRate ?? null,
                bitrate: null
            }
        };

    } catch (erro) {
        debugC("Não foi possível capturar a tela:", erro)
        return { success: false, erro: erro, msg: "Não foi possível capturar a tela", conteudo: null }
    }
}


init({ log: true });

export const captura = {
    init,
    getScreen,
    stopScreen
}