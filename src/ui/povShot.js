/**
 * First-person POV shot transition played ONLY on successful final shots.
 */

export function playPovShotOverlay(overlayEl, primaryColor = '#F97316', onSwish) {
  return new Promise((resolve) => {
    if (!overlayEl) {
      resolve();
      return;
    }

    overlayEl.innerHTML = `
      <div class="pov-tag">POV TIRATORE • RILASCIO</div>
      <svg viewBox="0 0 320 220" style="width: 100%; max-width: 310px; height: auto;" aria-hidden="true">
        <defs>
          <radialGradient id="povGlow" cx="50%" cy="35%" r="55%">
            <stop offset="0%" stop-color="${primaryColor}" stop-opacity="0.24"/>
            <stop offset="100%" stop-color="#0F172A" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="320" height="220" fill="url(#povGlow)"/>

        <!-- Perspective Arena Lines -->
        <line x1="0" y1="210" x2="105" y2="112" stroke="#F8FAFC" stroke-opacity="0.12" stroke-width="1.5"/>
        <line x1="320" y1="210" x2="215" y2="112" stroke="#F8FAFC" stroke-opacity="0.12" stroke-width="1.5"/>

        <!-- Glass Backboard -->
        <rect x="74" y="20" width="172" height="102" rx="6" fill="#1E293B" fill-opacity="0.62" stroke="#F8FAFC" stroke-width="3"/>
        <!-- Shooter's Square -->
        <rect x="130" y="60" width="60" height="44" fill="none" stroke="${primaryColor}" stroke-width="2.5"/>

        <!-- Net -->
        <g id="pov-net" style="transform-box: fill-box; transform-origin: top center; transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);">
          <path d="M 130 112 L 140 156 L 180 156 L 190 112" fill="none" stroke="#E2E8F0" stroke-width="2"/>
          <path d="M 135 126 L 185 126 M 138 141 L 182 141 M 144 112 L 152 156 M 176 112 L 168 156 M 160 112 L 160 156" stroke="#CBD5E1" stroke-width="1.3"/>
        </g>

        <!-- Rim -->
        <ellipse cx="160" cy="112" rx="34" ry="8" fill="none" stroke="${primaryColor}" stroke-width="5"/>

        <!-- Basketball Arc -->
        <g id="pov-ball" style="transform-box: fill-box; transform-origin: center;">
          <circle cx="160" cy="202" r="32" fill="#EA580C" stroke="#0F172A" stroke-width="2.5"/>
          <path d="M 130 202 Q 160 185 190 202 M 130 202 Q 160 219 190 202 M 160 170 L 160 234" fill="none" stroke="#0F172A" stroke-width="2"/>
        </g>
      </svg>
      <div id="pov-swish" class="pov-swish">SWISH! SOLO RETE</div>
    `;

    overlayEl.classList.remove('hidden');

    const ball = overlayEl.querySelector('#pov-ball');
    const net = overlayEl.querySelector('#pov-net');
    const swishBadge = overlayEl.querySelector('#pov-swish');

    const duration = 920;
    const startTime = performance.now();
    let swishTriggered = false;

    const frame = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      // High-arc parabolic shot from shooter POV down through the rim
      const liftY = -126 * Math.sin(t * Math.PI * 0.68) - 16 * t;
      const scale = 1.18 - 0.72 * t;
      const rotate = t * 420;
      const opacity = t > 0.84 ? Math.max(0, 1 - (t - 0.84) * 5.2) : 1;

      if (ball) {
        ball.style.transform = `translateY(${liftY.toFixed(1)}px) scale(${scale.toFixed(3)}) rotate(${rotate.toFixed(1)}deg)`;
        ball.style.opacity = opacity.toFixed(2);
      }

      if (t >= 0.72 && !swishTriggered) {
        swishTriggered = true;
        if (onSwish) onSwish();
        if (net) net.style.transform = 'scaleY(1.18) scaleX(0.92)';
        if (swishBadge) swishBadge.classList.add('is-visible');
      }

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        setTimeout(() => {
          if (net) net.style.transform = '';
          overlayEl.classList.add('hidden');
          resolve();
        }, 720);
      }
    };

    requestAnimationFrame(frame);
  });
}
