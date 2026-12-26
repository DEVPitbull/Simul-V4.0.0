import { ls } from './ls.js'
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
// =====|=====|=====|=====||VARIAVEIS||=====|=====|=====|=====
const evento = {
    SIG: new EventTarget(),
    LIGACAO: new EventTarget(),
}

let peer = null
const call = new Map();
let statusP2P = {
    sig: {
        conectando: false,
        conectado: false,
        reconectando: false,
        conexaoCaiu: false,
        desligando: false,
        desligado: true,
    }
}

const erro_msg = {
    sig: {
        'invalid-id': 'Nome invalido. Apenas letras e espaços são aceitos.',
        'unavailable-id': 'Seu nome está em uso ou indisponível.',
        'network': 'Falha de rede ao conectar ao servidor de sinalização.',
        'server-error': 'O servidor de sinalização retornou um erro.',
        'socket-error': 'Ocorreu um erro no socket de sinalização.',
        'socket-closed': 'A conexão com o socket de sinalização foi fechada.',
        'invalid-key': 'A chave de acesso ao servidor de sinalização é inválida.',
        'ssl-unavailable': 'Não foi possível estabelecer uma conexão segura com o servidor.',
        'disconnected': 'Conexão com o SIG foi interrompida.'
    },
};
// =====|=====|=====|=====||SCRIPT||=====|=====|=====|=====


// _______________SIG_______________

function validarNome(nome) {
    const res = typeof nome === 'string' && nome.trim().length > 0 && /^[a-zA-Z ]+$/.test(nome);
    if (res) {
        // log({ tipo: `BCS`, desc: `VALIDAÇÃO USERNAME`, text: `O nome "${nome}" está válido.`, cor: `verde` });
        return { status: true, msg: null }
    } else {
        log({ tipo: `BCS`, desc: `VALIDAÇÃO USERNAME`, text: `O nome "${nome}" está inválido.`, cor: `vermelho` });
        return { status: false, msg: "Use apenas letras sem acento e espaços." }
    }
}



function gerarUserID(tamanho = 5) {
    let resultado = '';

    while (resultado.length < tamanho) {
        const bytes = new Uint8Array(tamanho);
        crypto.getRandomValues(bytes);          // números aleatórios seguros (0 a 255)

        for (const b of bytes) {
            if (b < 250) {                      // descarta 250 a 255 para todos os dígitos terem a mesma chance
                resultado += b % 10;            // pega o último dígito (0 a 9)
                if (resultado.length === tamanho) break;
            }
        }
    }

    return resultado;
}

function gerarPeerID(usuario) {
    const user = validarNome(usuario);
    if (!user.status) {
        return { success: false, erro: "Usuario_Invalido", msg: user.msg, conteudo: null }
    }

    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const limite = 256 - (256 % chars.length);   // evita viés (explicação abaixo)
    let resultado = '';

    while (resultado.length < 20) {
        const bytes = new Uint8Array(20);
        crypto.getRandomValues(bytes);            // números aleatórios seguros

        for (const b of bytes) {
            if (b < limite) {
                resultado += chars[b % chars.length];
                if (resultado.length === 20) break;
            }
        }
    }

    const userID = gerarUserID(5);

    const nome = usuario.trim().replace(/\s+/g, '_');
    const id = nome + "-" + userID + "-" + resultado;
    return id
}



function receberMensagem(conexao, msg) {
    if (msg.tipo === "STREAM_OFF") {
        evento.LIGACAO.dispatchEvent(
            new CustomEvent('LIGACAO', {
                detail: {
                    tipoEvento: "STREAM_OFF",
                    success: true,
                    erro: null,
                    msg: "O usuário encerrou a transmissão.",
                    conteudo: {
                        peerID: conexao.peer,
                        userID: msg.id.split("-")[1]
                    }
                }
            })
        );
    }
}

