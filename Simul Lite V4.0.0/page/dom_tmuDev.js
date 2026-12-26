// CONEXÃO
const selectStatusOnline = document.getElementById('selectStatusOnline');
const selectID = document.getElementById('selectID');
const inputAddID = document.getElementById('inputAddID');
const nomeUsuario = document.getElementById('nomeUsuario');
const btnConectar = document.getElementById('btnConectar');
const btnConvidar = document.getElementById('btnConvidar');
const btnDesconectar = document.getElementById('btnDesconectar');
const btnDeleteUser = document.getElementById('btnDeleteUser');
const btnCopiarNome = document.getElementById('btnCopiarNome');

// LOADING
const CalertDev = document.getElementById('CalertDev');
const loading = document.getElementById('loading');
const textAlert = document.getElementById('textAlert');

// ESTATISTICA
const textStatusDev = document.getElementById('textStatusDev');
const textConexaoDev = document.getElementById('textConexaoDev');
const textProtocoloDev = document.getElementById('textProtocoloDev');
const textConnectionUptimeDev = document.getElementById('textConnectionUptimeDev');
const textPingRTTDev = document.getElementById('textPingRTTDev');
const textJitterDev = document.getElementById('textJitterDev');
const textPacketLossDev = document.getElementById('textPacketLossDev');
const textBitrateRecebidoDev = document.getElementById('textBitrateRecebidoDev');
const textBitrateEnviadoDev = document.getElementById('textBitrateEnviadoDev');
const textBytesEnviadosDev = document.getElementById('textBytesEnviadosDev');
const textBytesRecebidosDev = document.getElementById('textBytesRecebidosDev');

// USUARIOS
const CusuariosDEV = document.getElementById('CusuariosDEV');
const textAvisoSU = document.getElementById('textAvisoSU');
const textIconLive = document.getElementById('textIconLive');


// SVGs
const micOn = `<svg class="svgIconUser" xmlns="http://www.w3.org/2000/svg"  viewBox="0 -960 960 960"  ><path d="M395-435q-35-35-35-85v-240q0-50 35-85t85-35q50 0 85 35t35 85v240q0 50-35 85t-85 35q-50 0-85-35Zm85-205Zm-40 520v-123q-104-14-172-93t-68-184h80q0 83 58.5 141.5T480-320q83 0 141.5-58.5T680-520h80q0 105-68 184t-172 93v123h-80Zm68.5-371.5Q520-503 520-520v-240q0-17-11.5-28.5T480-800q-17 0-28.5 11.5T440-760v240q0 17 11.5 28.5T480-480q17 0 28.5-11.5Z"/></svg>`
const micOff = `<svg class="svgIconUser" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"><path d="m710-362-58-58q14-23 21-48t7-52h80q0 44-13 83.5T710-362ZM480-594Zm112 112-72-72v-206q0-17-11.5-28.5T480-800q-17 0-28.5 11.5T440-760v126l-80-80v-46q0-50 35-85t85-35q50 0 85 35t35 85v240q0 11-2.5 20t-5.5 18ZM440-120v-123q-104-14-172-93t-68-184h80q0 83 57.5 141.5T480-320q34 0 64.5-10.5T600-360l57 57q-29 23-63.5 39T520-243v123h-80Zm352 64L56-792l56-56 736 736-56 56Z" /></svg>`
const audOn = `<svg class="svgIconUser" xmlns="http://www.w3.org/2000/svg"  viewBox="0 -960 960 960" ><path d="M360-120H200q-33 0-56.5-23.5T120-200v-280q0-75 28.5-140.5t77-114q48.5-48.5 114-77T480-840q75 0 140.5 28.5t114 77q48.5 48.5 77 114T840-480v280q0 33-23.5 56.5T760-120H600v-320h160v-40q0-117-81.5-198.5T480-760q-117 0-198.5 81.5T200-480v40h160v320Zm-80-240h-80v160h80v-160Zm400 0v160h80v-160h-80Zm-400 0h-80 80Zm400 0h80-80Z"/></svg>`
const audOff = `<svg class="svgIconUser" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"> <path d="M120-520A360 360 0 0 1 840-520L760-520A280 280 0 0 0 200-520Z" /> <path fill-rule="evenodd" d=" M120-520 L120-240 Q120-160 200-160 L360-160 L360-480 L200-480 L200-520 Z M200-400 L280-400 L280-240 L200-240 Z " /> <path fill-rule="evenodd" d=" M840-520 L840-240 Q840-160 760-160 L600-160 L600-480 L760-480 L760-520 Z M760-400 L680-400 L680-240 L760-240 Z " /> <line x1="70" y1="-890" x2="890" y2="-70" stroke="#000000" stroke-width="64" stroke-linecap="square" /> </svg>`

