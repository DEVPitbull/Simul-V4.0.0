
// TELA MULTIUSO
const telaMultiuso = document.getElementById('CmultiUso');
const btnToggleTMU = document.getElementById('btnToggleTMU');
const CboxMsgChat = document.getElementById('CboxMsgChat');
const inputIDdev = document.getElementById('inputIDdev');
const StatusDev = document.getElementById('StatusDev');
const TipoConexao = document.getElementById('TipoConexao');
const uptimeDev = document.getElementById('uptimeDev');
const pingDev = document.getElementById('pingDev');
const JitterDev = document.getElementById('JitterDev');
const PacketLossDev = document.getElementById('PacketLossDev');
const BytesEnviadosDev = document.getElementById('BytesEnviadosDev');
const BytesRecebidosDev = document.getElementById('BytesRecebidosDev');
const BytesBitrateDev = document.getElementById('BytesBitrateDev');
const listaConectadosDev = document.getElementById('listaConectadosDev');
const link = document.getElementById('link');
const textStatusAlert = document.getElementById('textStatusAlert');
const inputNomeDev = document.getElementById('inputNomeDev');
const btnInitDev = document.getElementById('btnInitDev');

// CORES
const Branco = "#ffffff"
const vermelho = "#ff0000"
const Amarelo = "#ffff00"

//===============||-DOCUMENTO-||===============
function alertaDom(msg,cor) {

  const branco = "#ffffff"
  const vermelho = "#ff0000"
  const amarelo = "#ffff00"

  const cores = {
    "branco":"#ffffff",
    "vermelho":"#ff0000",
    "verde":"#00ac00",
    "amarelo":"#ffff00",
  }

  let Cnotificacao = document.querySelector(".Cnotificacao");



  const notificacao = document.createElement("div");
  notificacao.className = "Notificacao";

  const texto = document.createElement("p");
  texto.className = "textNotificacao";
  texto.textContent = msg;

  if(cor){
    texto.style.color = cores[cor]
  }

  notificacao.appendChild(texto);
  Cnotificacao.appendChild(notificacao);

  const timer = setTimeout(() => {
    notificacao.remove();
  }, 5000);

  notificacao.addEventListener('click', () => {
    clearTimeout(timer);
    notificacao.remove();
  })


}
// alertaDom("Não foi possível estabelecer uma conexão segura com o servidor.","amarelo");
// alertaDom("A conexão com o socket de sinalização foi fechada.");
// alertaDom("A chave de acesso ao servidor de sinalização é inválida.");


function criarBoxLigacao(nome = 'Desconhecido') {
  const container = document.querySelector('.CrecberLigacao');

  if (!container) {
    console.error('Elemento .CrecberLigacao não encontrado.');
    return null;
  }

  // Caixa principal
  const boxLigacao = document.createElement('div');
  boxLigacao.className = 'boxLigacao';

  // Nome do usuário
  const CnomeLigacao = document.createElement('div');
  CnomeLigacao.className = 'CnomeLigacao';

  const textNomeLigacao = document.createElement('p');
  textNomeLigacao.className = 'textNomeLigacao';
  textNomeLigacao.textContent = nome;

  CnomeLigacao.appendChild(textNomeLigacao);

  // Container dos ícones
  const CboxIconLigacao = document.createElement('div');
  CboxIconLigacao.className = 'CboxIconLigacao';

  // Ícone de atender
  const boxAtender = document.createElement('div');
  boxAtender.className = 'boxIconLigacao';
  boxAtender.style.backgroundColor = 'green';

  boxAtender.innerHTML = `
        <svg class="svgIconLigacao" xmlns="http://www.w3.org/2000/svg"
            viewBox="0 -960 960 960" fill="#e3e3e3">
            <path d="M798-120q-125 0-247-54.5T329-329Q229-429 174.5-551T120-798q0-18 12-30t30-12h162q14 0 25 9.5t13 22.5l26 140q2 16-1 27t-11 19l-97 98q20 37 47.5 71.5T387-386q31 31 65 57.5t72 48.5l94-94q9-9 23.5-13.5T670-390l138 28q14 4 23 14.5t9 23.5v162q0 18-12 30t-30 12Z"/>
        </svg>
    `;

  // Ícone de recusar
  const boxRecusar = document.createElement('div');
  boxRecusar.className = 'boxIconLigacao';
  boxRecusar.style.backgroundColor = 'red';

  boxRecusar.innerHTML = `
        <svg class="svgIconLigacao" xmlns="http://www.w3.org/2000/svg"
            viewBox="0 -960 960 960">
            <path fill="#ffffff"
                d="m136-304-92-90q-12-12-12-28t12-28q88-95 203-142.5T480-640q118 0 232.5 47.5T916-450q12 12 12 28t-12 28l-92 90q-11 11-25.5 12t-26.5-8l-116-88q-8-6-12-14t-4-18v-114q-38-12-78-19t-82-7q-42 0-82 7t-78 19v114q0 10-4 18t-12 14l-116 88q-12 9-26.5 8T136-304Z"/>
        </svg>
    `;

  // Monta a estrutura
  CboxIconLigacao.append(boxAtender, boxRecusar);
  boxLigacao.append(CnomeLigacao, CboxIconLigacao);
  container.appendChild(boxLigacao);

  return {
    elemento: boxLigacao,
    atender: boxAtender,
    recusar: boxRecusar
  };
}

//===============||-TELA MULTIUSO-||===============


// controla largura do TMU
let movendo = false;
let startX = 0;
let larguraTela = 0;

telaMultiuso.addEventListener("pointerdown", (e) => {

  const rect = telaMultiuso.getBoundingClientRect();

  // posição do toque/mouse dentro da tela multiuso
  const clickX = e.clientX - rect.left;

  // só começa se clicar na borda esquerda
  if (clickX > 5) return;

  movendo = true;
  startX = e.clientX;
  larguraTela = rect.width;

  // mantém o controle mesmo quando sair do elemento
  telaMultiuso.setPointerCapture(e.pointerId);

  e.preventDefault();
});


telaMultiuso.addEventListener("pointermove", (e) => {

  if (!movendo) return;

  const dx = e.clientX - startX;

  const newWidth = larguraTela - dx;

  if (newWidth >= 50 && newWidth <= window.innerWidth - 50) {
    telaMultiuso.style.width = newWidth + "px";
  }
});


telaMultiuso.addEventListener("pointerup", (e) => {

  movendo = false;

  telaMultiuso.releasePointerCapture(e.pointerId);
});


telaMultiuso.addEventListener("pointercancel", () => {
  movendo = false;
});











// //===============||-PLAYER-||===============
// import { player } from '../assets/components/player/instance.js';

// player.init({ log: true, fullscreen: "d" });
// player.config.show({ mute: true, capture: true, telaCheia: true, tmu: true });
// player.info({
//   nome: "TELA", qualidade: "INFO"
// })



export const dom = {
  criarBoxLigacao,
  alertaDom
}





































































