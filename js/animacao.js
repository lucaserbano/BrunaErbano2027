/* Início, seção 2: a valva aórtica se abre, vira o símbolo e a barra central abre e fecha.
   Guiada pela rolagem. O desenho da valva vem de js/site.js; a duração (2 telas) está em .animacao, no CSS. */
(function () {
  var cena = document.getElementById('animacao');
  if (!cena || !window.VALVA || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* Ajustes aprovados. As fases são pesos: cada uma ocupa a sua parte da rolagem. */
  var SUAVIZACAO = 180;  /* ms que a cena leva para alcançar a rolagem; maior = mais macio */
  var INICIO = 4;        /* valva parada no começo */
  var VALVA_ABRE = 22;
  var VIRA = 15;         /* valva vira símbolo */
  var CICLO = 35;        /* símbolo abre e fecha */
  var FIM = 4;           /* símbolo parado no fim */
  var VEZES = 3;         /* quantas vezes a barra central fecha */
  var ABERTO = 15, FECHADO = 60.04;  /* largura de cada metade da barra central (manual, 04.13) */
  var TOTAL = INICIO + VALVA_ABRE + VIRA + CICLO + FIM;

  /* ---------- geometria, no quadro da valva (255,16 de lado) ---------- */
  var CX = 127.58, CY = 127.575, R = 127.57, E = 255.16 / 137.24;
  function sim(x, y) { return [CX + (x - 68.62) * E, CY + (y - 68.62) * E]; }  /* medida do símbolo neste quadro */
  function noArco(g) { return [CX + R * Math.cos(g), CY + R * Math.sin(g)]; }
  function arco(a, b) { return function (t) { return noArco(a + (b - a) * t); }; }
  function reta(a, b) { return function (t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }; }
  function curva(a, n) {
    return function (t) {
      var u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      return [k[0] * a[0] + k[1] * n[0] + k[2] * n[2] + k[3] * n[4], k[0] * a[1] + k[1] * n[1] + k[2] * n[3] + k[3] * n[5]];
    };
  }
  /* contorno do folheto aberto: um arco e duas curvas */
  function contorno(i) {
    var n = VALVA.folheto(i, 1).match(/-?\d+\.\d+/g).map(Number), fim = [n[4], n[5]], meio = [n[10], n[11]];
    var a = Math.atan2(n[1] - CY, n[0] - CX), b = Math.atan2(fim[1] - CY, fim[0] - CX);
    if (b < a) b += 2 * Math.PI;
    return { a: a, b: b, meio: meio, c1: curva(fim, n.slice(6, 12)), c2: curva(meio, n.slice(12, 18)) };
  }

  /* Cada trecho liga um pedaço do contorno da valva a uma aresta do símbolo: [curva, de, até, canto, canto].
     Resultado, ponto a ponto: x, y e o deslocamento até o destino. */
  function peca(trechos) {
    var pts = [];
    trechos.forEach(function (s) {
      for (var k = 0; k < 14; k++) {
        var t = k / 14, o = s[0](s[1] + (s[2] - s[1]) * t), d = reta(s[3], s[4])(t);
        pts.push([o[0], o[1], d[0] - o[0], d[1] - o[1]]);
      }
    });
    return pts;
  }
  /* lado esquerdo; a ordem inverte para manter o sentido do preenchimento */
  function espelho(pts) { return pts.map(function (q) { return [2 * CX - q[0], q[1], -q[2], q[3]]; }).reverse(); }

  var PECAS = (function () {
    var d = contorno(0), b = contorno(1), g = (d.a + d.b) / 2, corte = noArco(g);
    var a1 = arco(d.a, g), a2 = arco(g, d.b), ab = arco(b.a, b.b);
    var x = 137.24 - ABERTO, eixo = 67.6;  /* as metades se sobrepõem um pouco no eixo, para fechar sem emenda */
    /* no começo a barra avança meio ponto sobre a peça de cima: o folheto se divide sem linha aparente */
    var nx = Math.sin(g) * .6, ny = -Math.cos(g) * .6;
    var c1 = [d.meio[0] + nx, d.meio[1] + ny], c2 = [corte[0] + nx, corte[1] + ny];
    /* folhetos de cima: metade da haste e da barra superior, e metade da barra central */
    var topo = peca([
      [a1, 0, .1, sim(eixo, 0), sim(77.2, 0)], [a1, .1, .38, sim(77.2, 0), sim(77.2, 31.09)], [a1, .38, 1, sim(77.2, 31.09), sim(137.24, 31.09)],
      [reta(corte, d.meio), 0, 1, sim(137.24, 31.09), sim(137.24, 46.1)],
      [d.c2, 0, .62, sim(137.24, 46.1), sim(eixo, 46.1)], [d.c2, .62, 1, sim(eixo, 46.1), sim(eixo, 0)]]);
    var barra = peca([
      [a2, 0, 1, sim(137.24, 61.11), sim(137.24, 76.12)], [d.c1, 0, .5, sim(137.24, 76.12), sim(x, 76.12)],
      [d.c1, .5, 1, sim(x, 76.12), sim(x, 61.11)], [reta(c1, c2), 0, 1, sim(x, 61.11), sim(137.24, 61.11)]]);
    /* folheto de baixo: haste e barra inferior */
    var base = peca([
      [ab, 0, .07, sim(137.24, 91.13), sim(137.24, 106.14)], [ab, .07, .36, sim(137.24, 106.14), sim(77.2, 106.14)], [ab, .36, .45, sim(77.2, 106.14), sim(77.2, 137.24)],
      [ab, .45, .55, sim(77.2, 137.24), sim(60.04, 137.24)], [ab, .55, .64, sim(60.04, 137.24), sim(60.04, 106.14)], [ab, .64, .93, sim(60.04, 106.14), sim(0, 106.14)],
      [ab, .93, 1, sim(0, 106.14), sim(0, 91.13)], [b.c1, 0, 1, sim(0, 91.13), sim(68.62, 91.13)], [b.c2, 0, 1, sim(68.62, 91.13), sim(137.24, 91.13)]]);
    return [topo, espelho(topo), barra, espelho(barra), base];
  })();

  function poligono(l) { return 'M' + l.map(function (c) { var q = sim(c[0], c[1]); return q[0].toFixed(2) + ',' + q[1].toFixed(2); }).join('L') + 'Z'; }
  var HASTES = poligono([[137.24, 91.13], [137.24, 106.14], [77.2, 106.14], [77.2, 137.24], [60.04, 137.24], [60.04, 106.14], [0, 106.14], [0, 91.13]]) +
    poligono([[137.24, 31.09], [137.24, 46.1], [0, 46.1], [0, 31.09], [60.04, 31.09], [60.04, 0], [77.2, 0], [77.2, 31.09]]);
  function simbolo(w) {
    return HASTES + poligono([[137.24 - w, 61.11], [137.24, 61.11], [137.24, 76.12], [137.24 - w, 76.12]]) + poligono([[0, 61.11], [w, 61.11], [w, 76.12], [0, 76.12]]);
  }

  /* ---------- linha do tempo: desenho em p, de 0 (valva fechada) a 1 (símbolo) ---------- */
  function suave(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function quadro(p) {
    var x = Math.max(0, p * TOTAL - INICIO), t;
    if (x < VALVA_ABRE) {
      t = suave(x / VALVA_ABRE);
      return VALVA.folheto(0, t) + VALVA.folheto(1, t) + VALVA.folheto(2, t);
    }
    x -= VALVA_ABRE;
    if (x < VIRA) {
      t = suave(x / VIRA);
      return PECAS.map(function (l) {
        return 'M' + l.map(function (q) { return (q[0] + q[2] * t).toFixed(2) + ',' + (q[1] + q[3] * t).toFixed(2); }).join('L') + 'Z';
      }).join('');
    }
    /* o símbolo chega aberto e termina fechado */
    var meios = 2 * VEZES - 1, y = Math.min(1, (x - VIRA) / CICLO) * meios, k = Math.min(meios - 1, Math.floor(y));
    t = suave(y - k);
    return simbolo(ABERTO + (FECHADO - ABERTO) * (k % 2 ? 1 - t : t));
  }

  /* ---------- rolagem: a cena persegue a posição da página ----------
     A conta usa o tempo real entre quadros, então 60 e 120 Hz dão o mesmo movimento. */
  var forma = cena.querySelector('path'), atual = 0, antes = 0, laco = 0, visivel = false;
  function alvo() {
    var r = cena.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  }
  function pinta() { forma.setAttribute('d', quadro(atual)); }
  function passo(agora) {
    var a = alvo(), dt = Math.min(64, Math.max(0, agora - antes));
    antes = agora;
    atual += (a - atual) * (1 - Math.exp(-dt / SUAVIZACAO));
    if (Math.abs(a - atual) < .0002) atual = a;
    pinta();
    laco = visivel && atual !== a ? requestAnimationFrame(passo) : 0;
  }
  function acorda() {
    if (laco || !visivel) return;
    antes = performance.now();
    laco = requestAnimationFrame(passo);
  }
  addEventListener('scroll', acorda, { passive: true });
  addEventListener('resize', acorda);
  new IntersectionObserver(function (e) {
    visivel = e[e.length - 1].isIntersecting;
    if (!visivel) { atual = alvo(); pinta(); }  /* fora da tela, já deixa no ponto certo */
    acorda();
  }).observe(cena);
  atual = alvo();
  pinta();
})();
