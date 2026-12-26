import { dom } from './dom.js'
import { tmu } from './dom_tmuDev.js'
import { ls } from './ls.js'
import { p2p } from './peer.js'
import { player } from '../assets/components/player/instance.js';

player.init({ log: true, fullscreen: "d" });
player.config.show({ mute: true, capture: true, telaCheia: true, tmu: true });
player.info({
    nome: "TELA", qualidade: "INFO"
})

//===============||-LOG-||===============

// log personalizado
let toggleLog = true;
function log(obj = {}) {
    if (!toggleLog) { return }

    // verifica se todas as chaves necessarias existem
    const chaves = ["tipo", "desc", "text", "cor"];

    const faltando = chaves.filter(chave => !Object.hasOwn(obj, chave));

    if (faltando.length > 0) {
        console.error(`Faltam estas chaves no objeto da função Log:`, faltando);
        return;
    }
    const hora = new Date().toLocaleTimeString("pt-BR");

    if (obj.cor === "verde") {
        console.log(
            `%c ${obj.tipo} %c ` + obj.desc + " %c " + `(${hora}) ` + obj.text,
            "background: #195e1d; color: white; font-weight: bold; padding: 2px 5px;",
            `background: #388e3c; color: white; font-weight: bold; padding: 2px 5px;`,
            "background: #00000042; color: #ffffff; padding: 2px 5px;"
        );
    }
    if (obj.cor === "amarelo") {
        console.log(
            `%c ${obj.tipo} %c ` + obj.desc + " %c " + `(${hora}) ` + obj.text,
            "background: #ffff00; color: black; font-weight: bold; padding: 2px 5px;",
            `background: #ffff00b2; color: black; font-weight: bold; padding: 2px 5px;`,
            "background: #00000042; color: #ffffff; padding: 2px 5px;"
        );
    }
    if (obj.cor === "vermelho") {
        console.log(
            `%c ${obj.tipo} %c ` + obj.desc + " %c " + `(${hora}) ` + obj.text,
            "background: #ff0000; color: white; font-weight: bold; padding: 2px 5px;",
            `background: #ff00009a; color: white; font-weight: bold; padding: 2px 5px;`,
            "background: #00000042; color: #ffffff; padding: 2px 5px;"
        );
    }


}




//===============||-DEV control-||===============

// controla status online e offline
tmu.select.selectStatusOnline.addEventListener('change' && 'click', () => {

    if (selectStatusOnline.value === 'online') {

        const nome = tmu.getData(["nome"]);

        tmu.alertDev({ loading: true, alert: { text: "", } });

        const res = p2p.initP2P({ novo: true, id: nome.conteudo.nome })
        if (res && !res.success) {
            tmu.alertDev({ loading: false, alert: { text: res.msg, color: "vermelho" } });
        }
        if (res && res.erro === "Peer_Existente") {
            tmu.alertDev({ loading: false, alert: { text: "", color: "vermelho" } });
        }
    }

    if (selectStatusOnline.value === 'offline') {
        tmu.alertDev({ loading: true, alert: { text: "", } });
        const res = p2p.desconectarP2P();
        if (res && !res.success) {
            tmu.alertDev({ loading: false, alert: { text: "", color: "" } });
        }

    }
});


// add UserID/modifica 
let temporizador;

tmu.btn.nomeUsuario.addEventListener("input", () => {
    tmu.alertDev({ loading: false, alert: { text: "", color: "vermelho" } });
    tmu.btn.nomeUsuario.style.background = ''

    // desativa btn iniciar chamada
    tmu.btn.btnConectar.disabled = true;

    const nome = tmu.getData(["nome"]).conteudo.nome;

    clearTimeout(temporizador);

    temporizador = setTimeout(() => {

        const resNome = p2p.gerarPeerID(nome);

        if (resNome.success === false) {
            tmu.btn.nomeUsuario.style.background = '#ff0000'
            tmu.alertDev({ loading: false, alert: { text: resNome.msg, color: "vermelho" } });
            tmu.btn.btnConectar.disabled = false;
        } else {
            ls.RegistrarKey("PeerID", resNome);
            ls.editar("PeerID", resNome);
            tmu.btn.btnConectar.disabled = false;
        }

    }, 1000);


});
// btn copiar PeerID
tmu.btn.btnCopiarNome.addEventListener("click", async () => {
    try {
        const resLS = ls.buscar("PeerID");
        if (resLS.success === false) {
            dom.alertaDom(resLS.msg, "vermelho")
            return
        }
        await navigator.clipboard.writeText(resLS.conteudo);
        dom.alertaDom("ID copiado para area de transferencia", "verde")
    } catch (erro) {
        dom.alertaDom(erro, "vermelho")
    }
});

// FUNÇÃO INSERIR O NOME NO CAMPO USER ID
function inserirUserID() {



    const resLS = ls.buscar("PeerID");
    if (resLS.success === false) {
        // dom.alertaDom(resLS.msg, "vermelho");
        return
    }
    const user = resLS.conteudo.split("-")[0];
    const nome = user.replaceAll("_", " ");
    tmu.editData({ nome: nome });
}
inserirUserID()


// ADD ID NA LISTA DE IDs SALVAS
function addListID(userID) {

    if (!userID) return;

    const resLS = ls.buscar("ListID");

    if (resLS.success) {

        const obj = JSON.parse(resLS.conteudo);

        // Verifica se o ID já existe
        if (obj.ids.includes(userID)) {
            console.log("ID já registrado!");
            return;
        }

        obj.ids.push(userID);

        return ls.editar("ListID", JSON.stringify(obj));

    } else {

        const obj = {
            ids: [userID]
        };

        return ls.RegistrarKey("ListID", JSON.stringify(obj));
    }
}