// INICIA PEER
function initP2P(obj = {}) {

    if (typeof obj.novo !== 'boolean' || typeof obj.id !== 'string') {
        log({ tipo: `BCS`, desc: `Função initP2P`, text: `Use initP2P({ novo: true/false, id: "..." })`, cor: `vermelho` });
        return
    }

    if (statusP2P.sig.conectado || statusP2P.sig.conectando || statusP2P.sig.reconectando || peer) {

        return { success: false, erro: "Peer_Existente", msg: "Já está conectado ao SIG", conteudo: null }
    }

    // gerar peerID esta desativado pois o peerid é gerado e salvo no app.js, ja mando o peer pra ca e inicia
    // let id = null
    // if (obj.novo) {
    //     id = gerarPeerID(obj.id);
    //     if (id.success === false) {
    //         return id
    //     }
    // } else {
    //     id = obj.id
    // }

    const ID = ls.buscar("PeerID");
    console.log("id salvo é: ", ID.conteudo)

    if (ID.success === false) {
        return { success: false, erro: "ID_NULL", msg: "Você não tem um userID salvo para se conectar", conteudo: null }
    }

    try {
        statusP2P.sig.conectando = true;
        peer = new Peer(ID.conteudo, {
            config: {
                iceServers: [
                    { urls: 'stun:stun.l.google.com:19302' },
                    {
                        urls: 'turn:163.176.83.192:3478',
                        username: 'simul',
                        credential: 'UkiPFRAh9yB0YBWxhZJBKEdz'
                    }
                ]
            }
        });
    } catch (error) {
        statusP2P.sig.conectando = false;
        return { success: false, erro: error, msg: "Ocorreu um erro inesperado ao tentar conectar ao SIG", conteudo: null }
    }

    peer.on('open', (id) => {
        log({ tipo: `BCS`, desc: `SIG`, text: `Conectado com id: ${id}`, cor: `verde` });
        statusP2P.sig.conectado = true;
        statusP2P.sig.conectando = false;
        statusP2P.sig.conexaoCaiu = false;
        statusP2P.sig.desligando = false;
        statusP2P.sig.desligado = false;
        evento.SIG.dispatchEvent(
            new CustomEvent('SIG', {
                detail: {
                    tipoEvento: "SIG_CONECTADO",
                    success: true,
                    erro: null,
                    msg: 'Conectado ao SIG',
                    conteudo: id
                }
            })
        );
    });

    // desconectado do sig
    peer.on('disconnected', () => {
        statusP2P.sig.conectado = false;
        statusP2P.sig.conectando = false;
        statusP2P.sig.conexaoCaiu = false;
        statusP2P.sig.desligando = false;
        statusP2P.sig.desligado = true;
        evento.SIG.dispatchEvent(
            new CustomEvent('SIG', {
                detail: {
                    tipoEvento: 'SIG_DESCONECTADO',
                    success: false,
                    erro: null,
                    msg: erro_msg.sig["disconnected"] ?? "Erro indefinido na conexão perdida com SIG",
                    conteudo: null
                }
            })
        );

        // reconectar SIG (sem reconexão por enquanto)
        // if (!peer.destroyed && statusP2P.sig.conexaoCaiu) {
        //     statusP2P.sig.reconectando = true;
        //     peer.reconnect();
        //     // emite evento avisando que esta reconectando
        //     evento.SIG.dispatchEvent(
        //         new CustomEvent('SIG', {
        //             detail: {
        //                 tipoEvento: 'SIG_RECONEXAO',
        //                 success: false,
        //                 erro: null,
        //                 msg: 'Tentando reconectar ao SIG',
        //                 conteudo: null
        //             }
        //         })
        //     );
        // }


    });

    // peer destruido
    peer.on('close', () => {
        log({ tipo: `BCS`, desc: `SIG`, text: `O peer id ${id} foi destruído`, cor: `amarelo` });
        peer = null;
        call.clear();
        chamadas.clear();

        evento.SIG.dispatchEvent(
            new CustomEvent('SIG', {
                detail: {
                    tipoEvento: "SIG_CLOSE",
                    success: false,
                    erro: null,
                    msg: null,
                    conteudo: null
                }
            })
        );

    });

    peer.on('error', (erro) => {
        log({ tipo: `BCS`, desc: `SIG`, text: `SIG ${erro}`, cor: `vermelho` });

        // verifica se o erro é sobre sig
        if (erro_msg.sig[erro.type]) {
            console.log("entrou no evento de erro")
            statusP2P.sig.conectado = false;
            statusP2P.sig.conectando = false;
            evento.SIG.dispatchEvent(
                new CustomEvent('SIG', {
                    detail: {
                        tipoEvento: "SIG_ERRO",
                        success: false,
                        erro: erro.type,
                        msg: erro_msg.sig[erro.type],
                        conteudo: null
                    }
                })
            );
        }
    });


    // quando recber ligação
    peer.on('connection', (conexao) => {
        log({ tipo: `BCS`, desc: `LIGAÇÃO`, text: `Alguém está conectando: ${conexao.peer}`, cor: `amarelo` });

        // Esse evento roda ao receber conexão
        conexao.on('open', () => {
            log({ tipo: `BCS`, desc: `LIGAÇÃO`, text: `Conectado com: ${conexao.peer}`, cor: `verde` });
            call.set(conexao.peer, conexao);

            const nome = conexao.peer.split("-")[0].replaceAll("_", " ");
            const numero = conexao.peer.split("-")[1];

            evento.LIGACAO.dispatchEvent(
                new CustomEvent('LIGACAO', {
                    detail: {
                        tipoEvento: "ALGUEM_CONECTOU_CMG",
                        success: true,
                        erro: null,
                        msg: "Conexao efetuada com sucesso",
                        conteudo: { nome: nome, userID: numero, peerID: conexao.peer }
                    }
                })
            );
        });



        // Esse evento roda ao recebe msg
        conexao.on('data', (msg) => {
            // console.log(`${conexao.peer} disse:`, msg);
            // if(msg.tipo === "addID"){
            //     const conexao = peer.connect(obj.id);
            // }
            receberMensagem(conexao, msg);
        });

        // Esse evento roda quando conexão com o usuario fecha 
        conexao.on('close', () => {
            call.delete(conexao.peer);

            log({
                tipo: `BCS`,
                desc: `LIGAÇÃO`,
                text: `Usuario ${conexao.peer} se desconectou.`,
                cor: `amarelo`
            });

            evento.LIGACAO.dispatchEvent(
                new CustomEvent('LIGACAO', {
                    detail: {
                        tipoEvento: "USUARIO_DESCONECTOU",
                        success: true,
                        erro: null,
                        msg: "O usuário encerrou a conexão.",
                        conteudo: {
                            peerID: conexao.peer
                        }
                    }
                })
            );
        });

        // Esse evento roda quando da erro na conexão
        conexao.on('error', (erro) => {
            console.error();
            log({ tipo: `BCS`, desc: `LIGAÇÃO`, text: `Erro na conexão com o usuario: ${conexao.peer}, ${erro}`, cor: `vermelho` });
        });
    });

    peer.on('call', (chamada) => {

        chamada.answer();

        chamada.on('stream', (stream) => {
            const Username = chamada.peer.split("-")[0].replaceAll("_", " ");

            const userID = chamada.peer.split("-")[1];
            evento.LIGACAO.dispatchEvent(
                new CustomEvent('LIGACAO', {
                    detail: {
                        tipoEvento: "STREAM_ON",
                        success: true,
                        erro: null,
                        msg: "O usuário iniciou uma stream.",
                        conteudo: {
                            "userID": userID,
                            "nome": Username,
                            "stream": stream
                        }
                    }
                })
            );
        });

    });

}


