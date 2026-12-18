// fast-drag-scroll.js — extension Spicetify
// Accélère le défilement automatique quand on glisse des morceaux vers le haut
// (ou le bas) d'une longue playlist.
// Saut direct en haut pendant le glisser : Maj maintenue, ou curseur dans le bandeau
// tout en haut de la liste.

(function () {
  const CFG = {
    edgeZone: 170,  // hauteur (px) de la zone de bord qui déclenche le défilement
    minSpeed: 600,  // vitesse minimale (px/s) au bord de la zone
    maxSpeed: 6000, // vitesse maximale (px/s) collé au bord
    jumpKey: true,  // Maj maintenue pendant le drag = saut direct en haut (false pour désactiver)
    barZone: 40,    // hauteur (px) du bandeau en haut de la liste : y glisser = saut en haut
  };

  let scroller = null;
  let active = false;
  let timer = 0;
  let lastT = 0;
  let jumped = false;
  let lastDragEvt = 0;
  let sticky = [];     // en-têtes collants (recalculés de temps en temps pendant le drag)
  let stickyAt = 0;
  const pt = { x: -1, y: -1, shift: false };

  function isScrollable(el) {
    return (
      !!el && el.nodeType === 1 &&
      el !== document.body && el !== document.documentElement &&
      el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 2
    );
  }

  // Conteneur qui défile pour la vue principale.
  // Spotify récent : .main-view-container__scroll-node est un hôte OverlayScrollbars
  // qui ne défile pas lui-même ; c'est son enfant direct (sans classe) qui défile.
  function findScroller() {
    const host = document.querySelector(".Root__main-view .main-view-container__scroll-node");
    if (host) {
      for (const el of host.children) if (isScrollable(el)) return el;
      if (isScrollable(host)) return host;
    }
    const child = document.querySelector(".Root__main-view .main-view-container__scroll-node-child");
    if (child && isScrollable(child.parentElement)) return child.parentElement;

    for (const el of document.querySelectorAll(
      ".Root__main-view [data-overlayscrollbars-viewport], .Root__main-view .os-viewport"
    )) {
      if (isScrollable(el)) return el;
    }
    return null;
  }

  // Limite haute utile : on saute ce qui est collé en haut (en-tête de playlist, colonnes)
  function topLimit(rect) {
    let top = rect.top;
    for (const el of sticky) {
      const r = el.getBoundingClientRect();
      if (r.height > 0 && r.top <= rect.top + 90 && r.bottom > top) top = r.bottom;
    }
    return top;
  }

  function refreshSticky(now) {
    if (now - stickyAt < 400) return;
    stickyAt = now;
    sticky = [];
    for (const el of scroller.querySelectorAll("*")) {
      const pos = getComputedStyle(el).position;
      if (pos === "sticky" || pos === "fixed") sticky.push(el);
    }
  }

  function update(e) {
    if (typeof e.clientX === "number") { pt.x = e.clientX; pt.y = e.clientY; }
    // Les événements clavier n'arrivent pas pendant un drag natif : l'état de Maj
    // est lu sur les événements de drag eux-mêmes.
    if (typeof e.shiftKey === "boolean") pt.shift = e.shiftKey;
    lastDragEvt = performance.now();
  }

  function begin() {
    if (active) return;
    scroller = findScroller();
    if (!scroller) return;
    active = true;
    jumped = false;
    sticky = [];
    stickyAt = 0;
    if (!timer) {
      lastT = performance.now();
      timer = setInterval(tick, 16); // setInterval : continue de tourner pendant un drag natif
    }
  }

  function end() {
    active = false;
    if (timer) { clearInterval(timer); timer = 0; }
  }

  function tick() {
    if (!active) return end();
    const now = performance.now();
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;

    // Sécurité : plus aucun événement de drag depuis 1,5 s (drag terminé sans dragend,
    // par ex. quand la ligne d'origine sort de la liste virtualisée) => on arrête.
    if (now - lastDragEvt > 1500) return end();
    if (!scroller.isConnected) return end();

    refreshSticky(now);
    const rect = scroller.getBoundingClientRect();
    const inX = pt.x >= rect.left && pt.x <= rect.right;
    const inY = pt.y >= rect.top && pt.y <= rect.bottom;
    let v = 0;

    // Saut direct en haut : Maj maintenue, ou curseur dans le bandeau tout en haut
    const inBar = inX && pt.y >= rect.top - 80 && pt.y <= rect.top + CFG.barZone;
    if (!jumped && scroller.scrollTop > 0 && ((CFG.jumpKey && pt.shift) || inBar)) {
      jumped = true;
      scroller.scrollTop = 0;
    }

    if (inX && inY) {
      const top = topLimit(rect);
      const zone = CFG.edgeZone;
      if (pt.y >= top && pt.y <= top + zone) {
        const r = 1 - (pt.y - top) / zone;
        v = -(CFG.minSpeed + (CFG.maxSpeed - CFG.minSpeed) * r);
      } else if (pt.y <= rect.bottom && pt.y >= rect.bottom - zone) {
        const r = 1 - (rect.bottom - pt.y) / zone;
        v = CFG.minSpeed + (CFG.maxSpeed - CFG.minSpeed) * r;
      }
    }

    if (v) scroller.scrollTop += v * dt;
  }

  // Spotify utilise le glisser-déposer natif du navigateur.
  // NB : ne pas s'arrêter sur "pointercancel", que le navigateur émet au début d'un drag.
  function onDragEvent(e) { update(e); if (!active) begin(); }
  document.addEventListener("dragstart", (e) => { update(e); begin(); }, true);
  for (const type of ["dragover", "drag", "dragenter"]) {
    document.addEventListener(type, onDragEvent, true);
  }
  document.addEventListener("dragleave", update, true);
  for (const type of ["drop", "dragend"]) {
    document.addEventListener(type, end, true);
  }
  window.addEventListener("blur", end);
})();
