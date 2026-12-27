import { captura } from "./captura.js";
// ==============================IDs==============================
const SPlayer = document.getElementById('SPlayer');
// imagem de fundo e video
const imgCapaPlayer = document.getElementById('imgCapaPlayer');
const videoPlayer = document.getElementById('videoPlayer');
// alerta player
const CtextAlertPlayer = document.getElementById('CtextAlertPlayer');
const textAlertPlayer = document.getElementById('textAlertPlayer');
// infos player
const textNomeTela = document.getElementById('textNomeTela');
const textInfoVideo = document.getElementById('textInfoVideo');
const textQualidadeVideo = document.getElementById('textQualidadeVideo');
const textFpsVideo = document.getElementById('textFpsVideo');
const textBitrateVideo = document.getElementById('textBitrateVideo');
const textPingVideo = document.getElementById('textPingVideo');
//-----icones do info player
const CiconPLV = document.getElementById('CiconPLV');
const iconPLV = document.getElementById('iconPLV');
const CiconPLA = document.getElementById('CiconPLA');
const iconPLA = document.getElementById('iconPLA');
// btn play
const btnPlay = document.getElementById('btnPlay');
// loading
const loading = document.getElementById('loading');
// btn mutar
const CbtnMutar = document.getElementById('CbtnMutar');
const btnMutar = document.getElementById('btnMutar');
// btn captura tela
const btnToggleCaptura = document.getElementById('btnToggleCaptura');
// btn mic
const CbtnToggleMic = document.getElementById('CbtnToggleMic');
const btnToggleMic = document.getElementById('btnToggleMic');
// btn aud
const CbtnToggleAud = document.getElementById('CbtnToggleAud');
const btnToggleAUD = document.getElementById('btnToggleAUD');
// btn desligar call
const btnCallOff = document.getElementById('btnCallOff');
// btn tela cheia
const btnToggleFullScreen = document.getElementById('btnToggleFullScreen');
// btn tmu
const CbtnToggleTMU = document.getElementById('CbtnToggleTMU');
const btnToggleTMU = document.getElementById('btnToggleTMU');
// ==============================CONFIG SCRIPT==============================


const telaMultiuso = document.getElementById('CmultiUso');
btnToggleTMU.addEventListener('click', () => {
  telaMultiuso.classList.toggle('displayNone');
});


const cor = {
    branco: "#ffffff",
    amarelo: "#ffff00",
    vermelho: "#ff0000"
}
// VARIAVEIS DE CONFIG
let logPlayer = false;
let fullscreenDocument = false;



// debug
function debug(...args) {
    if (logPlayer) {
        console.log(`[${new Date().toLocaleString('pt-BR')}](__PLAYER__)`, ...args);
    }
}

// FUNCAO QUE INICIA O PLAYER
function init(obj = {}) {
    logPlayer = obj.log ?? false;
    if (obj.fullscreen === "d") {
        fullscreenDocument = true;
    }

    console.log("PLAYER FOI INICIADO\n Log: ", logPlayer, "\n fullscreenDocument: ", fullscreenDocument);

}
// ==============================FUNÇÕES==============================
// add e controla as infos do player
function info(obj = {}) {
    textNomeTela.classList.remove('displayNone');
    textInfoVideo.classList.remove('displayNone');

    // Nome
    if (Object.hasOwn(obj, 'nome')) {
        textNomeTela.innerText = obj.nome ?? "";
    }

    // Informações do vídeo
    if (Object.hasOwn(obj, 'qualidade')) {
        textQualidadeVideo.innerText = obj.qualidade
            ? obj.qualidade + " "
            : "";
    }

    if (Object.hasOwn(obj, 'fps')) {
        textFpsVideo.innerText = obj.fps ? "| " + obj.fps + " " : "";
    }

    if (Object.hasOwn(obj, 'bitrate')) {
        textBitrateVideo.innerText = obj.bitrate
            ? " | " + obj.bitrate + " |"
            : "";
    }

    if (Object.hasOwn(obj, 'ping')) {
        textPingVideo.innerText = obj.ping
            ? " " + obj.ping
            : "";
    }

    // PLV
    if (Object.hasOwn(obj, 'plv')) {
        if (obj.plv == null) {
            CiconPLV.classList.add('displayNone');
        } else {
            CiconPLV.classList.remove('displayNone');

            const cores = {
                "0": "#ffffff00",
                "1": cor.branco,
                "2": cor.amarelo,
                "3": cor.vermelho
            };

            if (Object.hasOwn(cores, obj.plv)) {
                iconPLV.style.fill = cores[obj.plv];
            }
        }
    }

    // PLA
    if (Object.hasOwn(obj, 'pla')) {
        if (obj.pla == null) {
            CiconPLA.classList.add('displayNone');
        } else {
            CiconPLA.classList.remove('displayNone');

            const cores = {
                "0": "#ffffff00",
                "1": cor.branco,
                "2": cor.amarelo,
                "3": cor.vermelho
            };

            if (Object.hasOwn(cores, obj.pla)) {
                iconPLA.style.fill = cores[obj.pla];
            }
        }
    }

    // Alerta do player
    if (Object.hasOwn(obj, 'alertplayer')) {
        const alerta = obj.alertplayer;

        if (alerta == null) {
            textAlertPlayer.classList.add('displayNone');
            textAlertPlayer.innerText = "";
        } else {
            const texto = alerta.alerta ?? "";
            const tempo = alerta.time;

            textAlertPlayer.innerText = texto;
            textAlertPlayer.classList.remove('displayNone');

            if (tempo) {
                setTimeout(() => {
                    textAlertPlayer.classList.add('displayNone');
                    textAlertPlayer.innerText = "";
                }, tempo);
            }
        }
    }
}