const cor = {
    branco: "#ffffff",
    amarelo: "#ffff00",
    vermelho: "#ff0000",
    verde:"#00ac00"
}

import {ls} from './ls.js'
// ls.Registrar()
// ===============FUNÇÕES===============

// CAPTURAR INFOS DE CONEXÃO
function getData(arr=[]){
    if (arr.length === 0) {
        return { success: false, erro:"Falta parametros no array", msg:null, conteudo: null }
    }
    const response = {}
    if(arr.includes("status") || arr.includes("all")){
        const status = selectStatusOnline.value
        response.status = status;
    }
    if(arr.includes("selectID") || arr.includes("all")){
        const selecionarID = selectID.value
        response.selectID = selecionarID;
    }
    if(arr.includes("addID") || arr.includes("all")){
        const textID = inputAddID.value
        response.addID = textID;
    }
    if(arr.includes("nome") || arr.includes("all")){
        const UserName = nomeUsuario.value
        response.nome = UserName;
    }
    return { success: true, erro:null, msg:null, conteudo: response }
    
}

// EDITAR DATA DE CONEXÃO
function editData(obj={}){

    if("status" in obj){
        if(obj.status){
            selectStatusOnline.value = "Online"
        }else{
            selectStatusOnline.value = "Offline"
        }
    }
    if("selectID" in obj){
        selectID.value = obj.selectID
    }
    if("id" in obj){
        inputAddID.value = obj.id
    }
    if("nome" in obj){
        nomeUsuario.value = obj.nome
    }
}

// FUNÇÃO PARA EDITAR INFO NO HTML
let uptimeTimer = null;
function info(obj = {}) {
    if (obj.status !== undefined) {
        textStatusDev.innerText = obj.status === true ? "Online" : "Offline";
        if(obj.status === true){
            textStatusDev.style.background = '#00ac00'
        }
        if(obj.status === false){
            textStatusDev.style.background = '#ff0000'
        }
    }
    if (obj.tipoConexao !== undefined) {
        textConexaoDev.innerText = obj.tipoConexao;
    }
    if (obj.protocolo !== undefined) {
        textProtocoloDev.innerText = obj.protocolo;
    }
    if (obj.uptime !== undefined) {
        // para o contador anterior, para não acumular vários timers
        clearInterval(uptimeTimer);

        if (obj.uptime) {
            const inicio = Date.now();
            uptimeTimer = setInterval(() => {
                const tempo = Date.now() - inicio;
                const segundos = Math.floor(tempo / 1000);

                const horas = Math.floor(segundos / 3600);
                const minutos = Math.floor((segundos % 3600) / 60);
                const seg = segundos % 60;

                textConnectionUptimeDev.innerText =
                    `${String(horas).padStart(2, "0")}:` +
                    `${String(minutos).padStart(2, "0")}:` +
                    `${String(seg).padStart(2, "0")}`;
            }, 1000);
        } else {
            // uptime: false -> para e zera
            textConnectionUptimeDev.innerText = "00:00:00";
        }
    }
    if (obj.ping !== undefined) {
        textPingRTTDev.innerText = obj.ping;
    }
    if (obj.jitter !== undefined) {
        textJitterDev.innerText = obj.jitter;
    }
    if (obj.pl !== undefined) {
        textPacketLossDev.innerText = obj.pl;
    }
    if (obj.bitrateRecebido !== undefined) {
        textBitrateRecebidoDev.innerText = obj.bitrateRecebido;
    }
    if (obj.bitrateEnviado !== undefined) {
        textBitrateEnviadoDev.innerText = obj.bitrateEnviado;
    }
    if (obj.bytesEnviados !== undefined) {
        textBytesEnviadosDev.innerText = obj.bytesEnviados;
    }
    if (obj.bytesRecebidos !== undefined) {
        textBytesRecebidosDev.innerText = obj.bytesRecebidos;
    }
    if (obj.estado !== undefined) {
        textEstadoConexaoDev.innerText = obj.estado;
    }
    if (obj.tempoConectar !== undefined) {
        textTempoConectarDev.innerText = obj.tempoConectar;
    }
    if (obj.reconexoes !== undefined) {
        textReconexoesDev.innerText = obj.reconexoes;
    }
    if (obj.motivoDesconexao !== undefined) {
        textMotivoDesconexaoDev.innerText = obj.motivoDesconexao;
    }
    if (obj.atrasoBuffer !== undefined) {
        textAtrasoBufferDev.innerText = obj.atrasoBuffer;
    }
    if (obj.freezes !== undefined) {
        textFreezesDev.innerText = obj.freezes;
    }
    if (obj.framesDescartados !== undefined) {
        textFramesDescartadosDev.innerText = obj.framesDescartados;
    }
    if (obj.codec !== undefined) {
        textCodecDev.innerText = obj.codec;
    }
}

