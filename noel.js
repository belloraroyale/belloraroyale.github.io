// Décoration de Noël. S'arrête toute seule à partir du 7 janvier 2027.
(function () {
  const maintenant = new Date();
  if (maintenant >= new Date(2027, 0, 7)) return;
  document.documentElement.classList.add('noel');

  // Guirlande
  const header = document.getElementById('main-header');
  if (header) {
    const g = document.createElement('div');
    g.className = 'noel-guirlande';
    g.setAttribute('aria-hidden', 'true');
    g.innerHTML = '<i></i>'.repeat(90);
    header.appendChild(g);
  }

  // Bannière d'accueil et compte à rebours
  const jour = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate());
  const reste = Math.round((new Date(2026, 11, 25) - jour) / 86400000);
  const message = reste > 1 ? `Plus que ${reste} jours avant Noël`
    : reste === 1 ? 'Noël, c’est demain !'
    : reste === 0 ? 'Joyeux Noël !'
    : 'Joyeuses fêtes de fin d’année';
  const remplir = (selecteur, html) => {
    const el = document.querySelector(selecteur);
    if (el) el.innerHTML = html;
  };
  remplir('.hero-eyebrow', message);
  remplir('.hero-title', '<span>Des fêtes</span><br/><em>vraiment royales</em>');
  remplir('.hero-sub', 'Idées cadeaux : chaussures, vêtements et parfums');
  remplir('.hero .btn-gold', 'Choisir un cadeau');

  // Vœux sous la bannière
  const voeux = document.createElement('p');
  voeux.className = 'noel-voeux';
  voeux.textContent = '🎄 Bellora Royale vous souhaite un joyeux Noël et une bonne année 2027 🎁';
  document.getElementById('home')?.after(voeux);

  // Neige, avec un bouton pour l'arrêter
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const toile = document.createElement('canvas');
  toile.className = 'noel-neige';
  toile.setAttribute('aria-hidden', 'true');
  const bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'noel-bouton';
  document.body.append(toile, bouton);
  const ctx = toile.getContext('2d');

  const ajuster = () => { toile.width = innerWidth; toile.height = innerHeight; };
  ajuster();
  addEventListener('resize', ajuster);

  const flocons = Array.from({ length: Math.min(90, Math.round(innerWidth / 14)) }, () => ({
    x: Math.random(), y: Math.random(),
    r: 1 + Math.random() * 2.5,
    v: 0.0005 + Math.random() * 0.001,
    p: Math.random() * 6.28
  }));

  let active = true;
  try { active = localStorage.getItem('bellora_neige') !== 'non'; } catch (e) {}
  let image;

  function dessiner(t) {
    ctx.clearRect(0, 0, toile.width, toile.height);
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (const f of flocons) {
      f.y = (f.y + f.v) % 1;
      ctx.beginPath();
      ctx.arc(f.x * toile.width + Math.sin(t / 1400 + f.p) * 18, f.y * toile.height, f.r, 0, 6.29);
      ctx.fill();
    }
    image = requestAnimationFrame(dessiner);
  }

  function appliquer() {
    cancelAnimationFrame(image);
    ctx.clearRect(0, 0, toile.width, toile.height);
    bouton.textContent = active ? '❄ Arrêter la neige' : '❄ Faire neiger';
    if (active) image = requestAnimationFrame(dessiner);
  }

  bouton.addEventListener('click', () => {
    active = !active;
    try { localStorage.setItem('bellora_neige', active ? 'oui' : 'non'); } catch (e) {}
    appliquer();
  });
  appliquer();
})();