// MOSTRAR CONTROLES NO PLAYER
function show(obj = {}) {
    // loading
    if (obj.loading) { loading.classList.remove('displayNone'); }
    // btn play
    if (obj.play) { btnPlay.classList.remove('displayNone'); }
    // btn mute
    if (obj.mute) { CbtnMutar.classList.remove('displayNone'); }
    // btn capture
    if (obj.capture) { btnToggleCaptura.classList.remove('displayNone'); }
    // btn mic
    if (obj.mic) { CbtnToggleMic.classList.remove('displayNone'); }
    // btn aud
    if (obj.aud) { CbtnToggleAud.classList.remove('displayNone'); }
    // btn call
    if (obj.call) { btnCallOff.classList.remove('displayNone'); }
    // btn telacheia
    if (obj.telaCheia) { btnToggleFullScreen.classList.remove('displayNone'); }
    // btn tmu
    if (obj.tmu) { CbtnToggleTMU.classList.remove('displayNone'); }

}

// CONTROLAR TAMANHO E FONTES DO PLAYER
function size(obj = {}) {
    const root = document.documentElement;
    if (obj.fontInfo) {
        root.style.setProperty('--fonte-text-player', obj.fontInfo + "px");
        let valorIcon = obj.fontInfo + 8
        root.style.setProperty('--tamanho-icone-player', valorIcon + "px");
    }
    if (obj.padding) {
        root.style.setProperty('--padding-control-player', obj.padding + "px");
    }
    if (obj.fontAlert) {
        root.style.setProperty('--font-alerta-player', obj.fontAlert + "px");
    }
}
// muda icones (ex mic desmutado pra mic mutado)
function icon(obj = {}) {
    const micOn = `<svg id="btnToggleMic" class="svgIconPlayer" xmlns="http://www.w3.org/2000/svg"  viewBox="0 -960 960 960"  ><path d="M395-435q-35-35-35-85v-240q0-50 35-85t85-35q50 0 85 35t35 85v240q0 50-35 85t-85 35q-50 0-85-35Zm85-205Zm-40 520v-123q-104-14-172-93t-68-184h80q0 83 58.5 141.5T480-320q83 0 141.5-58.5T680-520h80q0 105-68 184t-172 93v123h-80Zm68.5-371.5Q520-503 520-520v-240q0-17-11.5-28.5T480-800q-17 0-28.5 11.5T440-760v240q0 17 11.5 28.5T480-480q17 0 28.5-11.5Z"/></svg>`
    const micOff = `<svg id="btnToggleMic" class="svgIconPlayer" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"><path d="m710-362-58-58q14-23 21-48t7-52h80q0 44-13 83.5T710-362ZM480-594Zm112 112-72-72v-206q0-17-11.5-28.5T480-800q-17 0-28.5 11.5T440-760v126l-80-80v-46q0-50 35-85t85-35q50 0 85 35t35 85v240q0 11-2.5 20t-5.5 18ZM440-120v-123q-104-14-172-93t-68-184h80q0 83 57.5 141.5T480-320q34 0 64.5-10.5T600-360l57 57q-29 23-63.5 39T520-243v123h-80Zm352 64L56-792l56-56 736 736-56 56Z" /></svg>`

    const audOn = `<svg id="btnToggleAUD" class="svgIconPlayer" xmlns="http://www.w3.org/2000/svg"  viewBox="0 -960 960 960" ><path d="M360-120H200q-33 0-56.5-23.5T120-200v-280q0-75 28.5-140.5t77-114q48.5-48.5 114-77T480-840q75 0 140.5 28.5t114 77q48.5 48.5 77 114T840-480v280q0 33-23.5 56.5T760-120H600v-320h160v-40q0-117-81.5-198.5T480-760q-117 0-198.5 81.5T200-480v40h160v320Zm-80-240h-80v160h80v-160Zm400 0v160h80v-160h-80Zm-400 0h-80 80Zm400 0h80-80Z"/></svg>`
    const audioOff = `<svg class="svgIconPlayer" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" > <path d="M120-520A360 360 0 0 1 840-520L760-520A280 280 0 0 0 200-520Z" /> <path fill-rule="evenodd" d=" M120-520 L120-240 Q120-160 200-160 L360-160 L360-480 L200-480 L200-520 Z M200-400 L280-400 L280-240 L200-240 Z " /> <path fill-rule="evenodd" d=" M840-520 L840-240 Q840-160 760-160 L600-160 L600-480 L760-480 L760-520 Z M760-400 L680-400 L680-240 L760-240 Z " /><line x1="70" y1="-890" x2="890" y2="-70" stroke="#e3e3e3" stroke-width="64" stroke-linecap="square" /></svg>`

    if (obj.mic !== undefined) {
        CbtnToggleMic.innerHTML = obj.mic ? micOn : micOff;
    }

    if (obj.aud !== undefined) {
        CbtnToggleAud.innerHTML = obj.aud ? audOn : audioOff;
    }

    if (obj.tmu !== undefined) {
        btnToggleTMU.style.rotate = obj.tmu ? "0deg" : "180deg";
    }


}
// TELA CHEIA
function toggleFullScreen() {
    // tela chea
    if (!document.fullscreenElement) {

        if (fullscreenDocument) {
            document.documentElement.requestFullscreen();
            debug("O documento foi colocado em tela cheia.");
        } else {
            SPlayer.requestFullscreen();
            debug("O player foi colocado em tela cheia.");
        }

    } else {
        // sair da tela cheia
        document.exitFullscreen();
    }

}
async function play() {
    try {
        await videoPlayer.play();
        btnPlay.classList.add('displayNone');
        info({ alertplayer: null })
        debug("Foi dado play no video");
    } catch (error) {
        debug("Erro ao dar play no video ", error);
    }

}
function pause() {
    videoPlayer.pause();
    debug("O player foi pausado");
}
let isMute = true
function mute() {

    if (isMute) {
        videoPlayer.muted = true;
        CbtnMutar.innerHTML = `<svg id="btnMutar" class="svgIconPlayer" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" ><path d="M792-56 671-177q-25 16-53 27.5T560-131v-82q14-5 27.5-10t25.5-12L480-368v208L280-360H120v-240h128L56-792l56-56 736 736-56 56Zm-8-232-58-58q17-31 25.5-65t8.5-70q0-94-55-168T560-749v-82q124 28 202 125.5T840-481q0 53-14.5 102T784-288ZM650-422l-90-90v-130q47 22 73.5 66t26.5 96q0 15-2.5 29.5T650-422ZM480-592 376-696l104-104v208Zm-80 238v-94l-72-72H200v80h114l86 86Zm-36-130Z"/></svg>`
        debug("O player foi mutado");
        isMute = false
    } else if (!isMute) {
        videoPlayer.muted = false;
        CbtnMutar.innerHTML = `<svg id="btnMutar" class="svgIconPlayer" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" ><path d="M560-131v-82q90-26 145-100t55-168q0-94-55-168T560-749v-82q124 28 202 125.5T840-481q0 127-78 224.5T560-131ZM120-360v-240h160l200-200v640L280-360H120Zm440 40v-322q47 22 73.5 66t26.5 96q0 51-26.5 94.5T560-320ZM400-606l-86 86H200v80h114l86 86v-252ZM300-480Z"/></svg>`
        debug("O player foi desmutado");
        isMute = true
    }
}
// MEDIR FPS
let fpsCallbackId = null;
let fpsUltimoTempo = 0;
let fpsUltimoFrames = 0;

