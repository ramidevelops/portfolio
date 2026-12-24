(function () {
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.board-tile'));
  if (!tiles.length) return;

  var lb = document.createElement('div');
  lb.className = 'lb';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Asset viewer');
  lb.innerHTML =
    '<button class="lb-btn lb-close" type="button" aria-label="Close">&times;</button>' +
    '<button class="lb-btn lb-prev" type="button" aria-label="Previous">&larr;</button>' +
    '<figure class="lb-figure"><img class="lb-img" alt="">' +
    '<figcaption class="lb-caption"><span class="lb-name"></span><span class="lb-count"></span></figcaption></figure>' +
    '<button class="lb-btn lb-next" type="button" aria-label="Next">&rarr;</button>';
  document.body.appendChild(lb);

  var img = lb.querySelector('.lb-img');
  var nameEl = lb.querySelector('.lb-name');
  var countEl = lb.querySelector('.lb-count');
  var closeBtn = lb.querySelector('.lb-close');
  var prevBtn = lb.querySelector('.lb-prev');
  var nextBtn = lb.querySelector('.lb-next');
  var current = -1;
  var lastFocus = null;

  function show(i) {
    current = (i + tiles.length) % tiles.length;
    var t = tiles[current];
    var thumb = t.querySelector('img');
    img.src = thumb.currentSrc || thumb.src;
    img.alt = thumb.alt;
    nameEl.textContent = t.dataset.caption || '';
    countEl.textContent = (current + 1) + ' / ' + tiles.length;
    var idx = current;
    var full = new Image();
    full.onload = function () { if (idx === current) img.src = full.src; };
    full.src = t.dataset.full;
    [1, -1].forEach(function (d) {
      var n = tiles[(current + d + tiles.length) % tiles.length];
      new Image().src = n.dataset.full;
    });
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function close() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    current = -1;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  tiles.forEach(function (t, i) {
    t.addEventListener('click', function () { open(i); });
  });
  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', function () { show(current - 1); });
  nextBtn.addEventListener('click', function () { show(current + 1); });
  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.classList.contains('lb-figure')) close();
  });

  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') { close(); }
    else if (e.key === 'ArrowRight') { show(current + 1); }
    else if (e.key === 'ArrowLeft') { show(current - 1); }
    else if (e.key === 'Tab') {
      var f = [closeBtn, prevBtn, nextBtn];
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  var sx = null;
  lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    sx = null;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  });
})();
