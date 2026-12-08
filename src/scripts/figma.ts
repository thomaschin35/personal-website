/* Loads a FigmaEmbed's live prototype when its button is pressed. One
   delegated listener serves every embed; importing this twice is harmless. */
declare global { interface Window { __figmaEmbed?: boolean } }

if (!window.__figmaEmbed) {
  window.__figmaEmbed = true;
  document.addEventListener('click', (e) => {
    const go = (e.target as Element).closest?.('.fg-go');
    const box = go?.closest<HTMLElement>('.fg');
    if (!go || !box || box.classList.contains('loading') || box.classList.contains('live')) return;
    box.classList.add('loading');
    go.querySelector('span')!.textContent = 'Loading…';
    const f = document.createElement('iframe');
    f.src = box.dataset.src!;
    f.title = `${box.dataset.title}: interactive Figma prototype`;
    f.allowFullscreen = true;
    f.addEventListener('load', () => { box.classList.replace('loading', 'live'); f.focus(); }, { once: true });
    box.append(f);
  });
}

export {};