function iniciarFPS() {
    pararFPS(); // garante que nunca existam dois loops ao mesmo tempo

    if (!('requestVideoFrameCallback' in HTMLVideoElement.prototype)) {
        debug("Navegador sem suporte a requestVideoFrameCallback");
        return;
    }

    const loop = (agora, metadata) => {
        if (!fpsUltimoTempo) {
            // primeira leitura, só guarda o ponto de partida
            fpsUltimoTempo = agora;
            fpsUltimoFrames = metadata.presentedFrames;
        } else if (agora - fpsUltimoTempo >= 1000) {
            const fps = (metadata.presentedFrames - fpsUltimoFrames) * 1000 / (agora - fpsUltimoTempo);
            info({ fps: Math.round(fps) + " FPS" });
            fpsUltimoTempo = agora;
            fpsUltimoFrames = metadata.presentedFrames;
        }
        fpsCallbackId = videoPlayer.requestVideoFrameCallback(loop);
    };

    fpsCallbackId = videoPlayer.requestVideoFrameCallback(loop);
}

function pararFPS() {
    if (fpsCallbackId !== null) {
        videoPlayer.cancelVideoFrameCallback(fpsCallbackId);
        fpsCallbackId = null;
    }
    fpsUltimoTempo = 0;
    fpsUltimoFrames = 0;
}

