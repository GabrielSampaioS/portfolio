/* Setas e contador do carrossel (.carousel). A rolagem e o encaixe são do próprio navegador (CSS scroll-snap). */
(function () {
  document.querySelectorAll('[data-carousel-nav]').forEach(function (nav) {
    var track = document.getElementById(nav.getAttribute('data-carousel-nav'));
    if (!track || !track.children.length) return;
    var items = track.children;
    var count = nav.querySelector('[data-count]');
    var buttons = nav.querySelectorAll('button');
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)');

    function step() { return items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth; }
    function visible() { return Math.max(1, Math.round(track.clientWidth / step())); }

    function update() {
      var max = track.scrollWidth - track.clientWidth;
      var first = Math.min(Math.round(track.scrollLeft / step()) + 1, items.length - visible() + 1);
      var last = first + visible() - 1;
      count.textContent = (last > first ? first + '–' + last : first) + ' / ' + items.length;
      buttons[0].disabled = track.scrollLeft <= 2;
      buttons[1].disabled = track.scrollLeft >= max - 2;
      nav.hidden = max <= 2;
    }

    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        track.scrollBy({ left: Number(b.getAttribute('data-dir')) * step() * visible(), behavior: calm.matches ? 'auto' : 'smooth' });
      });
    });

    var ticking = false;
    function queue() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { ticking = false; update(); });
    }
    track.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();
  });
})();