// ADD USUARIO
function addUser(obj = {}) {
    textAvisoSU.classList.add('displayNoneDev');


    if (!obj.nome) {
        console.error("Faltou nome de usuário no obj.nome");
    }


    const nome = obj.nome
    let live = "displayNoneDev"
    if (obj.live) { live = "" }
    let mic = micOff
    let tipoMic = "micOff"
    if (obj.mic) { mic = micOn }
    let aud = audOff
    if (obj.aud) { aud = audOn }


    CusuariosDEV.insertAdjacentHTML('beforeend', `
        <div class="usuario" data-id="${obj.id}">
            <div class="CnomeUsuario">
                <p class="textNomeUsuario">${nome}</p>
            </div>
            <div class="CinfoUsuario">
                <div class="BoxIconLiveInfo">
                    <p id="textIconLive" class="textIconLive ${live}">LIVE</p>
                </div>
                <div class="BoxIconInfo boxMicInfo" data-id="${"s"}">
                    ${mic}
                </div>
                <div class="BoxIconInfo boxAudInfo">
                    ${aud}
                </div>
            </div>
        </div>
    `);
}
// EDITAR USUARIO
function editUser(obj = {}) {

    const conectando = "#ffff00da"
    const conectado = "#ffffff80"

    const id = obj.id
    if (!id) { 
        console.error("Falta ID para editar usuário"); 
        return { success: false, erro:"ID NULL", msg:"Falta ID válido para editar usuário", conteudo: null }
    }

    const usuario = CusuariosDEV.querySelector(`[data-id="${id}"]`);
    if (!usuario) { 
        console.error(`Usuário com ID: ${id} não foi encontrado`); 
        return { success: false, erro:`ID: ${id}, inválido`, msg:`Não foi possivel achar um usuario com esse ID: ${id}`, conteudo: null }
    }

    if(obj.conectando){
        usuario.style.background = conectando
    }else{
        usuario.style.background = conectado
    }
    
    

    // Edita nome 
    if ("nome" in obj) {
        usuario.querySelector('.textNomeUsuario').textContent = obj.nome;
    }

    // Edita live 
    if ("live" in obj) {
        usuario.querySelector('.textIconLive').classList.toggle('displayNoneDev', !obj.live);
    }

    // Edita microfone
    if ("mic" in obj) {
        usuario.querySelector('.boxMicInfo').innerHTML = obj.mic ? micOn : micOff;
            
    }

    // Edita áudio 
    if ("aud" in obj) {
        usuario.querySelector('.boxAudInfo').innerHTML =
            obj.aud ? audOn : audOff;
    }
}