// add e tira o video ao player
async function stream(obj = {}) {

    if (obj.stream) {
        imgCapaPlayer.style.display = 'none'
        videoPlayer.style.display = 'flex'
        debug("Video iniciado");
        if (obj.stream instanceof MediaStream) {
            // WebRTC
            videoPlayer.srcObject = obj.stream;
            iniciarFPS();
            debug("MediaStream foi adicionado ao video");
        } else {
            // URL de vídeo
            videoPlayer.src = obj.stream;
            iniciarFPS();
            debug("URL foi adicionada ao video:", obj.stream);
        }
    } else {
        pararFPS();
        videoPlayer.pause();
        videoPlayer.srcObject = null;
        videoPlayer.removeAttribute('src');
        videoPlayer.load();
        videoPlayer.style.display = 'none'
        btnPlay.classList.add('displayNone');
        debug("O video foi desativado");
        imgCapaPlayer.style.display = 'flex'
        info({ nome: "TELA", qualidade: "INFO", fps: "", bitrate: "", ping: "", plv: null, pla: null, alertplayer: null });
    }
    if (obj.autoplay) {
        try {
            btnPlay.classList.add('displayNone');
            await videoPlayer.play();
        } catch (error) {
            debug("Erro ao dar play no video ", error);
            btnPlay.classList.remove('displayNone');
            info({ alertplayer: { alerta: "Autoplay bloqueado", time: 3000 } });
        }
    } else {
        btnPlay.classList.remove('displayNone');
    }

    if (!obj.stream) {
        btnPlay.classList.add('displayNone');
    }


}

// Gerencia lista de reprodução do player, guarda stream e infos do mesmo

const gameplay = "/assets/components/player/assets/Video Project 5.mp4"
const tocata = "/assets/components/player/assets/tocata.mp4"
let StreamLR = {
    streamIDAtual: "",
    lista: [
        { player: true, id: "01", nome: "marcelo", stream: tocata, fps: "100", bitrate: "2 Kbps", ping: "100 ms", pla: "1", plv: "1" },
        { player: true, id: "02", nome: "pitbull", stream: gameplay, qualidade: "1080p", fps: "100 fps" },
        { player: true, id: "03", nome: "princesa", stream: "video", qualidade: "1080p", fps: "100 fps" },
    ],
}
// console.log("|__DEBUG__| arr:", StreamLR);


// Atualiza as informações da stream selecionada
function atualizarInfo() {
    if (StreamLR.streamIDAtual === "") return;

    const dados = StreamLR.lista.find(
        item => item.id === StreamLR.streamIDAtual
    );

    if (!dados) {
        console.error("Stream não encontrada para atualizar infos do player");
        return;
    }
    info({
        nome: dados.nome ?? "",
        bitrate: dados.bitrate ?? "",
        ping: dados.ping ?? "",
        plv: dados.plv ?? null,
        pla: dados.pla ?? null
    });
}

