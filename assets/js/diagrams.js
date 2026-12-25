/* Desenha os diagramas Mermaid das páginas de projeto (_includes/project/diagram.html).
   A biblioteca só é baixada quando o primeiro diagrama se aproxima da tela.
   Se o download falhar, o código do diagrama continua visível como texto. */
(function () {
  var SRC = 'https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.min.js';
  var SRI = 'sha384-EOXBFmc3gx5mb+vn0vPvvGqACToJD24hhacX5Yx+8NUUQrHIle/Qi5Bg9o3zKwW2';
  var MIN_SCALE = 0.74; // abaixo disso o texto fica pequeno: o diagrama passa a rolar na horizontal

  var sources = Array.prototype.slice.call(document.querySelectorAll('[data-diagram]'));
  if (!sources.length) return;

  var FONT = '"JetBrains Mono", monospace';
  var CONFIG = {
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    fontFamily: FONT,
    themeVariables: {
      darkMode: true,
      fontFamily: FONT,
      fontSize: '14px',
      background: '#0b0f15',
      primaryColor: '#141c26',
      primaryTextColor: '#F2F0EB',
      primaryBorderColor: '#C5A059',
      secondaryColor: '#1d2a24',
      tertiaryColor: '#0f151d',
      lineColor: '#C5A059',
      textColor: '#F2F0EB',
      clusterBkg: 'rgba(255,255,255,0.03)',
      clusterBorder: '#5c5236',
      titleColor: '#F4E0A5',
      edgeLabelBackground: '#0b0f15',
      actorBkg: '#141c26',
      actorBorder: '#C5A059',
      actorTextColor: '#F2F0EB',
      actorLineColor: '#5c5236',
      signalColor: '#C5A059',
      signalTextColor: '#F2F0EB',
      labelBoxBkgColor: '#1f1908',
      labelBoxBorderColor: '#C5A059',
      labelTextColor: '#F4E0A5',
      loopTextColor: '#F4E0A5',
      noteBkgColor: '#1f1908',
      noteTextColor: '#F4E0A5',
      noteBorderColor: '#C5A059',
      attributeBackgroundColorOdd: '#101720',
      attributeBackgroundColorEven: '#141c26'
    },
    flowchart: { useMaxWidth: false, curve: 'basis', nodeSpacing: 32, rankSpacing: 40, padding: 12 },
    sequence: { useMaxWidth: false, actorMargin: 28, width: 128, wrap: true },
    state: { useMaxWidth: false },
    er: { useMaxWidth: false }
  };

  // Janela "Ampliar diagrama"
  var dialog = document.getElementById('diagram-dialog');
  if (dialog) {
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
    });
  }
  function enlarge(svg, width, label) {
    var copy = svg.cloneNode(true);
    copy.style.width = copy.style.minWidth = copy.style.maxWidth = Math.round(width * 1.25) + 'px';
    dialog.querySelector('#diagram-dialog-title').textContent = label;
    dialog.querySelector('.diagram-dialog-canvas').replaceChildren(copy);
    dialog.showModal();
  }

  function load() {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = SRC;
      s.integrity = SRI;
      s.crossOrigin = 'anonymous';
      s.onload = function () { resolve(window.mermaid); };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function draw(mermaid, pre, i) {
    return mermaid.render('diagrama-' + i, pre.textContent.trim()).then(function (out) {
      var box = document.createElement('div');
      box.className = 'diagram-svg';
      box.innerHTML = out.svg;
      var svg = box.querySelector('svg');
      var width = svg.viewBox.baseVal.width;
      svg.removeAttribute('height');
      svg.setAttribute('aria-hidden', 'true'); // a legenda da figura já descreve o diagrama
      svg.style.width = '100%';
      svg.style.maxWidth = width + 'px';
      svg.style.minWidth = Math.round(width * MIN_SCALE) + 'px';
      pre.replaceWith(box);
      var canvas = box.parentNode;
      var fig = canvas.closest('figure');
      var btn = fig.querySelector('.diagram-open');
      if (dialog && dialog.showModal && btn) {
        btn.hidden = false;
        btn.addEventListener('click', function () { enlarge(svg, width, canvas.getAttribute('aria-label')); });
      }
      var check = function () { canvas.classList.toggle('is-scrollable', canvas.scrollWidth > canvas.clientWidth + 1); };
      check();
      window.addEventListener('resize', check);
    });
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    // Mede o texto só depois que as fontes carregaram; senão as caixas saem com o tamanho errado.
    var fonts = document.fonts ? document.fonts.load('14px "JetBrains Mono"').catch(function () {}) : Promise.resolve();
    Promise.all([load(), fonts]).then(function (r) {
      var mermaid = r[0];
      mermaid.initialize(CONFIG);
      return sources.reduce(function (chain, pre, i) {
        return chain.then(function () { return draw(mermaid, pre, i); }).catch(function (e) {
          console.error('Diagrama ' + (i + 1) + ' não pôde ser desenhado:', e);
        });
      }, Promise.resolve());
    }).catch(function () { /* sem a biblioteca, fica o código em texto */ });
  }

  if (!('IntersectionObserver' in window)) { start(); return; }
  var io = new IntersectionObserver(function (entries) {
    if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); start(); }
  }, { rootMargin: '600px 0px' });
  sources.forEach(function (el) { io.observe(el); });
})();
