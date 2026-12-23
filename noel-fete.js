// Sapins, bandeau promo et musique (actifs seulement pendant la décoration de Noël)
(function () {
  if (!document.documentElement.classList.contains('noel')) return;
  const creer = (balise, classe) => {
    const el = document.createElement(balise);
    el.className = classe;
    return el;
  };

  // Sapins
  const sapin = '<svg viewBox="0 0 100 140"><path fill="#6b4226" d="M43 118h14v20H43z"/>' +
    '<path fill="#1f6b45" d="M50 12 78 52H64l24 36H70l26 34H4l26-34H12l24-36H22z"/>' +
    '<path fill="#f2c14e" d="m50 0 4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z"/>' +
    '<g fill="#e5383b"><circle cx="42" cy="46" r="4"/><circle cx="66" cy="82" r="4"/><circle cx="30" cy="110" r="4"/></g>' +
    '<g fill="#f6f4ef"><circle cx="58" cy="60" r="3"/><circle cx="34" cy="80" r="3"/><circle cx="70" cy="112" r="3"/></g></svg>';
  for (const place of ['g1', 'g2', 'd1', 'd2']) {
    const s = creer('div', 'noel-sapin ' + place);
    s.innerHTML = sapin;
    document.getElementById('home')?.appendChild(s);
  }

  // Bandeau défilant : modifiez ces phrases pour annoncer votre offre
  const PROMO = [
    '🎄 Promos de Noël chez Bellora Royale : cliquez pour voir les articles en promotion',
    '🎁 Idées cadeaux : chaussures, vêtements et parfums',
    '✨ Joyeuses fêtes à tous nos clients'
  ];
  const bandeau = creer('button', 'noel-bandeau');
  const suite = PROMO.map(p => `<span>${p}</span>`).join('');
  bandeau.innerHTML = `<div>${suite}${suite}</div>`;
  bandeau.onclick = () => window.filterCategory?.('promo');
  document.body.appendChild(bandeau);

  // « Douce nuit » (domaine public). Le son démarre au premier clic : les navigateurs l’imposent.
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const AIR = ('67:1.5 69:.5 67:1 64:3 67:1.5 69:.5 67:1 64:3 74:2 74:1 71:3 72:2 72:1 67:3 ' +
    '69:2 69:1 72:1.5 71:.5 69:1 67:1.5 69:.5 67:1 64:3 69:2 69:1 72:1.5 71:.5 69:1 67:1.5 69:.5 67:1 64:3 ' +
    '74:2 74:1 77:1.5 74:.5 71:1 72:3 76:3 72:1.5 67:.5 64:1 67:1.5 65:.5 62:1 60:5')
    .split(' ').map(n => n.split(':').map(Number));
  let son, volume, prochain = 0, joue = false, voulu = true;
  try { voulu = localStorage.getItem('bellora_son') !== 'non'; } catch (e) {}

  const touche = creer('button', 'noel-bouton noel-son');
  const afficher = () => { touche.textContent = joue ? '🔇 Couper la musique' : '🎵 Musique de Noël'; };
  document.body.appendChild(touche);
  afficher();

  function programmer() {
    if (prochain > son.currentTime + 1) return;
    let t = Math.max(prochain, son.currentTime + 0.1);
    for (const [note, duree] of AIR) {
      const osc = son.createOscillator(), gain = son.createGain();
      const fin = t + duree * 0.55 + 0.6;
      osc.frequency.value = 440 * 2 ** ((note - 69) / 12);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(1, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, fin);
      osc.connect(gain).connect(volume);
      osc.start(t);
      osc.stop(fin);
      t += duree * 0.55;
    }
    prochain = t + 4;
  }

  function jouer() {
    if (!son) {
      son = new AudioCtx();
      volume = son.createGain();
      volume.gain.value = 0.06; // volume : 0.06 = discret
      volume.connect(son.destination);
      setInterval(programmer, 500);
    }
    son.resume();
    programmer();
    joue = true;
    afficher();
  }

  function premierClic(e) {
    document.removeEventListener('click', premierClic, true);
    if (voulu && e.target !== touche) jouer();
  }
  document.addEventListener('click', premierClic, true);

  touche.onclick = () => {
    if (joue) { son.suspend(); joue = false; afficher(); } else jouer();
    voulu = joue;
    try { localStorage.setItem('bellora_son', joue ? 'oui' : 'non'); } catch (e) {}
  };

  document.addEventListener('visibilitychange', () => {
    if (son && joue) document.hidden ? son.suspend() : son.resume();
  });
})();