// Executa a atualização a cada segundo
setInterval(atualizarInfo, 1000);
// gerenciador do player (lista de reprodução)
async function gerenciadorStream(obj = {}) {


    // verifica se ja exite stream com tal id
    function verificar(id) {
        const res = StreamLR.lista.some(item => item.id === id);
        if (!res) {
            debug(`Não existe nenhuma stream com esse id: ${id}`);
            return false;
        } else {
            debug(`Essa stream id: ${id} existe`);
            return true;
        }
    }

    // busca stream pelo id
    function buscar(id) {
        const res = StreamLR.lista.find(item => item.id === id) ?? null;
        if (res) {
            return { success: true, erro: null, msg: null, conteudo: res }
        } else {
            return { success: false, erro: null, msg: null, conteudo: null }
        }
    }

    // pega a lista de pretodução
    if (obj.tipo === "getList") {
        if (StreamLR) {
            return { success: true, erro: null, msg: null, conteudo: StreamLR }
        } else {
            console.error("Não foi possível achar a lista de reprodução");
            return { success: false, erro: "List_Null", msg: "Não foi possível achar a lista de reprodução", conteudo: null }
        }
    }

    // add objeto de stream a listaStream
    if (obj.tipo === "add") {
        const res = verificar(obj.conteudo.id);
        if (res) {
            return { success: false, erro: "ID_Null", msg: null, conteudo: null }
        }
        StreamLR.lista.push(obj.conteudo);
        debug(`Stream id: ${obj.conteudo.id} foi add a listaStream`);
        return { success: true, erro: null, msg: null, conteudo: null }
    }

    // deleta objeto de stream de listaStream
    if (obj.tipo === "del") {
        const res = verificar(obj.conteudo.id);
        if (!res) {
            return { success: false, erro: "ID_Null", msg: null, conteudo: null }
        }
        StreamLR.lista = StreamLR.lista.filter(stream => stream.id !== obj.conteudo.id);
        if (StreamLR.streamIDAtual === obj.conteudo.id) {
            await stream({ stream: null });
            StreamLR.streamIDAtual = "";
        }
        debug(`Stream id: ${obj.conteudo.id} foi retirado da listaStream`);
        return { success: true, erro: null, msg: null, conteudo: null }
    }

    // edita a lista
    if (obj.tipo === "edit") {
        // verifica se a lista existe
        if (!StreamLR) {
            return { success: false, erro: null, msg: null, conteudo: null }
        }
        const res = buscar(obj.conteudo.id);
        if (!res.success) {
            return { success: false, erro: "Obj_Stream_Null", msg: null, conteudo: null }
        }
        const dados = obj.conteudo;
        const editStream = res.conteudo;

        if (dados.nome !== undefined) editStream.nome = dados.nome;
        if (dados.bitrate !== undefined) editStream.bitrate = dados.bitrate;
        if (dados.ping !== undefined) editStream.ping = dados.ping;
        if (dados.pla !== undefined) editStream.pla = dados.pla;
        if (dados.plv !== undefined) editStream.plv = dados.plv;
    }

    // exibe stream no player
    if (obj.tipo === "use") {
        const res = verificar(obj.conteudo.id);
        if (!res) {
            return { success: false, erro: "ID_Null", msg: null, conteudo: null }
        }
        const data = buscar(obj.conteudo.id);
        if (!data.success) {
            return { success: false, erro: "Stream_Null", msg: "Stream não encontrada", conteudo: null }
        }
        // limpa video
        await stream({ stream: null });
        // add novo video
        const video = data.conteudo.stream
        await stream({ stream: video, autoplay: true });
        StreamLR.streamIDAtual = data.conteudo.id;
        info({fps:"0 FPS"});
        atualizarInfo();
    }

    // desliga video
    if (obj.tipo === "none") {
        // limpa video
        await stream({ stream: null });
        StreamLR.streamIDAtual = ""
    }


    console.log("|__DEBUG__| arr:", StreamLR);
}
// captura de tela
let capturaOn = false;
let capturaPendente = false;

async function pararCaptura() {
    if (!capturaOn) return;
    capturaOn = false;
    captura.stopScreen();
    await gerenciadorStream({ tipo: "del", conteudo: { id: "cap" } });
    document.dispatchEvent(new CustomEvent('player:capture-stopped'));
    btnToggleCaptura.style.fill = cor.branco;
}

