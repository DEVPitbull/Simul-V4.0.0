# Player de vídeo ao vivo — Documentação

Player de vídeo/live feito em HTML + CSS + JS puro (ES Module). Exibe um `MediaStream` (WebRTC, captura de tela) ou uma URL de vídeo, com barra de informações no topo e botões de controle configuráveis.

## Sumário

1. [Estrutura de arquivos](#1-estrutura-de-arquivos)
2. [Instalação](#2-instalação)
3. [Início rápido](#3-início-rápido)
4. [API](#4-api)
   - [`player.init()`](#playerinitopções)
   - [`player.info()`](#playerinfodados)
   - [`player.config.show()`](#playerconfigshowopções)
   - [`player.config.size()`](#playerconfigsizeopções)
   - [`player.config.icon()`](#playerconfigiconopções)
   - [`player.video.*`](#playervideo)
   - [`player.btn.*`](#playerbtn)
5. [Eventos internos](#5-eventos-internos-do-vídeo)
6. [Personalização (CSS)](#6-personalização-css)
7. [Exemplos](#7-exemplos)
8. [Limitações conhecidas](#8-limitações-conhecidas)

---

## 1. Estrutura de arquivos

| Arquivo | Função |
|---|---|
| `player.html` | Markup do player (o `<section id="SPlayer">`) |
| `player.css` | Estilos e variáveis CSS |
| `player.js` | Lógica. Exporta o objeto `player` |
| `assets/.../LogoS01.png` | Imagem de capa exibida quando não há vídeo |

---

## 2. Instalação

1. Copie o `<section id="SPlayer" class="SPlayer">...</section>` do `player.html` para dentro da sua página.
2. Inclua o CSS: `<link rel="stylesheet" href="player.css">`
3. Importe o JS como **módulo**:

```html
<script type="module">
  import { player } from './player.js';
  // use o player aqui
</script>
```

4. Ajuste o `src` da imagem de capa (`#imgCapaPlayer`) para o caminho correto no seu projeto.
5. **Remova do `player.js` tudo que vem depois do comentário** `// DAQUI PRA BAIXO, É APENAS AMBIENTE DE TESTE`. Aquele bloco é só teste e não deve ir pra produção.

### Importante: o container precisa ter tamanho

O `.SPlayer` usa `width: 100%; height: 100%` e `container-type: size`. Isso significa que **o elemento pai precisa ter altura definida**, senão o player colapsa para 0px.

```html
<div style="width: 800px; height: 450px;">
  <!-- section do player aqui -->
</div>
```

Ou, para ocupar a tela toda:

```css
html, body { width: 100%; height: 100%; }
```

O player escala pelo tamanho do container (`cqmin`), não pela janela.

---

## 3. Início rápido

```js
import { player } from './player.js';

// 1. Inicia
player.init({ log: true });

// 2. Escolhe quais controles aparecem
player.config.show({ mute: true, telaCheia: true });

// 3. Mostra informações
player.info({ nome: "Câmera 1", fps: "30 FPS", ping: "40 ms" });

// 4. Toca um vídeo
player.video.stream({ stream: "/videos/exemplo.mp4", autoplay: true });
```

---

## 4. API

O objeto exportado tem esta forma:

```js
player = {
  init,
  info,
  config: { show, size, icon },
  btn:    { btnToggleCaptura, CbtnToggleMic, CbtnToggleAud, btnCallOff, CbtnToggleTMU },
  video:  { stream, play, pause, mute }
}
```

---

### `player.init(opções)`

Inicia o player. Chame uma vez, no começo.

| Opção | Tipo | Padrão | Descrição |
|---|---|---|---|
| `log` | `boolean` | `false` | Ativa logs de debug no console (`[data](__PLAYER__) ...`) |
| `fullscreen` | `"d"` | — | Se for `"d"`, a tela cheia aplica no **documento inteiro**. Sem isso, só o player entra em tela cheia |

```js
player.init({ log: true, fullscreen: "d" });
```

---

### `player.info(dados)`

Atualiza a barra de informações do topo, os ícones PLV/PLA e o alerta central. **Só atualiza as chaves que você passar**; as omitidas permanecem como estão.

| Chave | Tipo | Descrição |
|---|---|---|
| `nome` | `string` | Nome exibido no canto esquerdo do topo |
| `qualidade` | `string` | Resolução, ex.: `"1920x1080"` (também é preenchida automaticamente quando o vídeo carrega) |
| `fps` | `string` | Ex.: `"60 FPS"` |
| `bitrate` | `string` | Ex.: `"2 Kbps"` |
| `ping` | `string` | Ex.: `"100 ms"` |
| `plv` | `"0"–"3"` ou `null` | Ícone de status do vídeo (veja tabela abaixo) |
| `pla` | `"0"–"3"` ou `null` | Ícone de status do áudio (veja tabela abaixo) |
| `alertplayer` | `{ alerta, time }` ou `null` | Mensagem de alerta no centro |

**Os textos são exibidos como você passa**, então inclua a unidade (`"60 FPS"`, não `60`). Passar `""`, `null` ou `undefined` em `nome/qualidade/fps/bitrate/ping` limpa o campo.

O formato exibido no topo é: `1920x1080 | 60 FPS | 2 Kbps | 100 ms`

**Cores de `plv` / `pla`:**

| Valor | Cor |
|---|---|
| `"0"` | Transparente (ícone invisível, mas ocupa espaço) |
| `"1"` | Branco |
| `"2"` | Amarelo |
| `"3"` | Vermelho |
| `null` | Esconde o ícone |

**Alerta:**

```js
// Mostra por 3 segundos
player.info({ alertplayer: { alerta: "Reconectando...", time: 3000 } });

// Mostra e fica até você remover
player.info({ alertplayer: { alerta: "Sem sinal" } });

// Remove
player.info({ alertplayer: null });
```

> O alerta também é removido automaticamente quando o vídeo dispara o evento `playing` e quando `play()` é chamado com sucesso.

> Chamar `info()` sempre torna visíveis o nome e a linha de informações (que começam escondidos).

**Exemplo completo:**

```js
player.info({
  nome: "Marcelo",
  qualidade: "1920x1080",
  fps: "60 FPS",
  bitrate: "2 Kbps",
  ping: "100 ms",
  plv: "1",
  pla: "2"
});
```

---

### `player.config.show(opções)`

Torna visíveis os controles. Todos começam **escondidos**.

| Opção | Controle exibido |
|---|---|
| `loading` | Spinner de carregamento (centro) |
| `play` | Botão de play grande (centro) |
| `mute` | Botão de mutar/desmutar (esquerda) |
| `capture` | Botão de compartilhar tela (embaixo, esquerda) |
| `mic` | Botão de microfone (embaixo, centro) |
| `aud` | Botão de áudio da call (embaixo, centro) |
| `call` | Botão vermelho de desligar call (embaixo, centro) |
| `telaCheia` | Botão de tela cheia (embaixo, direita) |
| `tmu` | Botão de seta lateral (direita) |

```js
player.config.show({ mute: true, mic: true, call: true, telaCheia: true });
```

> ⚠️ `show()` **só mostra**. Passar `false` não esconde um controle que já está visível, apenas não faz nada.

---

### `player.config.size(opções)`

Ajusta tamanhos via variáveis CSS (aplicadas no `:root`, ou seja, valem para a página toda).

| Opção | Tipo | Descrição |
|---|---|---|
| `fontInfo` | `number` (px) | Tamanho da fonte da barra superior. O tamanho dos ícones é calculado como `fontInfo + 8` |
| `padding` | `number` (px) | Espaçamento interno da área de controles |
| `fontAlert` | `number` (px) | Tamanho da fonte do alerta central |

```js
player.config.size({ fontInfo: 17, padding: 10, fontAlert: 20 });
```

Passe só números, a unidade `px` é adicionada pelo player. Valores `0` são ignorados.

---

### `player.config.icon(opções)`

Troca o estado visual dos ícones.

| Opção | Valor `true` | Valor `false` |
|---|---|---|
| `mic` | Microfone ligado | Microfone cortado |
| `aud` | Fone ligado | Fone cortado |
| `tmu` | Seta apontando para a esquerda (`0deg`) | Seta apontando para a direita (`180deg`) |

```js
player.config.icon({ mic: false, aud: true, tmu: true });
```

> `mic` e `aud` **substituem o conteúdo (`innerHTML`) do container** do botão. Por isso, registre o clique no **container** (`player.btn.CbtnToggleMic`), não no SVG interno.

---

### `player.video`

#### `player.video.stream({ stream, autoplay })`

Coloca ou remove o vídeo do player.

| Opção | Tipo | Descrição |
|---|---|---|
| `stream` | `MediaStream` \| `string` \| vazio | `MediaStream` (WebRTC/captura) ou URL do vídeo. Se for vazio (`null`/omitido), o vídeo é parado e a **imagem de capa volta** |
| `autoplay` | `boolean` | Tenta dar play automaticamente |

Comportamento:

- Com `stream`: esconde a capa, mostra o `<video>` e liga a fonte (`srcObject` para `MediaStream`, `src` para URL).
- Sem `stream`: pausa, limpa `srcObject`/`src`, chama `load()`, esconde o vídeo e o botão play, e mostra a capa.
- Se `autoplay: true` e o navegador bloquear, o botão de play é exibido e aparece o alerta "Autoplay bloqueado" por 3 s.

```js
// URL
player.video.stream({ stream: "https://site.com/video.mp4", autoplay: true });

// MediaStream
player.video.stream({ stream: meuMediaStream, autoplay: true });

// Remover e voltar pra capa
player.video.stream();
```

> O player **não encerra as tracks** do `MediaStream`. Quem criou a stream deve chamar `track.stop()` quando terminar (por exemplo, para o navegador parar de mostrar "compartilhando tela").

> Se você não usar `autoplay`, o vídeo não toca sozinho. Use `config.show({ play: true })` para exibir o botão de play ou chame `player.video.play()`.

#### `player.video.play()`

`async`. Dá play no vídeo; em caso de sucesso esconde o botão de play e o alerta. Se falhar, só registra no log.

#### `player.video.pause()`

Pausa o vídeo.

#### `player.video.mute()`

**Alterna** entre mutado e desmutado e troca o ícone do botão de mute. É a mesma função chamada pelo clique no botão.

> O estado é guardado internamente. Se você alterar `muted` do `<video>` por fora, o ícone pode ficar dessincronizado.

---

### `player.btn`

Referências aos elementos dos botões, para você registrar seus próprios eventos.

| Propriedade | Elemento | Tipo |
|---|---|---|
| `btnToggleCaptura` | Compartilhar tela | `<svg>` |
| `CbtnToggleMic` | Microfone | `<div>` (container) |
| `CbtnToggleAud` | Áudio da call | `<div>` (container) |
| `btnCallOff` | Desligar call | `<svg>` |
| `CbtnToggleTMU` | Seta lateral | `<div>` (container) |

```js
player.btn.CbtnToggleMic.addEventListener('click', () => {
  micLigado = !micLigado;
  player.config.icon({ mic: micLigado });
});
```

Os botões de mute e tela cheia já têm comportamento embutido e não são expostos.

---

## 5. Eventos internos do vídeo

O player já reage a estes eventos do `<video>`:

| Evento | O que faz |
|---|---|
| `loadedmetadata` | Preenche `qualidade` com `largura x altura` |
| `waiting` | Mostra o alerta "Aguardando dados (PL)" |
| `stalled` | Mostra o alerta "Recebimento de dados interrompido" |
| `playing` | Remove o alerta |

---

## 6. Personalização (CSS)

Variáveis em `:root` no `player.css`:

| Variável | Padrão | Uso |
|---|---|---|
| `--cor-text-player` | `#ffffff` | Cor dos textos |
| `--padding-control-player` | `10px` | Padding dos controles |
| `--fonte-text-player` | `17px` | Fonte da barra superior |
| `--tamanho-icone-player` | `25px` | Tamanho dos ícones/botões |
| `--font-alerta-player` | `23px` | Fonte do alerta |

Prefira alterá-las via `player.config.size()`. Se editar direto no CSS, mantenha a razão de **8px** entre fonte e ícone (`ícone = fonte + 8`).

Outros pontos:

- **Imagem de capa:** troque o `src` de `#imgCapaPlayer`.
- **Fundo do player:** o `.SPlayer` está com `background-color: rgb(255, 0, 0)` (vermelho de debug). Troque por `#000` ou remova.
- **Cores do PLV/PLA:** definidas no objeto `cor` no topo do `player.js`.

---

## 7. Exemplos

### 7.1 Exemplo mínimo (página completa)

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" href="player.css">
  <style>
    html, body { width: 100%; height: 100%; background: #000; }
  </style>
</head>
<body>
  <!-- cole aqui o <section id="SPlayer"> do player.html -->

  <script type="module">
    import { player } from './player.js';

    player.init({ log: true });
    player.config.size({ fontInfo: 17, padding: 10, fontAlert: 20 });
    player.config.show({ mute: true, telaCheia: true });
    player.info({ nome: "Teste" });
    player.video.stream({ stream: "/videos/exemplo.mp4", autoplay: true });
  </script>
</body>
</html>
```

### 7.2 Compartilhamento de tela

```js
player.config.show({ capture: true, call: true, telaCheia: true });

let streamAtual = null;

player.btn.btnToggleCaptura.addEventListener('click', async () => {
  try {
    streamAtual = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
    player.video.stream({ stream: streamAtual, autoplay: true });

    // Se o usuário parar pelo botão do navegador
    streamAtual.getVideoTracks()[0].addEventListener('ended', encerrar);
  } catch (err) {
    player.info({ alertplayer: { alerta: "Captura cancelada", time: 2000 } });
  }
});

player.btn.btnCallOff.addEventListener('click', encerrar);

function encerrar() {
  streamAtual?.getTracks().forEach(t => t.stop());
  streamAtual = null;
  player.video.stream(); // volta pra capa
}
```

### 7.3 WebRTC (receber vídeo remoto)

```js
const pc = new RTCPeerConnection();

pc.ontrack = (event) => {
  player.video.stream({ stream: event.streams[0], autoplay: true });
};

pc.onconnectionstatechange = () => {
  if (['disconnected', 'failed', 'closed'].includes(pc.connectionState)) {
    player.video.stream(); // volta pra capa
    player.info({ alertplayer: { alerta: "Transmissão encerrada", time: 3000 } });
  }
};
```

### 7.4 Controle de microfone e áudio

```js
player.config.show({ mic: true, aud: true });
player.config.icon({ mic: true, aud: true });

let mic = true, aud = true;

player.btn.CbtnToggleMic.addEventListener('click', () => {
  mic = !mic;
  player.config.icon({ mic });
  // ...ligue/desligue sua track de áudio aqui
});

player.btn.CbtnToggleAud.addEventListener('click', () => {
  aud = !aud;
  player.config.icon({ aud });
  // ...mute/unmute o áudio recebido aqui
});
```

### 7.5 Atualizando estatísticas periodicamente

```js
setInterval(() => {
  player.info({
    fps: `${fpsAtual} FPS`,
    bitrate: `${kbpsAtual} Kbps`,
    ping: `${rttAtual} ms`,
    plv: rttAtual > 300 ? "3" : rttAtual > 150 ? "2" : "1"
  });
}, 1000);
```

---

## 8. Limitações conhecidas

Pontos para ter em mente ao integrar:

- **Um player por página.** O `player.js` busca elementos por `id` (`SPlayer`, `videoPlayer`, etc.), então só funciona com uma instância.
- **`show()` não esconde.** Não há função para esconder o spinner de loading nem outros controles depois de exibidos.
- **Timers de alerta.** Se você chamar `info({ alertplayer: { time } })` duas vezes seguidas, o timer da primeira chamada pode apagar o segundo alerta.
- **`mute()` guarda estado próprio** e não lê o `muted` real do `<video>`.
- **`loadedmetadata` roda uma vez.** Se a resolução mudar durante a transmissão, `qualidade` não atualiza sozinha. Atualize manualmente com `player.info({ qualidade })`.
- **Queda de transmissão não é detectada automaticamente.** Escute os eventos da sua conexão (como no exemplo 7.3) e chame `player.video.stream()`.
- **Estatísticas (FPS, bitrate, ping) são manuais.** O player só exibe o que você passar em `info()`.
- **Tela cheia no iPhone:** `requestFullscreen()` em elementos que não são `<video>` não funciona no iOS.
- **Autoplay com som** costuma ser bloqueado pelos navegadores; o player já mostra o botão de play nesse caso.
