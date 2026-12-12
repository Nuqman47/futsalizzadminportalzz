/* ==========================================================================
   FUTSALIZZ INTERACTIVE CURSOR & CLICK WAVE RIPPLE EFFECT (wave-effect.js)
   ========================================================================== */

(function () {
  const canvas = document.getElementById('waveEffectCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);
  const ripples = [];
  let lastMoveTime = 0;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  function spawnRipple(x, y, maxRadius, alpha, lineWidth) {
    ripples.push({ x, y, radius: 4, maxRadius, alpha, lineWidth });
  }

  window.addEventListener('mousemove', (e) => {
    const now = performance.now();
    if (now - lastMoveTime > 45) {
      spawnRipple(e.clientX, e.clientY, 55, 0.25, 1.5);
      lastMoveTime = now;
    }
  });

  window.addEventListener('click', (e) => {
    spawnRipple(e.clientX, e.clientY, 130, 0.55, 2.5);
    setTimeout(() => spawnRipple(e.clientX, e.clientY, 95, 0.35, 1.5), 90);
  });

  function animate() {
    ctx.clearRect(0, 0, width, height);
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.radius += 2.6;
      r.alpha *= 0.955;

      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(163, 230, 53, ${r.alpha.toFixed(3)})`;
      ctx.lineWidth = r.lineWidth;
      ctx.stroke();

      if (r.radius >= r.maxRadius || r.alpha <= 0.01) {
        ripples.splice(i, 1);
      }
    }
    requestAnimationFrame(animate);
  }

  animate();
})();