function addIDsSelect() {

    const resLS = ls.buscar("ListID");

    if (resLS.erro) {
        return
    }
    const obj = JSON.parse(resLS.conteudo);

    // zera o select mas recria a opção padrão
    tmu.select.selectID.innerHTML = "";
    const option = document.createElement("option");

    option.value = 0;
    option.textContent = "Novo ID";

    tmu.select.selectID.appendChild(option);

    // alimenta o select com IDs
    obj.ids.forEach(nome => {
        const option = document.createElement("option");

        option.value = nome;
        option.textContent = nome;

        tmu.select.selectID.appendChild(option);
    });
}
addIDsSelect()

// exluir id da lista de IDs
function deleteIDlist() {
    const dados = tmu.getData(["addID"]);

    const ID = dados.conteudo.addID
    if (ID === "" || ID === null) {
        console.log("nada a deletar")
        return
    }

    const resLS = ls.buscar("ListID");

    if (resLS.erro) {
        dom.alertaDom(resLS.msg, "vermelho")
    }
    const obj = JSON.parse(resLS.conteudo);

    obj.ids.forEach(id => {

        if (id === ID) {
            const res = ls.deletarItem("ListID", id);

            if (res.success) {
                console.log("ID removido com sucesso!");
                // atualiza lista de id
                addIDsSelect()
                tmu.editData({ id: "" });
            } else {
                console.error("Erro:", res.msg);
            }
        }
    });




}
tmu.btn.btnDeleteUser.addEventListener('click', deleteIDlist);



// conecta com alguem
function initChamada() {
    tmu.alertDev({ loading: false, alert: { text: "", color: "vermelho" } });
    const dados = tmu.getData(["nome", "addID"]);

    const nome = dados.conteudo.nome;
    const addID = dados.conteudo.addID;

    const resCall = p2p.initCall({ novo: false, nome: nome, id: addID });
    if (resCall && !resCall.success) {
        tmu.alertDev({ loading: false, alert: { text: resCall.msg, color: "vermelho" } });
        addListID(addID);
    }


}

tmu.btn.btnConectar.addEventListener('click', initChamada);




// tmu.addUser({ nome: "Marcelo", id: "03", live: true, mic: false, aud: false });





p2p.evento.SIG.addEventListener('SIG', (evento) => {
    const dados = evento.detail;

    if (dados.tipoEvento === 'SIG_CONECTADO') {
        tmu.info({ status: true });
        tmu.alertDev({ loading: false, alert: { text: "", color: "verde", time: true } });
    }

    if (dados.tipoEvento === 'SIG_DESCONECTADO') {
        tmu.info({ status: false });
        tmu.alertDev({ loading: false, alert: { text: "", } });
    }

    if (dados.tipoEvento === 'SIG_DESLIGADO_ByUser') {
        // tmu.alertDev({ loading: false, alert: { text: dados.msg, color: "vermelho", } });
    }

    if (dados.tipoEvento === 'SIG_ERRO') {
        tmu.alertDev({ loading: false, alert: { text: dados.msg, color: "vermelho", } });
    }
});








p2p.evento.LIGACAO.addEventListener('LIGACAO', async (evento) => {
    const dados = evento.detail;

    if (dados.tipoEvento === "SE_CONECTOU") {

        tmu.addUser({ nome: dados.conteudo.nome, id: dados.conteudo.userID, live: false, mic: false, aud: false });
        addListID(dados.conteudo.peerID);
        // atualiza lista de id
        addIDsSelect()
    }
    if (dados.tipoEvento === "ALGUEM_CONECTOU_CMG") {
        console.log("Alguém se conectou a mim!", dados.conteudo);
        tmu.addUser({ nome: dados.conteudo.nome, id: dados.conteudo.userID, live: false, mic: false, aud: false });
        addListID(dados.conteudo.peerID);
        // atualiza lista de id
        addIDsSelect()
    }
    if (dados.tipoEvento === "STREAM_ON") {

        tmu.editUser({
            id: dados.conteudo.userID,
            live: true
        });

        await player.video.gerenciadorStream({
            tipo: "add",
            conteudo: {
                id: dados.conteudo.userID,
                nome: dados.conteudo.nome,
                stream: dados.conteudo.stream
            }
        });

        await player.video.gerenciadorStream({
            tipo: "use",
            conteudo: { id: dados.conteudo.userID }
        });
    }

    if (dados.tipoEvento === "STREAM_OFF") {
        player.video.gerenciadorStream({
            tipo: "del",
            conteudo: {
                id: dados.conteudo.userID
            }
        });
        tmu.editUser({
            id: dados.conteudo.userID,
            live: false
        });
    }


});









document.addEventListener('player:capture', (event) => {
    const stream = event.detail.cap;
    p2p.compartilharTela(stream);
});

document.addEventListener('player:capture-stopped', (event) => {


    p2p.pararCompartilhar();
});








// const ligacao = dom.criarBoxLigacao("Princesa");

// // Exemplo: detectar clique nos ícones
// ligacao.atender.addEventListener('click', () => {
//     console.log('Aceitar ligação');
// });

// ligacao.recusar.addEventListener('click', () => {
//     console.log('Recusar ligação');
// });

