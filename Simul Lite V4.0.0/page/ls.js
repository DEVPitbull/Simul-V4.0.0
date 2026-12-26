// log personalizado
let toggleLog = true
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

// ===============||SCRIPT||===============

// Verifica se o ls está disponivel pra uso
function verificaLS() {
    try {
        const teste = "__teste_localStorage__";
        localStorage.setItem(teste, "ok");
        localStorage.removeItem(teste);
        // log({ tipo: "LS", desc: "DISPONIBILIDADE DO SISTEMA", text: "O local Storage está disponivel para uso nesse navegador.", cor: "verde" });
        return { success: true, erro: null, msg: null, conteudo: null };
    } catch (erro) {
        log({ tipo: "LS", desc: "DISPONIBILIDADE DO SISTEMA", text: "O local Storage está indisponível para uso nesse navegador.", cor: "vermelho" });
        return { success: false, erro: "Local_Storage_OFF", msg: "Não é possível guardar dados no armazenamento interno nesse navegador, (Local Storage).", conteudo: null };
    }
}

// verifica existencia da chave
function VerificarKey(chave) {
    const nome = localStorage.getItem(chave);

    // se a chave existir
    if (nome !== null) {
        // log({ tipo: "LS", desc: "Verficação de chave", text:`A chave: ${chave}, está registrada.`, cor: "amarelo" });
        return true;
    }
    return false;
}

// Registra uma nova chaveJá existe um registro com essa chave
function RegistrarKey(chave, valor) {

    const resLS = verificaLS();
    if (resLS.erro) {
        return resLS
    }

    const resVerificar = VerificarKey(chave);
    if (resVerificar) {
        log({ tipo: "LS", desc: "REGISTRO", text: `A chave: ${chave} não foi registrada pois já exite.`, cor: "vermelho" });
        return { success: false, erro: "Key_Existente", msg: `A chave: ${chave}, não foi registrada pois já exite.`, conteudo: null };
    }

    try {
        localStorage.setItem(chave, valor);
        log({ tipo: "LS", desc: "REGISTRO", text: `A chave: ${chave} foi registrada com o valor: ${valor}`, cor: "verde" });
        return { success: true, erro: null, msg: null, conteudo: null };
    } catch (error) {
        log({ tipo: "LS", desc: "REGISTRO", text: `Ocorreu um erro desconhecido ao tentar salvar a chave ${chave}`, cor: "vermelho" });
        return { success: false, erro: "Erro_Desconhecido", msg: `Ocorreu um erro inexperado ao tentar salvar a chave ${chave}`, conteudo: null }
    }

}
function buscar(key) {
    const resLS = verificaLS();
    if (resLS.erro) {
        return resLS
    }

    const resVerificar = VerificarKey(key);
    if (!resVerificar) {
        log({ tipo: "LS", desc: "BUSCAR", text: `A chave: ${key} não exite. Não foi possível buscar o dado no ls referente a chave solicitada.`, cor: "vermelho" });
        return { success: false, erro: "Key_Inexistente", msg: `A chave: ${key} não exite. O dado buscado na memoria não está registrado`, conteudo: null };
    }

    const res = localStorage.getItem(key);
    return { success: true, erro: null, msg: null, conteudo: res }
}

function editar(key, newValor) {
    const resLS = verificaLS();
    if (resLS.erro) {
        return resLS
    }

    const resVerificar = VerificarKey(key);
    if (!resVerificar) {
        log({ tipo: "LS", desc: "EDITAR", text: `A chave: ${key} não exite. Não foi possível buscar o dado no ls para editar, referente a chave solicitada.`, cor: "vermelho" });
        return { success: false, erro: "Key_Inexistente", msg: `A chave: ${key} não exite. O dado buscado na memoria para ser editado não está registrado`, conteudo: null };
    }

    try {
        localStorage.setItem(key, newValor);
        log({ tipo: "LS", desc: "EDITAR", text: `A chave: ${key} foi editada com o novo valor: ${newValor}`, cor: "verde" });
        return { success: true, erro: null, msg: null, conteudo: newValor };
    } catch (error) {
        log({ tipo: "LS", desc: "EDITAR", text: `Ocorreu um erro desconhecido ao tentar salvar novo valor da chave: ${key}`, cor: "vermelho" });
        return { success: false, erro: "Erro_Desconhecido", msg: `Ocorreu um erro inexperado ao tentar salvar o novo valor da chave: ${key}. ${error}`, conteudo: null }
    }

}

function deletar(key) {
    const resLS = verificaLS();
    if (resLS.erro) {
        return resLS
    }

    const resVerificar = VerificarKey(key);
    if (!resVerificar) {
        log({ tipo: "LS", desc: "DELETAR", text: `Não foi possível deletar a chave: ${key} e seus dados, pois ela não existe`, cor: "vermelho" });
        return { success: false, erro: "Key_Inexistente", msg: `Não foi possivel excluir, pois esse dado não existe no banco de dados.`, conteudo: null };
    }
    try {
        localStorage.removeItem(key);
        log({ tipo: "LS", desc: "DELETAR", text: `A chave: ${key} e seus dados foram deletados do local storage.`, cor: "verde" });
        return { success: true, erro: null, msg: null, conteudo: null }
    } catch (error) {
        log({ tipo: "LS", desc: "DELETAR", text: `Não foi possível deletar a chave: ${key} e seus dados do local storage.`, cor: "vermelho" });
        return { success: false, erro: "Erro_Desconhecido", msg: "Não foi possivel deletar o dado solicitado do banco de dados. Erro desconhecido.", conteudo: null }
    }

}

function deletarItem(key, item) {
    const resLS = buscar(key);

    if (!resLS.success) {
        return resLS;
    }

    try {
        const obj = JSON.parse(resLS.conteudo);

        // Verifica se existe um array no objeto
        if (!Array.isArray(obj.ids)) {
            return {
                success: false,
                erro: "Array_Inexistente",
                msg: "Não foi encontrado um array para remover o item.",
                conteudo: null
            };
        }

        // Verifica se o item existe
        if (!obj.ids.includes(item)) {
            return {
                success: false,
                erro: "Item_Inexistente",
                msg: "O item não existe no array.",
                conteudo: null
            };
        }

        // Remove o item
        obj.ids = obj.ids.filter(id => id !== item);

        // Atualiza o LocalStorage
        return editar(key, JSON.stringify(obj));

    } catch (error) {
        return {
            success: false,
            erro: "JSON_Invalido",
            msg: "Não foi possível interpretar o conteúdo armazenado.",
            conteudo: null
        };
    }
}



export const ls = {
    RegistrarKey,
    buscar,
    editar,
    deletar,
    deletarItem,
}



