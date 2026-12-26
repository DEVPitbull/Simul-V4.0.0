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
    SIG: new EventTarget(),   // eventos do servidor de sinalização (conectou, caiu, erro...)
    CON: new EventTarget(),   // eventos das conexões com outras pessoas (dados, ligações, streams)
}

let peer = null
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

// Conexões com outras pessoas
const conexoes = new Map();            // idDoOutro -> conexão de dados
const ligacoes = new Map();            // "idDoOutro|tipo" -> ligação ativa (ou que eu iniciei e ainda não foi atendida)
const ligacoesPendentes = new Map();   // "idDoOutro|tipo" -> ligação recebida, esperando eu atender ou recusar

// Tipos de stream aceitos. Cada tipo é uma ligação separada, então dá para
// ter voz e tela com a mesma pessoa ao mesmo tempo.
const TIPOS_STREAM = ['voz', 'camera', 'tela'];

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

// console.log(gerarPeerID("Marcelo Alves s s s s  o   k"));




// INICIA PEER
function initP2P(obj = {}) {

    if (typeof obj.novo !== 'boolean' || typeof obj.id !== 'string') {
        log({ tipo: `BCS`, desc: `Função initP2P`, text: `Use initP2P({ novo: true/false, id: "..." })`, cor: `vermelho` });
        return
    }

    if (statusP2P.sig.conectado || statusP2P.sig.conectando || statusP2P.sig.reconectando || peer) {

        return { success: false, erro: "Peer_Existente", msg: "Já está conectado ao SIG", conteudo: null }
    }


    let id = null
    if (obj.novo) {
        id = gerarPeerID(obj.id);
        if (id.success === false) {
            return id
        }
    } else {
        id = obj.id
    }




    try {
        statusP2P.sig.conectando = true;
        peer = new Peer(id, {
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
        limparConexoes();   // NOVO: esquece as conexões e ligações desse peer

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

    // NOVO: alguém abriu uma conexão de dados comigo.
    // Atenção: quem souber o seu ID consegue abrir essa conexão e mandar dados.
    // Sempre valide o que chegar em DADOS_RECEBIDOS antes de usar.
    peer.on('connection', (conn) => registrarConexao(conn));

    // NOVO: alguém está me ligando (voz, câmera ou tela)
    peer.on('call', (call) => receberLigacao(call));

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

    peer.destroy();   // fecha também todas as conexões de dados e ligações
    limparConexoes(); // NOVO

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
//
// Como usar (depois de receber o evento SIG_CONECTADO):
//
//   conectarCom(id)               abre uma conexão de dados com alguém
//   enviarDados(id, dados)        manda texto, número, objeto ou array para alguém
//   enviarParaTodos(dados)        manda para todos os conectados
//   ligar(id, stream, tipo)       envia uma stream (microfone, câmera ou tela)
//   atender(id, tipo, minhaStream)  atende uma ligação recebida
//   recusar(id, tipo)             recusa uma ligação recebida
//   encerrarLigacao(id, tipo)     encerra (ou cancela) uma ligação
//   desconectarDe(id)             fecha tudo com essa pessoa
//
// Eventos (escute em p2p.evento.CON, com o nome 'CON'; os dados ficam em e.detail):
//
//   CON_ABERTA           conteudo: id            conexão de dados aberta
//   CON_FECHADA          conteudo: id            conexão de dados fechada
//   CON_ERRO             conteudo: id            erro na conexão de dados
//   DADOS_RECEBIDOS      conteudo: { de, dados } chegou um dado
//   LIGACAO_RECEBIDA     conteudo: { de, tipo }  alguém está ligando (use atender ou recusar)
//   LIGACAO_CANCELADA    conteudo: { de, tipo }  quem ligou desistiu antes de você atender
//   LIGACAO_ENCERRADA    conteudo: { de, tipo }  uma ligação ativa terminou
//   LIGACAO_FALHOU       conteudo: { de, tipo }  a ligação que você iniciou não foi atendida
//   LIGACAO_ERRO         conteudo: { de, tipo }  erro durante a ligação
//   STREAM_RECEBIDA      conteudo: { de, tipo, stream }  a stream do outro chegou
//
// Todos os eventos vêm no formato { tipoEvento, success, erro, msg, conteudo }.

// Respostas no mesmo formato do resto do arquivo
const ok = (conteudo = null, msg = null) => ({ success: true, erro: null, msg, conteudo });
const falha = (erro, msg) => ({ success: false, erro, msg, conteudo: null });

// Dispara um evento em evento.CON
function emitirCON(tipoEvento, { success = true, erro = null, msg = null, conteudo = null } = {}) {
    evento.CON.dispatchEvent(
        new CustomEvent('CON', { detail: { tipoEvento, success, erro, msg, conteudo } })
    );
}

// Esquece todas as conexões (usado quando o peer é destruído)
function limparConexoes() {
    conexoes.clear();
    ligacoes.clear();
    ligacoesPendentes.clear();
}

// Chave usada nos Maps de ligação: uma ligação por pessoa e por tipo
const chaveLigacao = (idDoOutro, tipo) => `${idDoOutro}|${tipo}`;

// Fica ouvindo o erro 'peer-unavailable' (o ID que você chamou não existe ou está offline).
// Quando acontecer, chama "aoAcontecer" uma vez. Devolve uma função que cancela a escuta.
function escutarPeerIndisponivel(idDoOutro, aoAcontecer) {
    const meuPeer = peer;
    const tratar = (erro) => {
        if (erro.type === 'peer-unavailable' && erro.message?.includes(idDoOutro)) {
            meuPeer.off('error', tratar);
            aoAcontecer();
        }
    };
    meuPeer.on('error', tratar);
    return () => meuPeer.off('error', tratar);
}


// ---------------------------------------------------------------------
// DADOS
// ---------------------------------------------------------------------

// Quem iniciou a conexão (usado para desempatar se os dois ligarem ao mesmo tempo)
const iniciadorDaConexao = (conn) => conn.metadata?.de ?? conn.peer;

// Configura uma conexão de dados (tanto as que eu abri quanto as que recebi)
function registrarConexao(conn) {

    conn.on('open', () => {
        const existente = conexoes.get(conn.peer);

        // Já existe conexão com essa pessoa (os dois ligaram ao mesmo tempo).
        // Fica a iniciada pelo menor ID, assim os dois lados escolhem a mesma.
        if (existente && iniciadorDaConexao(conn) > iniciadorDaConexao(existente)) {
            conn.close();
            return;
        }

        conexoes.set(conn.peer, conn);
        if (existente) {
            existente.close();   // o 'close' dela é ignorado (não é mais a conexão do Map)
        } else {
            emitirCON('CON_ABERTA', { msg: 'Conexão aberta.', conteudo: conn.peer });
        }
    });

    conn.on('data', (dados) => {
        emitirCON('DADOS_RECEBIDOS', { conteudo: { de: conn.peer, dados } });
    });

    conn.on('close', () => {
        if (conexoes.get(conn.peer) !== conn) return;   // era uma duplicada descartada
        conexoes.delete(conn.peer);
        emitirCON('CON_FECHADA', { success: false, msg: 'Conexão fechada.', conteudo: conn.peer });
    });

    conn.on('error', (erro) => {
        log({ tipo: `BCS`, desc: `CON`, text: `Erro na conexão com ${conn.peer}: ${erro.type ?? erro}`, cor: `vermelho` });
        emitirCON('CON_ERRO', { success: false, erro: erro.type ?? 'Erro_Desconhecido', msg: `Erro na conexão com ${conn.peer}.`, conteudo: conn.peer });
    });
}

// Abre uma conexão de dados com alguém. Use com await:
//   const res = await conectarCom("id-do-outro");
function conectarCom(idDoOutro) {
    return new Promise((resolve) => {
        if (!peer || !statusP2P.sig.conectado) {
            return resolve(falha('Sem_SIG', 'Conecte-se ao SIG antes de conectar com alguém.'));
        }
        if (typeof idDoOutro !== 'string' || idDoOutro.trim() === '') {
            return resolve(falha('ID_Invalido', 'Informe o ID da pessoa.'));
        }
        if (idDoOutro === peer.id) {
            return resolve(falha('ID_Proprio', 'Você não pode conectar com você mesmo.'));
        }
        if (conexoes.get(idDoOutro)?.open) {
            return resolve(ok(idDoOutro, 'Já está conectado com essa pessoa.'));
        }

        // "metadata.de" diz quem iniciou (usado no desempate acima)
        const conn = peer.connect(idDoOutro, { reliable: true, metadata: { de: peer.id } });
        registrarConexao(conn);

        // Termina a espera uma única vez, limpando o que ficou pendurado
        let terminou = false;
        const terminar = (resposta) => {
            if (terminou) return;
            terminou = true;
            clearTimeout(limite);
            parar();
            resolve(resposta);
        };

        const parar = escutarPeerIndisponivel(idDoOutro, () => {
            conn.close();
            terminar(falha('Peer_Indisponivel', 'Essa pessoa não está online ou o ID está errado.'));
        });

        const limite = setTimeout(() => {
            conn.close();
            terminar(falha('Tempo_Esgotado', 'A conexão demorou demais. Tente de novo.'));
        }, 10000);

        conn.once('open', () => terminar(ok(idDoOutro, 'Conectado.')));
        conn.once('error', () => terminar(falha('Erro_Conexao', 'Não foi possível conectar com essa pessoa.')));
    });
}

// Envia dados para uma pessoa (texto, número, objeto, array...)
function enviarDados(idDoOutro, dados) {
    const conn = conexoes.get(idDoOutro);
    if (!conn?.open) {
        return falha('Sem_Conexao', 'Não há conexão aberta com essa pessoa. Use conectarCom primeiro.');
    }
    try {
        conn.send(dados);
        return ok();
    } catch (erro) {
        return falha('Erro_Envio', 'Não foi possível enviar os dados.');
    }
}

// Envia dados para todas as pessoas conectadas
function enviarParaTodos(dados) {
    let enviados = 0;
    for (const id of conexoes.keys()) {
        if (enviarDados(id, dados).success) enviados++;
    }
    return ok({ enviados, total: conexoes.size });
}

// Lista quem está conectado por dados
function listarConexoes() {
    return ok([...conexoes.keys()]);
}


// ---------------------------------------------------------------------
// STREAM (ligações com voz, câmera ou tela)
// ---------------------------------------------------------------------

// Configura uma ligação (tanto as que eu fiz quanto as que recebi)
function monitorarLigacao(call, tipo) {
    // Alguns navegadores avisam duas vezes para a mesma stream (uma por trilha).
    // Guardamos o id da última para não avisar em duplicidade.
    let ultimaStreamId = null;

    call.on('stream', (stream) => {
        if (stream.id === ultimaStreamId) return;
        ultimaStreamId = stream.id;
        emitirCON('STREAM_RECEBIDA', { conteudo: { de: call.peer, tipo, stream } });
    });

    call.on('close', () => limparLigacao(call, tipo));

    call.on('error', (erro) => {
        log({ tipo: `BCS`, desc: `LIGACAO`, text: `Erro na ligação (${tipo}) com ${call.peer}: ${erro.type ?? erro}`, cor: `vermelho` });
        emitirCON('LIGACAO_ERRO', { success: false, erro: erro.type ?? 'Erro_Desconhecido', msg: `Erro na ligação com ${call.peer}.`, conteudo: { de: call.peer, tipo } });
    });
}

// Tira a ligação dos Maps e avisa. Pode ser chamada mais de uma vez: só age na primeira.
function limparLigacao(call, tipo) {
    const chave = chaveLigacao(call.peer, tipo);
    let tipoEvento = null;

    if (ligacoesPendentes.get(chave) === call) {
        ligacoesPendentes.delete(chave);
        tipoEvento = 'LIGACAO_CANCELADA';     // quem ligou desistiu antes de eu atender
    } else if (ligacoes.get(chave) === call) {
        ligacoes.delete(chave);
        tipoEvento = 'LIGACAO_ENCERRADA';
    }

    if (tipoEvento) {
        emitirCON(tipoEvento, { success: false, conteudo: { de: call.peer, tipo } });
    }
}

// Alguém está me ligando: guarda e avisa a tela (a tela chama atender ou recusar)
function receberLigacao(call) {
    const tipo = call.metadata?.tipo;
    const chave = chaveLigacao(call.peer, tipo);

    // tipo desconhecido ou ligação repetida: ignora
    if (!TIPOS_STREAM.includes(tipo) || ligacoes.has(chave) || ligacoesPendentes.has(chave)) {
        call.close();
        return;
    }

    ligacoesPendentes.set(chave, call);
    monitorarLigacao(call, tipo);
    emitirCON('LIGACAO_RECEBIDA', { conteudo: { de: call.peer, tipo } });
}

// Liga para alguém enviando uma stream.
//   stream: um MediaStream (getUserMedia para voz/câmera, getDisplayMedia para tela)
//   tipo:   'voz', 'camera' ou 'tela'
// O PeerJS exige uma stream para ligar. Para só assistir, peça para a outra pessoa te ligar.
function ligar(idDoOutro, stream, tipo = 'voz') {
    if (!peer || !statusP2P.sig.conectado) {
        return falha('Sem_SIG', 'Conecte-se ao SIG antes de ligar para alguém.');
    }
    if (typeof idDoOutro !== 'string' || idDoOutro.trim() === '') {
        return falha('ID_Invalido', 'Informe o ID da pessoa.');
    }
    if (idDoOutro === peer.id) {
        return falha('ID_Proprio', 'Você não pode ligar para você mesmo.');
    }
    if (!TIPOS_STREAM.includes(tipo)) {
        return falha('Tipo_Invalido', `Use um destes tipos: ${TIPOS_STREAM.join(', ')}.`);
    }
    if (!(stream instanceof MediaStream)) {
        return falha('Stream_Invalida', 'Envie um MediaStream (microfone, câmera ou tela).');
    }

    const chave = chaveLigacao(idDoOutro, tipo);
    if (ligacoes.has(chave) || ligacoesPendentes.has(chave)) {
        return falha('Ligacao_Existente', `Já existe uma ligação de ${tipo} com essa pessoa.`);
    }

    const call = peer.call(idDoOutro, stream, { metadata: { tipo } });
    if (!call) {
        return falha('Erro_Ligacao', 'Não foi possível iniciar a ligação.');
    }

    ligacoes.set(chave, call);
    monitorarLigacao(call, tipo);

    // Desiste se o ID não existir ou se ninguém atender em 30 segundos
    const desistir = (motivo, msg) => {
        parar();
        clearTimeout(limite);
        if (ligacoes.get(chave) !== call) return;   // já foi encerrada
        ligacoes.delete(chave);
        call.close();
        emitirCON('LIGACAO_FALHOU', { success: false, erro: motivo, msg, conteudo: { de: idDoOutro, tipo } });
    };

    const parar = escutarPeerIndisponivel(idDoOutro, () =>
        desistir('Peer_Indisponivel', 'Essa pessoa não está online ou o ID está errado.')
    );

    const limite = setTimeout(() => {
        if (call.open) parar();   // foi atendida: só para de escutar o erro
        else desistir('Sem_Resposta', 'A pessoa não atendeu.');
    }, 30000);

    call.on('close', () => { parar(); clearTimeout(limite); });

    return ok(null, 'Ligando...');
}

// Atende uma ligação recebida (evento LIGACAO_RECEBIDA).
// minhaStream é opcional: sem ela você só recebe, com ela você também envia.
function atender(idDoOutro, tipo = 'voz', minhaStream = null) {
    const chave = chaveLigacao(idDoOutro, tipo);
    const call = ligacoesPendentes.get(chave);
    if (!call) {
        return falha('Sem_Ligacao', 'Não há ligação para atender.');
    }

    ligacoesPendentes.delete(chave);
    ligacoes.set(chave, call);
    call.answer(minhaStream instanceof MediaStream ? minhaStream : undefined);
    return ok(null, 'Ligação atendida.');
}

// Recusa uma ligação recebida.
// Observação: quem ligou só descobre pelo tempo limite (30s), pois o PeerJS não avisa a recusa.
function recusar(idDoOutro, tipo = 'voz') {
    const chave = chaveLigacao(idDoOutro, tipo);
    const call = ligacoesPendentes.get(chave);
    if (!call) {
        return falha('Sem_Ligacao', 'Não há ligação para recusar.');
    }

    ligacoesPendentes.delete(chave);
    call.close();
    return ok(null, 'Ligação recusada.');
}

// Encerra uma ligação ativa, ou cancela uma que você iniciou e ainda não foi atendida.
function encerrarLigacao(idDoOutro, tipo = 'voz') {
    const chave = chaveLigacao(idDoOutro, tipo);
    const call = ligacoes.get(chave) ?? ligacoesPendentes.get(chave);
    if (!call) {
        return falha('Sem_Ligacao', 'Não há ligação desse tipo com essa pessoa.');
    }

    call.close();
    limparLigacao(call, tipo);   // garante o aviso mesmo se a ligação ainda não tinha aberto
    return ok(null, 'Ligação encerrada.');
}

// Lista as ligações ativas
function listarLigacoes() {
    return ok([...ligacoes.values()].map((call) => ({ id: call.peer, tipo: call.metadata?.tipo })));
}

// Fecha tudo com uma pessoa: conexão de dados e todas as ligações
function desconectarDe(idDoOutro) {
    let fechouAlgo = false;

    const conn = conexoes.get(idDoOutro);
    if (conn) {
        conn.close();   // o 'close' dela avisa CON_FECHADA
        fechouAlgo = true;
    }

    for (const tipo of TIPOS_STREAM) {
        if (encerrarLigacao(idDoOutro, tipo).success) fechouAlgo = true;
    }

    return fechouAlgo
        ? ok(null, 'Desconectado.')
        : falha('Sem_Conexao', 'Não há nenhuma conexão com essa pessoa.');
}


// =====|=====|=====|=====||EXPORTAÇÃO||=====|=====|=====|=====
export const p2p = {
    initP2P,
    desconectarP2P,
    evento,

    // dados
    conectarCom,
    enviarDados,
    enviarParaTodos,
    listarConexoes,

    // stream
    ligar,
    atender,
    recusar,
    encerrarLigacao,
    listarLigacoes,

    // tudo
    desconectarDe,
};