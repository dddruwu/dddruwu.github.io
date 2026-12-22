{
  const $ = (q) => document.querySelector(q);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // First screen: the line between day and night leans toward the mouse, and the letters swap colour with it.
  const hero = $('.hero');
  if (!calm && matchMedia('(hover: hover) and (min-width: 861px)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const x = e.clientX / innerWidth - 0.5;
      hero.style.setProperty('--s', `${Math.round(x * innerWidth * 0.16)}px`);
    });
    hero.addEventListener('pointerleave', () => hero.style.setProperty('--s', '0px'));
  }

  // LEANR: today's weigh-in moves a lot, the smoothed trend hardly moves.
  const past = [86.1, 86.6, 86.3, 86.4, 86.3, 86, 86.2, 86, 86.3, 86.1, 86, 85.9, 85.4, 85.5, 85.8, 85.7, 85.1, 85.3, 84.9, 85, 85.1, 85, 84.7, 85.1, 85.4, 85.3, 84.5, 85.1, 84.9];
  const px = (i) => 14 + i * 20.8;
  const py = (kg) => 238 - (kg - 82.8) * 43;
  const draw = () => {
    const all = [...past, +$('#weigh').value];
    let t = all[0];
    const line = all.map((kg) => (t += (kg - t) * 0.1));
    const last = all.length - 1;
    $('#plot').innerHTML =
      [83, 84, 85, 86, 87, 88].map((k) => `<path d="M0 ${py(k)}H640" stroke="#dcdcdc" stroke-width="1.5"/>`).join('') +
      `<path d="M${px(last)} ${py(all[last])}V${py(line[last])}" stroke="#0b0b0c" stroke-width="2.5" stroke-dasharray="4 5"/>` +
      `<polyline points="${line.map((k, i) => `${px(i)},${py(k)}`).join(' ')}" fill="none" stroke="#35c4f5" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>` +
      all.map((k, i) => `<circle cx="${px(i)}" cy="${py(k)}" r="${i === last ? 13 : 4.5}" fill="${i === last ? '#c6ff3d' : '#0b0b0c'}" stroke="#0b0b0c" stroke-width="${i === last ? 4 : 0}"/>`).join('');
    $('#scale').textContent = all[last].toFixed(1);
    $('#trend').textContent = line[last].toFixed(1);
  };
  $('#weigh').addEventListener('input', draw);
  draw();

  // Balcony rails
  $('#rails').setAttribute('d', Array.from({ length: 49 }, (_, i) => `M${i * 30} 362h5v110h-5z`).join(''));

  // Orikoma: the phone unfolds as it scrolls into view. The button takes over once pressed.
  const fold = $('#fold'), flip = $('#flip'), bell = $('.bell');
  let manual = false, open = 1;
  const setFold = (v) => {
    open = v;
    fold.style.setProperty('--o', v);
    flip.textContent = v > 0.5 ? 'Fold the phone' : 'Unfold the phone';
  };
  flip.addEventListener('click', () => {
    manual = true;
    fold.classList.add('slow');
    setFold(open > 0.5 ? 0 : 1);
  });
  const onScroll = () => {
    const b = bell.getBoundingClientRect();
    const p = (b.top + b.height / 2) / innerHeight - 0.5;
    if (Math.abs(p) < 1.2) bell.style.setProperty('--swing', `${(Math.sin(p * 5) * 13).toFixed(2)}deg`);
    if (manual) return;
    const f = fold.getBoundingClientRect();
    const seen = (innerHeight - f.top) / (innerHeight * 0.5 + f.height * 0.5);
    setFold(Math.min(1, Math.max(0, (seen - 0.45) / 0.5)));
  };
  if (!calm) {
    addEventListener('scroll', () => requestAnimationFrame(onScroll), { passive: true });
    addEventListener('resize', onScroll);
    onScroll();
  }
}