async function capturaTela() {
    if (capturaPendente) return;
    if (capturaOn) return pararCaptura();

    capturaPendente = true;
    try {
        const res = await captura.getScreen({ fps: 60, cursor: true, audio: true, onEnded: pararCaptura });
        if (!res.success) return;

        const cap = res.conteudo;
        capturaOn = true;

        await gerenciadorStream({ tipo: "del", conteudo: { id: "cap" } });
        await gerenciadorStream({ tipo: "add", conteudo: { id: "cap", nome: "Minha captura", stream: cap, plv: "1", pla: "1" } });
        await gerenciadorStream({ tipo: "use", conteudo: { id: "cap" } });

        document.dispatchEvent(new CustomEvent('player:capture', { detail: { cap } }));
        btnToggleCaptura.style.fill = cor.vermelho;
    } finally {
        capturaPendente = false;
    }
}
// ==============================EVENTOS==============================
// pega resolução do video e exibe
videoPlayer.addEventListener('loadedmetadata', (x) => {
    const largura = videoPlayer.videoWidth
    const altura = videoPlayer.videoHeight
    info({ qualidade: `${largura}x${altura}` });
});
// atualiza info de resolução quando ela muda 
videoPlayer.addEventListener('resize', () => {
    const largura = videoPlayer.videoWidth;
    const altura = videoPlayer.videoHeight;
    info({ qualidade: `${largura}x${altura}` });
});
// ==============================CONTROLE==============================
btnPlay.addEventListener('click', play);
CbtnMutar.addEventListener('click', mute);
btnToggleCaptura.addEventListener('click', capturaTela);
btnToggleFullScreen.addEventListener('click', toggleFullScreen);
// ==============================EXPORTAÇÃO==============================

export const player = {
    init,
    info,
    config: {
        show,
        size,
        icon
    },
    btn: {
        CbtnToggleMic,
        CbtnToggleAud,
        btnCallOff,
        CbtnToggleTMU,
    },
    video: {
        gerenciadorStream
    }
};

//_______________DAQUI PRA BAIXO, É APENAS AMBIENTE DE TESTE_______________



// const v = "/assets/components/player/assets/Video Project 5.mp4"
// player.init({ log: true, fullscreen: "d" })

// // player.info({
// //     fps: "60 FPS"
// // })


// player.config.size({
//     padding: 10,
//     fontAlert: 20,
//     fontInfo: 17,
// })

// player.video.stream({ stream: v, autoplay: true });

// CbtnToggleMic.addEventListener('click', () => {

// })
// player.info({
//     nome: "Marcelo", qualidade: "1920x1080",
//     fps: "60 FPS", bitrate: "2 Kbps",
//     ping: "100 ms", plv: "1", pla: "1",
//     // alertplayer: { alerta: "d", time: 1000 }
// })

// player.info({
//     nome: "Nome tela",
//     fps: "FPS", bitrate: "Bitrate",
//     ping: "ping", plv: "1", pla: "1",
// })
// player.config.show({
//     play: false,
//     loading: false,
//     mute: true,
//     capture: true,
//     mic: true,
//     aud: true,
//     call: true,
//     telaCheia: true,
//     tmu: true,
// });

// player.config.icon({
//     mic: true,
//     aud: true,
//     tmu: true
// });

// player.config.show({
//     mic: true,
//     aud: true,
//     call: true,
// });






// btnToggleTMU.addEventListener('click', () => {
//     gerenciadorStream({
//         tipo: "edit",
//         conteudo: {
//             id: "01",
//             nome: "Marcelo mudado",
//             bitrate:"indio",
//             pla:"0101",
//             plv:"asdasd"
//         }
//     });
// });
// btnCallOff.addEventListener('click', () => {
//     player.video.stream({ stream: v, autoplay: true });
//     // navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
//     //     .then(stream => {
//     //         player.video.stream({ stream: stream, autoplay: true });
//     //     })
//     //     .catch(err => console.error("Erro ao capturar tela:", err));


// });

//  < !--player injetado-- >
//             < !-- < script type = "module" >
//                 import { mountPlayer } from '/assets/components/player/loader.js';
// const player = await mountPlayer(document.getElementById('playerMount'));
// player.init({ log: true, fullscreen: "d" });
// player.config.show({ mute: true, capture: true, telaCheia: true, tmu: true });
//                 // player.info({nome: "Simul", qualidade:"info"})
//             </script > -->

















