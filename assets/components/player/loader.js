const base = new URL('./', import.meta.url);   // pasta do player, sempre correta

export async function mountPlayer(target) {
  const html = await (await fetch(new URL('player.html', base))).text();
  const doc = new DOMParser().parseFromString(html, 'text/html');

  // CSS: usa os <link> do head do player, com caminho resolvido a partir da pasta dele
  doc.head.querySelectorAll('link[rel="stylesheet"]').forEach(l => {
    const href = new URL(l.getAttribute('href'), base).href;
    if (document.querySelector(`link[href="${href}"]`)) return; // evita duplicar
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  });

  // HTML: só o body
  target.innerHTML = doc.body.innerHTML;

  // JS: só depois do HTML estar no DOM
  const src = doc.head.querySelector('script[type="module"]').getAttribute('src');
  const { player } = await import(new URL(src, base).href);
  return player;
}