// EXLUIR USUARIO
function deleteUser(id){
    if (!id) { 
        console.error("Falta ID para deletar usuário"); 
        return { success: false, erro:"ID NULL", msg:"Falta ID válido para deletar usuário", conteudo: null }
    }

    const usuario = CusuariosDEV.querySelector(`[data-id="${id}"]`);
    if (!usuario) { 
        console.error(`Usuário com ID: ${id} para ser deletado não foi encontrado`); 
        return { success: false, erro:`ID: ${id}, inválido`, msg:`Não foi possivel achar um usuario com esse ID: ${id} para deletar`, conteudo: null }
    }
    usuario.remove();
    console.log(`Usuário ID: ${id} foi removido da lista`)
    if (!CusuariosDEV.querySelector('.usuario')) {
        textAvisoSU.classList.remove('displayNoneDev');
    }
}
// MOSTRA E OCULTA BTNs
function show(obj={}){
    if("conectar" in obj){
        btnConectar.classList.toggle("displayNoneDev", !obj.conectar);
    }
    if("convidar" in obj){
        btnConvidar.classList.toggle("displayNoneDev", !obj.convidar);
    }
    if("desligar" in obj){
        btnDesconectar.classList.toggle("displayNoneDev", !obj.desligar);
    }
}
// CONTROLA O LOADING
function alertDev(obj={}){
    if(obj.loading){
        // CalertDev.classList.remove("displayNoneDev");
        loading.classList.remove("displayNoneDev");
    }else{
        loading.classList.add("displayNoneDev");
    }

    if(obj.alert){
        textAlert.innerText = obj.alert.text
        if(obj.alert.color){
            textAlert.style.color = cor[obj.alert.color];
        }
    }else{
        textAlert.innerText = ""
    }
    // time
    const time = typeof obj.alert.time === "number" ? obj.alert.time : 3000;
    if(obj.alert.time){
        setTimeout(() => {
            loading.classList.add("displayNoneDev");
            textAlert.innerText = ""
        }, time);
    }
}

// ===============SCRIPT===============

selectID.addEventListener('change', () => {
    if (selectID.value !== "0") {
        // selectID em contatos
        inputAddID.disabled = true;
        const contato = selectID.value;
        inputAddID.value = contato
    }else{
        inputAddID.disabled = false;
        inputAddID.value = ""
    }
});

btnDeleteUser.addEventListener('click', ()=>{

})


// ===============EXPORTAR FUNÇÃO===============

export const tmu = {
    getData,
    editData,
    info,
    addUser,
    editUser,
    deleteUser,
    btn:{
        btnConectar,
        btnConvidar,
        btnDesconectar,
        btnDeleteUser,
        btnCopiarNome,
        nomeUsuario
    },
    select:{
        selectStatusOnline,
        selectID,
        
    },
    show,
    alertDev,
}






// |=====|=====|=====||___AMBIENTE DE TESTE___||=====|=====|=====|

// alertDev({
//     loading:true,
//     alert:{
//         text:"Buscando conexão com princesa (2)",
//         color:"a"
//     }
// })

// addUser({
//     nome: "Marcelo",
//     id: "01",
//     live: true,
//     mic: false,
//     aud: false
// })
// addUser({
//     nome: "Princesa",
//     id: "02",
//     live: false,
//     mic: true,
//     aud: false
// })

// addUser({ nome: "Marcelo", id: "03", live: true, mic: false, aud: false });

document.addEventListener('click',()=>{
    
})
document.addEventListener('dblclick',()=>{
    
})

// editData({
//     status: true,
//     selectID: "Princesa",
//     id:"12345",
//     nome:"Pulguento"
// });


// info({
//     status: true,
//     estado: "connected",
//     tipoConexao: "TURN",
//     protocolo: "TCP",
//     uptime: true,
//     tempoConectar: "1.8 s",
//     reconexoes: 1,
//     motivoDesconexao: "Nenhuma",
//     ping: "100 ms",
//     jitter: "5 ms",
//     pl: "10%",
//     atrasoBuffer: "120 ms",
//     freezes: 0,
//     framesDescartados: 2,
//     codec: "VP9",
//     bitrateRecebido: "2500 kbps",
//     bitrateEnviado: "0 kbps",
//     bytesEnviados: "10 MB",
//     bytesRecebidos: "8 MB"
// });


