(function () {
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Topo: fundo ao rolar e menu em telas menores */
  var topo = document.querySelector('.topo');
  var abrir = document.querySelector('.abrir');
  function rolou() { topo.classList.toggle('rolou', scrollY > 24); }
  rolou();
  addEventListener('scroll', rolou, { passive: true });
  function menu(aberto) {
    topo.classList.toggle('aberto', aberto);
    abrir.setAttribute('aria-expanded', aberto);
    abrir.textContent = aberto ? 'Fechar' : 'Menu';
  }
  abrir.addEventListener('click', function () { menu(!topo.classList.contains('aberto')); });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && topo.classList.contains('aberto')) { menu(false); abrir.focus(); }
  });
  topo.addEventListener('focusout', function (e) {
    if (e.relatedTarget && !topo.contains(e.relatedTarget)) menu(false);
  });

  /* Valva aórtica: interpola cada folheto entre fechado (0) e aberto (1).
     Os dois desenhos do manual têm a mesma estrutura de pontos. */
  var FECHADA = [
    'M129.30,0.02A127.57,127.57 0 0 1 238.91,189.86C202.37,168.77 165.84,147.68 129.30,126.58C129.30,84.39 129.30,42.21 129.30,0.02Z',
    'M237.19,192.84A127.57,127.57 0 0 1 17.97,192.84C54.51,171.75 91.04,150.66 127.58,129.56C164.12,150.66 200.65,171.75 237.19,192.84Z',
    'M16.25,189.86A127.57,127.57 0 0 1 125.86,0.02C125.86,42.21 125.86,84.39 125.86,126.58C89.32,147.68 52.79,168.77 16.25,189.86Z'];
  var ABERTA = [
    'M129.30,0.02A127.57,127.57 0 0 1 238.91,189.86C192.15,163.70 209.61,142.08 182.82,95.68C156.03,49.28 128.58,53.59 129.30,0.02Z',
    'M237.19,192.84A127.57,127.57 0 0 1 17.97,192.84C64.01,165.43 74.00,191.36 127.58,191.36C181.16,191.36 191.15,165.43 237.19,192.84Z',
    'M16.25,189.86A127.57,127.57 0 0 1 125.86,0.02C126.58,53.59 99.13,49.28 72.34,95.68C45.55,142.08 63.01,163.70 16.25,189.86Z'];
  var REPOUSO = .4; /* igual ao desenho que está no HTML */
  var NUM = /-?\d+\.\d+/g;
  function folheto(i, t) {
    var fim = ABERTA[i].match(NUM), n = 0;
    return FECHADA[i].replace(NUM, function (v) { return (+v + (fim[n++] - v) * t).toFixed(2); });
  }
  window.VALVA = { folheto: folheto };  /* usado também em js/animacao.js */
  function desenha(svg, t) {
    svg.dataset.t = t;
    svg.querySelectorAll('path').forEach(function (p, i) { p.setAttribute('d', folheto(i, t)); });
  }
  function anima(svg, alvo) {
    cancelAnimationFrame(svg.quadro);
    if (parado) return desenha(svg, alvo);
    var de = +(svg.dataset.t || REPOUSO), inicio = performance.now();
    (function passo(agora) {
      var p = Math.min(1, Math.max(0, (agora - inicio) / 520)), s = 1 - Math.pow(1 - p, 3);
      desenha(svg, de + (alvo - de) * s);
      if (p < 1) svg.quadro = requestAnimationFrame(passo);
    })(inicio);
  }
  /* abre quando a pessoa aponta para o link */
  document.querySelectorAll('.caminho').forEach(function (a) {
    var svg = a.querySelector('.valva');
    if (!svg) return;
    ['pointerenter', 'focus'].forEach(function (e) { a.addEventListener(e, function () { anima(svg, 1); }); });
    ['pointerleave', 'blur'].forEach(function (e) { a.addEventListener(e, function () { anima(svg, REPOUSO); }); });
  });
  /* abre conforme a rolagem */
  var roladas = document.querySelectorAll('.valva[data-rola]');
  if (roladas.length && !parado) {
    var pedido = false;
    var atualiza = function () {
      pedido = false;
      roladas.forEach(function (svg) {
        var r = svg.getBoundingClientRect(), meio = r.top + r.height / 2;
        if (r.bottom < -100 || r.top > innerHeight + 100) return;
        desenha(svg, Math.min(1, Math.max(0, (innerHeight * .95 - meio) / (innerHeight * .55))));
      });
    };
    addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(atualiza); } }, { passive: true });
    atualiza();
  }

  /* Passo a passo: a cor da logo em cursor avança com a rolagem */
  var trajeto = document.querySelector('.trajeto');
  if (trajeto) {
    var percorre = function () {
      var r = trajeto.getBoundingClientRect();
      var p = (innerHeight * .62 - r.top) / r.height;
      trajeto.style.setProperty('--p', (Math.min(1, Math.max(0, p)) * 100).toFixed(2) + '%');
    };
    addEventListener('scroll', percorre, { passive: true });
    addEventListener('resize', percorre);
    percorre();
  }

  /* WhatsApp: vira botão quando o número existir em js/contato.js */
  document.querySelectorAll('[data-zap]').forEach(function (el) {
    var c = (window.CONTATO || {})[el.dataset.zap];
    if (!c || !c.numero) return;
    var a = document.createElement('a');
    a.className = 'botao botao-safira';
    a.href = 'https://wa.me/' + c.numero + '?text=' + encodeURIComponent(c.mensagem);
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = el.dataset.rotulo;
    a.setAttribute('aria-label', el.dataset.rotulo + ': conversar no WhatsApp');
    el.replaceWith(a);
  });
})();