// DECONECTAR SIG E FECHAR CONEXÕES
function desconectarP2P() {
    if (!peer) {
        console.error("Não foi possível desconectar do SIG, peer não iniciado");
        return { success: false, erro: "PEER_INEXISTENTE", msg: "Não foi possível desconectar do SIG, peer não iniciado", conteudo: null }
    }

    statusP2P.sig.conectando = false;
    statusP2P.sig.conectado = false;
    statusP2P.sig.conexaoCaiu = false;
    statusP2P.sig.reconectando = false;
    statusP2P.sig.desligado = true;
    { id: "00001" }
    peer.destroy();

    peer = null;

    evento.SIG.dispatchEvent(
        new CustomEvent('SIG', {
            detail: {
                tipoEvento: "SIG_DESLIGADO_ByUser",
                success: true,
                erro: null,
                msg: "Desconectado do SIG.",
                conteudo: null
            }
        })
    );
}

// _______________CONECTAR USUARIOS_______________

function initCall(obj = {}) {
    if (!peer) {
        log({ tipo: `BCS`, desc: `INICIAR LIGAÇÃO`, text: `Conecte ao SIG antes de ligar para alguém.`, cor: `vermelho` });
        return { success: false, erro: "SIG_OFF", msg: "Conecte ao SIG antes de ligar para alguém.", conteudo: null }
    }
    if (typeof obj.id !== "string" || !obj.id.trim()) {
        log({ tipo: `BCS`, desc: `LIGAÇÃO`, text: `Digite um id valido para conecta-lo.`, cor: `vermelho` });
        return { success: false, erro: "ID_OFF", msg: "Digite um id valido para conecta-lo.", conteudo: null }
    }
    if (call.get(obj.id)?.open) {
        log({ tipo: `BCS`, desc: `LIGAÇÃO`, text: `Você já está conectado com essa pessoa.`, cor: `vermelho` });
        return { success: false, erro: "Ja_Conectado", msg: "Você já está conectado com essa pessoa.", conteudo: null };
    }

    // abre conexão de texto
    const conexao = peer.connect(obj.id);


    conexao.on('open', () => {
        log({ tipo: `BCS`, desc: `LIGAÇÃO`, text: `Conectado com: ${conexao.peer}`, cor: `verde` });

        call.set(obj.id, conexao);

        const nome = conexao.peer.split("-")[0].replaceAll("_", " ");
        const numero = conexao.peer.split("-")[1];

        evento.LIGACAO.dispatchEvent(
            new CustomEvent('LIGACAO', {
                detail: {
                    tipoEvento: "SE_CONECTOU",
                    success: true,
                    erro: null,
                    msg: "Conecxao efetuada com sucesso",
                    conteudo: { nome: nome, userID: numero, peerID: conexao.peer }
                }
            })
        );

        conexao.send({
            tipo: "addID",
            id: obj.id
        });
    });

    conexao.on('close', () => {
        call.delete(conexao.peer);

        log({
            tipo: `BCS`,
            desc: `LIGAÇÃO`,
            text: `Usuario ${conexao.peer} se desconectou.`,
            cor: `amarelo`
        });

        evento.LIGACAO.dispatchEvent(
            new CustomEvent('LIGACAO', {
                detail: {
                    tipoEvento: "USUARIO_DESCONECTOU",
                    success: true,
                    erro: null,
                    msg: "O usuário encerrou a conexão.",
                    conteudo: {
                        peerID: conexao.peer
                    }
                }
            })
        );
    });

    conexao.on('data', (msg) => {
        conexao.on('data', (msg) => {
            receberMensagem(conexao, msg);
        });
    });

    conexao.on('error', (erro) => {
        log({ tipo: `BCS`, desc: `LIGAÇÃO`, text: `Erro na conexão com o usuario: ${conexao.peer}, ${erro}`, cor: `vermelho` });
    });


}

const chamadas = new Map();

async function compartilharTela(stream) {
    const ids = [...call.keys()];

    ids.forEach((id) => {
        // abre conexão de midia
        const chamada = peer.call(id, stream);
    });


}

function pararCompartilhar() {
    call.forEach((conexao) => {
        if (conexao.open) {
            conexao.send({
                tipo: "STREAM_OFF",
                id: peer.id
            });
        }
    });
}




export const p2p = {
    evento,
    gerarPeerID,
    initP2P,
    desconectarP2P,
    initCall,
    compartilharTela,
    pararCompartilhar
}



// function conectUser(arr=[]){
//     for (const id of arr){
//         try {
//             const conexao = peer.connect(id);
//         } catch (error) {
//             log({ tipo: `BCS`, desc: `CONEXÃO COM USUARIO`, text: `Ocorreu um erro inesperado. ${error}`, cor: `vermelho` });
//         }
//     }

// }

// conectUser([
//     {id:"00001"},
//     {id:"00002"}
// ])