// show({
//     // conectar:true,
//     convidar:true,
//     desligar:true
// })


btnConectar.addEventListener('click', () => {
    
})



















// // CONEXÃO
// const selectStatusOnline = document.getElementById('selectStatusOnline');
// const selectID = document.getElementById('selectID');
// const inputAddID = document.getElementById('inputAddID');
// const nomeUsuario = document.getElementById('nomeUsuario');
// const btnConectar = document.getElementById('btnConectar');
// const btnCancelar = document.getElementById('btnCancelar');

// // LOADING
// const CalertDev = document.getElementById('CalertDev');
// const loading = document.getElementById('loading');
// const textAlert = document.getElementById('textAlert');

// // ESTATISTICA
// const textStatusDev = document.getElementById('textStatusDev');
// const textConexaoDev = document.getElementById('textConexaoDev');
// const textProtocoloDev = document.getElementById('textProtocoloDev');
// const textConnectionUptimeDev = document.getElementById('textConnectionUptimeDev');
// const textPingRTTDev = document.getElementById('textPingRTTDev');
// const textJitterDev = document.getElementById('textJitterDev');
// const textPacketLossDev = document.getElementById('textPacketLossDev');
// const textBitrateRecebidoDev = document.getElementById('textBitrateRecebidoDev');
// const textBitrateEnviadoDev = document.getElementById('textBitrateEnviadoDev');
// const textBandaDisponivelUploadDev = document.getElementById('textBandaDisponivelUploadDev');
// const textBytesEnviadosDev = document.getElementById('textBytesEnviadosDev');
// const textBytesRecebidosDev = document.getElementById('textBytesRecebidosDev');

// // USUARIOS
// const CusuariosDEV = document.getElementById('CusuariosDEV');
// const textAvisoSU = document.getElementById('textAvisoSU');
// const textIconLive = document.getElementById('textIconLive');



// const micOn = `<svg class="svgIconUser" xmlns="http://www.w3.org/2000/svg"  viewBox="0 -960 960 960"  ><path d="M395-435q-35-35-35-85v-240q0-50 35-85t85-35q50 0 85 35t35 85v240q0 50-35 85t-85 35q-50 0-85-35Zm85-205Zm-40 520v-123q-104-14-172-93t-68-184h80q0 83 58.5 141.5T480-320q83 0 141.5-58.5T680-520h80q0 105-68 184t-172 93v123h-80Zm68.5-371.5Q520-503 520-520v-240q0-17-11.5-28.5T480-800q-17 0-28.5 11.5T440-760v240q0 17 11.5 28.5T480-480q17 0 28.5-11.5Z"/></svg>`
// const micOff = `<svg class="svgIconUser" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"><path d="m710-362-58-58q14-23 21-48t7-52h80q0 44-13 83.5T710-362ZM480-594Zm112 112-72-72v-206q0-17-11.5-28.5T480-800q-17 0-28.5 11.5T440-760v126l-80-80v-46q0-50 35-85t85-35q50 0 85 35t35 85v240q0 11-2.5 20t-5.5 18ZM440-120v-123q-104-14-172-93t-68-184h80q0 83 57.5 141.5T480-320q34 0 64.5-10.5T600-360l57 57q-29 23-63.5 39T520-243v123h-80Zm352 64L56-792l56-56 736 736-56 56Z" /></svg>`

