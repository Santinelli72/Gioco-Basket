/**
 * Interactive SVG Half-Court Renderer (FIBA & NBA proportions).
 * Handles parquet texture, tactical chalkboard paths, photo-ready player placeholders,
 * and smooth requestAnimationFrame play sequences.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

const COURT_PROFILES = {
  FIBA: {
    keyX: 175,
    keyWidth: 150,
    keyHeight: 178,
    threeXLeft: 47,
    threeXRight: 453,
    threeStraightEndY: 112,
    threeRadius: 207,
    restrictedRadius: 38,
    label: 'FIBA 6.75m',
  },
  NBA: {
    keyX: 176,
    keyWidth: 148,
    keyHeight: 184,
    threeXLeft: 38,
    threeXRight: 462,
    threeStraightEndY: 138,
    threeRadius: 222,
    restrictedRadius: 38,
    label: 'NBA 7.24m',
  },
};

function toSvgCoords(xNorm, yNorm) {
  return {
    x: 20 + (xNorm / 100) * 460,
    y: 20 + (yNorm / 100) * 400,
  };
}

function buildWavyPath(start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 10) {
    return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  }

  const waves = Math.max(4, Math.floor(dist / 14));
  const nx = -dy / dist;
  const ny = dx / dist;
  let d = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)}`;

  for (let i = 0; i < waves; i += 1) {
    const tMid = (i + 0.5) / waves;
    const tEnd = (i + 1) / waves;
    const amp = i % 2 === 0 ? 5.5 : -5.5;
    const cx = start.x + dx * tMid + nx * amp;
    const cy = start.y + dy * tMid + ny * amp;
    const ex = start.x + dx * tEnd;
    const ey = start.y + dy * tEnd;
    d += ` Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  }
  return d;
}

function buildScreenPath(start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const px = -uy * 10;
  const py = ux * 10;

  return (
    `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)} ` +
    `M ${(end.x - px).toFixed(1)} ${(end.y - py).toFixed(1)} L ${(end.x + px).toFixed(1)} ${(end.y + py).toFixed(1)}`
  );
}

export class CourtRenderer {
  constructor(container) {
    this.container = container;
    this.svg = null;
    this.tacticalLayer = null;
    this.playerEls = {};
    this.ballEl = null;
    this.animFrameId = null;
    this.currentPositions = {};
    this.currentBall = { x: 50, y: 50 };
  }

  render(level, primaryColor = '#F97316', secondaryColor = '#F59E0B', options = {}) {
    const { showTactics = false } = options;
    this.stopAnimation();
    this.playerEls = {};
    const profile = COURT_PROFILES[level.regolamento] || COURT_PROFILES.FIBA;
    const ftY = 20 + profile.keyHeight;

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '8 8 484 344');
    svg.setAttribute('class', 'court-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `Campo da basket ${level.regolamento || 'FIBA'}: ${level.titolo}`);

    const clipDefs = level.posizioniIniziali.attaccanti
      .map((p) => `<clipPath id="clip-${p.id}"><circle cx="0" cy="0" r="13.5"/></clipPath>`)
      .join('');

    svg.innerHTML = `
      <defs>
        <pattern id="parquetWood" width="120" height="36" patternUnits="userSpaceOnUse">
          <rect width="120" height="36" fill="#B97B42"/>
          <rect x="0" y="0" width="60" height="12" fill="#C28449" stroke="#9E6530" stroke-width="0.45"/>
          <rect x="60" y="0" width="60" height="12" fill="#B2743B" stroke="#9E6530" stroke-width="0.45"/>
          <rect x="-25" y="12" width="60" height="12" fill="#BA7B41" stroke="#9E6530" stroke-width="0.45"/>
          <rect x="35" y="12" width="60" height="12" fill="#C6894E" stroke="#9E6530" stroke-width="0.45"/>
          <rect x="95" y="12" width="60" height="12" fill="#B5763D" stroke="#9E6530" stroke-width="0.45"/>
          <rect x="-10" y="24" width="60" height="12" fill="#C08146" stroke="#9E6530" stroke-width="0.45"/>
          <rect x="50" y="24" width="60" height="12" fill="#AE6F37" stroke="#9E6530" stroke-width="0.45"/>
          <rect x="110" y="24" width="60" height="12" fill="#BA7C42" stroke="#9E6530" stroke-width="0.45"/>
        </pattern>
        <linearGradient id="courtSheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.08"/>
          <stop offset="45%" stop-color="#FFFFFF" stop-opacity="0.02"/>
          <stop offset="100%" stop-color="#0F172A" stop-opacity="0.22"/>
        </linearGradient>
        <marker id="arrowSolid" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#F8FAFC"/>
        </marker>
        <marker id="arrowPass" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9" fill="none" stroke="${secondaryColor}" stroke-width="2"/>
        </marker>
        <marker id="arrowDribble" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="${primaryColor}"/>
        </marker>
        ${clipDefs}
      </defs>

      <!-- Arena Apron -->
      <rect x="8" y="8" width="484" height="344" rx="10" fill="#0B1326"/>
      <!-- Parquet Floor -->
      <rect x="20" y="20" width="460" height="400" fill="url(#parquetWood)"/>
      <rect x="20" y="20" width="460" height="400" fill="url(#courtSheen)"/>
      <rect x="20" y="20" width="460" height="400" fill="none" stroke="#F8FAFC" stroke-width="2.5"/>

      <!-- Painted 3-Second Key -->
      <rect x="${profile.keyX}" y="20" width="${profile.keyWidth}" height="${profile.keyHeight}" fill="#0F172A" fill-opacity="0.72" stroke="#F8FAFC" stroke-width="2"/>
      <!-- Free Throw Circle -->
      <path d="M 195 ${ftY} A 55 55 0 0 0 305 ${ftY}" fill="none" stroke="#F8FAFC" stroke-width="2"/>
      <path d="M 195 ${ftY} A 55 55 0 0 1 305 ${ftY}" fill="none" stroke="#F8FAFC" stroke-width="1.5" stroke-dasharray="6 6"/>
      <!-- Elbows (Gomiti) -->
      <circle cx="${profile.keyX}" cy="${ftY}" r="3" fill="${secondaryColor}"/>
      <circle cx="${profile.keyX + profile.keyWidth}" cy="${ftY}" r="3" fill="${secondaryColor}"/>

      <!-- 3-Point Line -->
      <line x1="${profile.threeXLeft}" y1="20" x2="${profile.threeXLeft}" y2="${profile.threeStraightEndY}" stroke="#F8FAFC" stroke-width="2"/>
      <line x1="${profile.threeXRight}" y1="20" x2="${profile.threeXRight}" y2="${profile.threeStraightEndY}" stroke="#F8FAFC" stroke-width="2"/>
      <path d="M ${profile.threeXLeft} ${profile.threeStraightEndY} A ${profile.threeRadius} ${profile.threeRadius} 0 0 0 ${profile.threeXRight} ${profile.threeStraightEndY}" fill="none" stroke="#F8FAFC" stroke-width="2"/>

      <!-- Restricted Area Semi-Circle -->
      <path d="M ${250 - profile.restrictedRadius} 66 A ${profile.restrictedRadius} ${profile.restrictedRadius} 0 0 0 ${250 + profile.restrictedRadius} 66" fill="none" stroke="#F8FAFC" stroke-width="1.8"/>

      <!-- Backboard & Hoop -->
      <line x1="222" y1="52" x2="278" y2="52" stroke="#F8FAFC" stroke-width="3.5"/>
      <line x1="250" y1="52" x2="250" y2="60" stroke="#CBD5E1" stroke-width="2"/>
      <circle cx="250" cy="66" r="8" fill="none" stroke="${primaryColor}" stroke-width="3.2"/>

      <!-- Subtle court watermark -->
      <text x="466" y="340" text-anchor="end" fill="#F8FAFC" fill-opacity="0.35" font-family="'Spline Sans Mono', monospace" font-size="10" font-weight="700">${profile.label}</text>

      <!-- Tactical Chalkboard Layer (hidden before submit so it doesn't spoil ATO answers) -->
      <g id="tactical-layer" class="tactical-layer ${showTactics ? '' : 'is-hidden'}"></g>
      <!-- Players Layer -->
      <g id="players-layer"></g>
      <!-- Ball Layer -->
      <g id="ball-layer"></g>
    `;

    const tacticalLayer = svg.querySelector('#tactical-layer');
    (level.tracciatiTattici || []).forEach((trace) => {
      const start = toSvgCoords(trace.da.x, trace.da.y);
      const end = toSvgCoords(trace.a.x, trace.a.y);
      const path = document.createElementNS(SVG_NS, 'path');
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke-linecap', 'round');

      if (trace.tipo === 'taglio') {
        path.setAttribute('d', `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`);
        path.setAttribute('stroke', '#F8FAFC');
        path.setAttribute('stroke-width', '2.5');
        path.setAttribute('marker-end', 'url(#arrowSolid)');
      } else if (trace.tipo === 'passaggio') {
        path.setAttribute('d', `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`);
        path.setAttribute('stroke', secondaryColor);
        path.setAttribute('stroke-width', '2.3');
        path.setAttribute('stroke-dasharray', '7 5');
        path.setAttribute('marker-end', 'url(#arrowPass)');
      } else if (trace.tipo === 'blocco') {
        path.setAttribute('d', buildScreenPath(start, end));
        path.setAttribute('stroke', '#38BDF8');
        path.setAttribute('stroke-width', '2.8');
      } else if (trace.tipo === 'palleggio') {
        path.setAttribute('d', buildWavyPath(start, end));
        path.setAttribute('stroke', primaryColor);
        path.setAttribute('stroke-width', '2.4');
        path.setAttribute('marker-end', 'url(#arrowDribble)');
      }

      tacticalLayer.appendChild(path);
    });

    const playersLayer = svg.querySelector('#players-layer');
    this.currentPositions = {};

    level.posizioniIniziali.attaccanti.forEach((p) => {
      this.currentPositions[p.id] = { x: p.x, y: p.y };
      const el = this._createPlayerToken(p, true, primaryColor);
      playersLayer.appendChild(el);
      this.playerEls[p.id] = el;
    });

    level.posizioniIniziali.difensori.forEach((p) => {
      this.currentPositions[p.id] = { x: p.x, y: p.y };
      const el = this._createPlayerToken(p, false, primaryColor);
      playersLayer.appendChild(el);
      this.playerEls[p.id] = el;
    });

    const ballLayer = svg.querySelector('#ball-layer');
    this.currentBall = {
      x: level.posizioniIniziali.palla.x,
      y: level.posizioniIniziali.palla.y,
    };
    const ballPos = toSvgCoords(this.currentBall.x, this.currentBall.y);
    const ballEl = document.createElementNS(SVG_NS, 'g');
    ballEl.setAttribute('transform', `translate(${ballPos.x.toFixed(1)}, ${ballPos.y.toFixed(1)})`);
    ballEl.innerHTML = `
      <circle r="8.2" fill="#EA580C" stroke="#0F172A" stroke-width="1.5"/>
      <path d="M -7 0 Q 0 -4 7 0 M -7 0 Q 0 4 7 0 M 0 -8 L 0 8" fill="none" stroke="#0F172A" stroke-width="1"/>
    `;
    ballLayer.appendChild(ballEl);

    this.ballEl = ballEl;
    this.tacticalLayer = tacticalLayer;
    this.svg = svg;

    this.container.innerHTML = '';
    this.container.appendChild(svg);
  }

  setTacticsVisible(visible) {
    if (!this.tacticalLayer) return;
    this.tacticalLayer.classList.toggle('is-hidden', !visible);
  }

  _createPlayerToken(player, isOffense, primaryColor) {
    const pos = toSvgCoords(player.x, player.y);
    const group = document.createElementNS(SVG_NS, 'g');
    group.setAttribute('transform', `translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`);
    group.setAttribute('data-player-id', player.id);

    if (isOffense) {
      const avatarMarkup = player.avatarUrl
        ? `<image href="${player.avatarUrl}" x="-13.5" y="-13.5" width="27" height="27" preserveAspectRatio="xMidYMid slice" clip-path="url(#clip-${player.id})"/>`
        : `<circle r="13" fill="none" stroke="#F8FAFC" stroke-width="1" stroke-dasharray="2.5 2"/>
           <text y="1" text-anchor="middle" dominant-baseline="middle" fill="#F8FAFC" font-family="'Spline Sans Mono', monospace" font-size="11" font-weight="700">${player.numero}</text>`;

      group.innerHTML = `
        <circle r="16" fill="#0F172A" stroke="${primaryColor}" stroke-width="2.5"/>
        ${avatarMarkup}
        <rect x="-12" y="12.5" width="24" height="11" rx="4" fill="${primaryColor}"/>
        <text x="0" y="18.5" text-anchor="middle" dominant-baseline="middle" fill="#0B1120" font-family="'Instrument Sans', sans-serif" font-size="8" font-weight="800">${player.ruolo || ''}</text>
      `;
    } else {
      group.innerHTML = `
        <circle r="14" fill="#1E293B" stroke="#94A3B8" stroke-width="2"/>
        <text y="1" text-anchor="middle" dominant-baseline="middle" fill="#CBD5E1" font-family="'Spline Sans Mono', monospace" font-size="10" font-weight="700">X${player.numero}</text>
      `;
    }

    return group;
  }

  stopAnimation() {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  async playSequence(steps, onStep) {
    this.stopAnimation();
    for (let i = 0; i < steps.length; i += 1) {
      const step = steps[i];
      if (onStep) onStep(step, i);
      await this._animateStep(step);
    }
  }

  _animateStep(step) {
    return new Promise((resolve) => {
      const duration = step.durationMs || 650;
      const startTime = performance.now();
      const startPlayers = {};

      Object.keys(step.giocatori || {}).forEach((id) => {
        startPlayers[id] = { ...(this.currentPositions[id] || { x: 50, y: 50 }) };
      });

      const startBall = { ...this.currentBall };
      const targetBall = step.palla || startBall;

      const tick = (now) => {
        const progress = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);

        Object.keys(step.giocatori || {}).forEach((id) => {
          const from = startPlayers[id];
          const to = step.giocatori[id];
          const x = from.x + (to.x - from.x) * eased;
          const y = from.y + (to.y - from.y) * eased;
          this.currentPositions[id] = { x, y };

          const el = this.playerEls[id];
          if (el) {
            const svgPos = toSvgCoords(x, y);
            el.setAttribute('transform', `translate(${svgPos.x.toFixed(2)}, ${svgPos.y.toFixed(2)})`);
          }
        });

        const bx = startBall.x + (targetBall.x - startBall.x) * eased;
        const by = startBall.y + (targetBall.y - startBall.y) * eased;
        this.currentBall = { x: bx, y: by };

        if (this.ballEl) {
          const ballSvg = toSvgCoords(bx, by);
          this.ballEl.setAttribute(
            'transform',
            `translate(${ballSvg.x.toFixed(2)}, ${ballSvg.y.toFixed(2)})`
          );
        }

        if (progress < 1) {
          this.animFrameId = requestAnimationFrame(tick);
        } else {
          this.animFrameId = null;
          resolve();
        }
      };

      this.animFrameId = requestAnimationFrame(tick);
    });
  }
}