// const audOn = `<svg class="svgIconUser" xmlns="http://www.w3.org/2000/svg"  viewBox="0 -960 960 960" ><path d="M360-120H200q-33 0-56.5-23.5T120-200v-280q0-75 28.5-140.5t77-114q48.5-48.5 114-77T480-840q75 0 140.5 28.5t114 77q48.5 48.5 77 114T840-480v280q0 33-23.5 56.5T760-120H600v-320h160v-40q0-117-81.5-198.5T480-760q-117 0-198.5 81.5T200-480v40h160v320Zm-80-240h-80v160h80v-160Zm400 0v160h80v-160h-80Zm-400 0h-80 80Zm400 0h80-80Z"/></svg>`
// const audOff = `<svg class="svgIconUser" xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"> <path d="M120-520A360 360 0 0 1 840-520L760-520A280 280 0 0 0 200-520Z" /> <path fill-rule="evenodd" d=" M120-520 L120-240 Q120-160 200-160 L360-160 L360-480 L200-480 L200-520 Z M200-400 L280-400 L280-240 L200-240 Z " /> <path fill-rule="evenodd" d=" M840-520 L840-240 Q840-160 760-160 L600-160 L600-480 L760-480 L760-520 Z M760-400 L680-400 L680-240 L760-240 Z " /> <line x1="70" y1="-890" x2="890" y2="-70" stroke="#000000" stroke-width="64" stroke-linecap="square" /> </svg>`


// function addUser(obj = {}) {
//     textAvisoSU.classList.add('displayNoneDev')


//     if (!obj.nome) {
//         console.error("Faltou nome de usuário no obj.nome");
//     }


//     const nome = obj.nome
//     let live = "displayNoneDev"
//     if (obj.live) { live = "" }
//     let mic = micOff
//     let tipoMic = "micOff"
//     if (obj.mic) { mic = micOn }
//     let aud = audOff
//     if (obj.aud) { aud = audOn }


//     CusuariosDEV.insertAdjacentHTML('beforeend', `
//         <div class="usuario" data-id="${obj.id}">
//                             <div class="CnomeUsuario">
//                                 <p class="textNomeUsuario">${nome}</p>
//                             </div>
//                             <div class="CinfoUsuario">
//                                 <div class="BoxIconLiveInfo">
//                                     <p id="textIconLive" class="textIconLive ${live}">LIVE</p>
//                                 </div>
//                                 <div class="BoxIconInfo boxMicInfo" data-id="${"s"}">
//                                     ${mic}
//                                 </div>
//                                 <div class="BoxIconInfo boxAudInfo">
//                                     ${aud}
//                                 </div>
//                             </div>
//                         </div>
//     `);
// }
// function editUser(obj = {}) {
//     const id = obj.id
//     if (!id) { console.error("Falta ID para editar usuário"); return }

//     const nome = obj.nome
//     let live = "displayNoneDev"
//     if (obj.live) { live = "" }
//     let mic = micOff
//     if (obj.mic) { mic = micOn }
//     let aud = audOff
//     if (obj.aud) { aud = audOn }

//     const usuario = CusuariosDEV.querySelector(`[data-id="${id}"]`);
//     if (!usuario) { console.error(`Usuário com ID: ${id} não foi encontrado`); return }

//     // Edita nome 
//     if ("nome" in obj) {
//         usuario.querySelector('.textNomeUsuario').textContent = obj.nome;
//     }

//     // Edita live 
//     if ("live" in obj) {
//         usuario.querySelector('.textIconLive')
//             .classList.toggle('displayNoneDev', !obj.live);
//     }

//     // Edita microfone
//     if ("mic" in obj) {
//         usuario.querySelector('.boxMicInfo').innerHTML = obj.mic ? micOn : micOff;
//             console.log("tem mic")
//     }

//     // Edita áudio 
//     if ("aud" in obj) {
//         usuario.querySelector('.boxAudInfo').innerHTML =
//             obj.aud ? audOn : audOff;
//     }
// }

// // ===============AMBIENTE DE TESTE===============
// const a = { 
//     carro:false
// }
// if(a.carro){
//     console.log("carro true")
// }else{
//     console.log("carro n existe")
// }



// addUser({
//     nome: "Pitbull",
//     id: "01",
//     live: false,
//     mic: false,
//     aud: false
// })
// addUser({
//     nome: "Marcelo",
//     id: "02",
//     live: true,
//     mic: false,
//     aud: true
// })

// btnConectar.addEventListener('click', () => {
//     editUser({
//         nome: "Novo Pitbull",
//         id: "01",
        
//     })
// })
// btnCancelar.addEventListener('click', () => {
//     editUser({
//         nome: "Novo Marcelo",
//         id: "02",
//         live: false,
//         mic: false,
//         aud: false
//     })
// })
