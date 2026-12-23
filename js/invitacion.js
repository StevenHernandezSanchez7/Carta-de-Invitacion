window.crearInvitacion = function crearInvitacion() {
  var MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  var SEMANA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  var FORMAS = { vertical: 0.75, cuadrada: 1, horizontal: 1.333 };

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function u(n) { return 'calc(var(--u)*' + (Math.round(n * 100) / 100) + ')'; }
  function partesFecha(f) {
    var p = String(f || '').split('-').map(Number);
    if (p.length === 3 && p[0] && p[1] && p[2]) return { a: p[0], m: p[1] - 1, d: p[2] };
    var h = new Date();
    return { a: h.getFullYear(), m: h.getMonth(), d: h.getDate() };
  }
  function instante(datos) {
    var f = partesFecha(datos.fecha), h = String(datos.hora || '00:00').split(':').map(Number);
    var desfase = typeof datos.desfase === 'number' ? datos.desfase : new Date(f.a, f.m, f.d, h[0], h[1]).getTimezoneOffset();
    return Date.UTC(f.a, f.m, f.d, h[0] || 0, h[1] || 0) + desfase * 60000;
  }
  function hora12(h) {
    if (!h) return '';
    var p = String(h).split(':').map(Number);
    return ((p[0] % 12) || 12) + ':' + (p[1] < 10 ? '0' : '') + p[1] + (p[0] < 12 ? ' AM' : ' PM');
  }
  function enlaceSeguro(t) {
    t = String(t || '').trim();
    if (/^https?:\/\//i.test(t)) return t;
    if (/^[\w-]+(\.[\w-]+)+([\/?#]|$)/.test(t)) return 'https://' + t;
    return '';
  }
  function abrir(url) {
    var a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }
  function dos(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- números y letras "globo metálico" ---------- */
  function desenfocar(src, W, H, r) {
    var out = new Float32Array(src.length), tmp = new Float32Array(src.length), x, y, s, n = 2 * r + 1;
    for (y = 0; y < H; y++) {
      s = 0;
      for (x = -r; x <= r; x++) s += src[y * W + Math.min(W - 1, Math.max(0, x))];
      for (x = 0; x < W; x++) {
        tmp[y * W + x] = s / n;
        s += src[y * W + Math.min(W - 1, x + r + 1)] - src[y * W + Math.max(0, x - r)];
      }
    }
    for (x = 0; x < W; x++) {
      s = 0;
      for (y = -r; y <= r; y++) s += tmp[Math.min(H - 1, Math.max(0, y)) * W + x];
      for (y = 0; y < H; y++) {
        out[y * W + x] = s / n;
        s += tmp[Math.min(H - 1, y + r + 1) * W + x] - tmp[Math.max(0, y - r) * W + x];
      }
    }
    return out;
  }
  var TONOS = [[0, 58, 66, 86], [.16, 150, 162, 186], [.34, 252, 253, 255], [.47, 196, 204, 220], [.53, 72, 80, 104], [.66, 142, 150, 176], [.8, 255, 255, 255], [1, 118, 126, 150]];
  function reflejo(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    for (var i = 1; i < TONOS.length; i++) if (t <= TONOS[i][0]) {
      var a = TONOS[i - 1], b = TONOS[i], k = (t - a[0]) / (b[0] - a[0]);
      return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k];
    }
    return [118, 126, 150];
  }
  function cromo(lienzo, texto, tinte) {
    var cuerpo = 300, x = lienzo.getContext('2d');
    var fuente = cuerpo + "px 'YGlobo', 'Arial Black', sans-serif";
    x.font = fuente;
    var W = Math.min(1500, Math.ceil(x.measureText(texto).width + 70 + texto.length * 8)), H = Math.round(cuerpo * 1.2);
    lienzo.width = W; lienzo.height = H;
    x.font = fuente; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = 12;
    if ('letterSpacing' in x) { x.letterSpacing = '8px'; W = lienzo.width; }
    x.strokeText(texto, W / 2, H * .5, W - 50); x.fillText(texto, W / 2, H * .5, W - 50);
    var img = x.getImageData(0, 0, W, H), d = img.data, n = W * H, m = new Float32Array(n), i;
    for (i = 0; i < n; i++) m[i] = d[i * 4 + 3] / 255;
    var h = desenfocar(desenfocar(desenfocar(m, W, H, 9), W, H, 9), W, H, 7);
    for (i = 0; i < n; i++) h[i] = Math.sqrt(Math.max(0, h[i] * m[i]));
    h = desenfocar(h, W, H, 3);
    for (var py = 0; py < H; py++) for (var px = 0; px < W; px++) {
      i = py * W + px;
      if (!m[i]) continue;
      var nx = -(h[py * W + Math.min(W - 1, px + 2)] - h[py * W + Math.max(0, px - 2)]) * 7;
      var ny = -(h[Math.min(H - 1, py + 2) * W + px] - h[Math.max(0, py - 2) * W + px]) * 7;
      var l = Math.sqrt(nx * nx + ny * ny + 1); nx /= l; ny /= l; var nz = 1 / l;
      var ry = 2 * nz * ny, rx = 2 * nz * nx;
      var c = reflejo(.5 + ry * .46 + .13 * Math.sin(py / H * 9 + px / 70) + rx * .1);
      var luz = Math.max(0, rx * -.45 + ry * -.62 + (2 * nz * nz - 1) * .64);
      var brillo = Math.pow(luz, 28) * 255;
      var borde = nz < .45 ? .55 + nz : 1;
      for (var k = 0; k < 3; k++) {
        var v = c[k] * borde;
        if (tinte) v = v * (tinte[k] / 255) + Math.max(0, v - 200) * 1.6;
        d[i * 4 + k] = Math.min(255, v + brillo);
      }
    }
    x.putImageData(img, 0, 0);
  }

  function render(raiz, datos, recursos, opciones) {
    opciones = opciones || {};
    var editar = !!opciones.editar, fotos = datos.fotos || {}, limpiezas = [];
    var assets = recursos.assets;
    var f = partesFecha(datos.fecha), fecha = new Date(f.a, f.m, f.d);
    var audio = null;

    function chispas(lista) {
      return lista.map(function (p, k) {
        return '<span class="chispa" aria-hidden="true" style="left:' + u(p[0]) + ';top:' + u(p[1]) + ';font-size:' + u(p[2]) + ';animation-delay:' + (k * .37 % 1.6) + 's">✦</span>';
      }).join('');
    }
    function hueco(id, proporcion) {
      var a = fotos[id] || {}, url = recursos.fotos[id];
      var x = a.x == null ? 50 : +a.x, y = a.y == null ? 50 : +a.y, z = +a.z || 1;
      var est = url ? 'object-position:' + x + '% ' + y + '%;transform-origin:' + x + '% ' + y + '%;transform:scale(' + z + ')' : '';
      var src = url || muestra(id);
      return '<div class="hueco" data-slot="' + esc(id) + '"' + (proporcion ? ' style="aspect-ratio:' + proporcion + '"' : '') + '>' +
        '<img src="' + esc(src) + '" alt="Foto de ' + esc(datos.nombre) + '" style="' + est + '">' +
        (editar ? '<button type="button" class="cambiar" data-editar="' + esc(id) + '"><span>📷 ' + (url ? 'Ajustar foto' : 'Poner foto') + '</span></button>' : '') + '</div>';
    }
    function muestra(id) {
      var tonos = ['#ff8cc8', '#8ce9ea', '#c9a6ff', '#fff08a'];
      var n = 0; for (var i = 0; i < id.length; i++) n += id.charCodeAt(i);
      var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice"><rect width="300" height="300" fill="' + tonos[n % 4] + '"/><circle cx="150" cy="120" r="46" fill="#fff"/><path d="M68 262c8-100 156-100 164 0z" fill="#fff"/><text x="42" y="70" font-size="34" fill="#fff">✦</text><text x="236" y="110" font-size="44" fill="#fff">♥</text></svg>';
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    }
    function lienzo(clase, texto, tinte) {
      return '<div class="' + clase + '"><canvas class="cromo" role="img" aria-label="' + esc(texto) + '" data-cromo="' + esc(texto) + '"' + (tinte ? ' data-tinte="' + tinte + '"' : '') + '></canvas></div>';
    }
    function seccion(id, clases, html) {
      return '<section class="sec ' + clases + '" data-sec="' + id + '">' + (id !== 'portada' ? '<div class="rasgado"></div>' : '') + html + '</section>';
    }

    /* portada */
    var portada = seccion('portada', 'portada f-rosa',
      '<div class="cebra-top"></div>' + chispas([[24, 33, 5], [70, 26, 3.5], [8, 80, 4], [91, 90, 5], [33, 133, 3], [78, 130, 4]]) +
      '<div class="contenido">' +
      '<p class="t-mis">' + esc(datos.frase) + '</p>' +
      lienzo('edad', String(datos.edad)) +
      '<h1 class="nombre">' + esc(datos.nombre) + '</h1>' +
      '<p class="sub">' + esc(datos.subtitulo) + '</p>' +
      '<div class="banda" aria-hidden="true">' + esc((datos.banda + ' ✦ ').repeat(4)) + '</div>' +
      '<button type="button" class="abrir">' + esc(datos.textoBoton) + '</button>' +
      (recursos.musica ? '<label class="con-musica"><input type="checkbox" class="chk-musica" checked> Abrir con música ♫</label>' : '') +
      '</div>');

    /* cámara */
    var camara = seccion('camara', 'camara f-galaxia despues revelar',
      chispas([[10, 14, 4], [88, 10, 5], [6, 60, 3], [93, 100, 4]]) +
      '<div class="contenido">' + lienzo('anio', String(f.a)) +
      '<div class="aparato"><img src="' + esc(assets['camara-sony']) + '" alt="Cámara digital rosa">' +
      '<div class="pantalla-cam">' + hueco('camara') +
      '<p class="keep">' + esc(datos.tituloCamara) + '</p>' +
      '<p class="de-quien">' + esc(datos.textoCamara) + '</p>' +
      '<p class="sello">' + dos(f.d) + ' ' + dos(f.m + 1) + " '" + String(f.a).slice(2) + '</p>' +
      '<div class="flash"></div></div>' +
      '<button type="button" class="disparo" aria-label="Tomar foto: cambia la imagen de la pantalla"></button></div>' +
      '<p class="pista">toca el botón redondo 📸</p>' +
      '<div class="recorte-fecha"><p class="dia-largo">' + SEMANA[fecha.getDay()] + ' ' + f.d + ' de ' + MESES[f.m].toLowerCase() + '</p>' +
      '<p class="hora">' + hora12(datos.hora) + (datos.horaFin ? ' – ' + hora12(datos.horaFin) : '') + '</p></div></div>');

    /* iPod */
    var ipod = seccion('ipod', 'reproductor f-rosa despues revelar',
      chispas([[8, 20, 5], [92, 62, 4], [7, 100, 3.5], [88, 128, 5]]) +
      '<div class="contenido"><h2 class="titulo">' + esc(datos.tituloIpod) + '</h2>' +
      '<div class="ipod"><img src="' + esc(assets[datos.ipod] || assets['ipod-turquesa']) + '" alt="Reproductor de música">' +
      '<div class="lcd" aria-live="off"><header><span class="estado-mus">♫ Pausa</span><span>▮▮▮</span></header>' +
      '<div class="vista v-cuenta"></div>' +
      '<div class="vista v-info info-lcd" hidden><p>' + esc(datos.nombre) + ' · ' + esc(String(datos.edad)) + '</p><p>' + f.d + '/' + (f.m + 1) + '/' + f.a + ' ' + hora12(datos.hora) + '</p><p>' + esc(datos.lugar) + '</p></div>' +
      (recursos.musica ? '<p class="cancion">' + esc(datos.cancion) + '</p><div class="progreso"><i></i></div>' : '') + '</div>' +
      '<button type="button" class="rueda r-menu" aria-label="Menú: cambiar entre cuenta regresiva y datos"></button>' +
      '<button type="button" class="rueda r-ant" aria-label="Volver al inicio de la canción"></button>' +
      '<button type="button" class="rueda r-sig" aria-label="Adelantar 10 segundos"></button>' +
      '<button type="button" class="rueda r-play" aria-label="Reproducir o pausar"></button>' +
      '<button type="button" class="rueda r-centro" aria-label="Reproducir o pausar (botón central)"></button></div>' +
      '<p class="pista">▶ música · MENU cambia pantalla</p></div>');

    /* calendario */
    var cal = 'DLKMJVS'.split('').map(function (d) { return '<div class="dia cab">' + d + '</div>'; }).join('');
    var i, ini = new Date(f.a, f.m, 1).getDay(), tot = new Date(f.a, f.m + 1, 0).getDate();
    for (i = 0; i < ini; i++) cal += '<div></div>';
    for (i = 1; i <= tot; i++) cal += i === f.d
      ? '<div class="dia marcado" aria-current="date"><img src="' + esc(assets['corazon-leopardo']) + '" alt=""><span>' + i + '</span></div>'
      : '<div class="dia"><span>' + i + '</span></div>';
    var calendario = seccion('calendario', 'calendario f-leopardo despues revelar',
      '<div class="contenido"><div class="papel"><h2 class="mes">' + MESES[f.m] + '</h2><p class="anio-mes">✦ ' + f.a + ' ✦</p><div class="rejilla">' + cal + '</div></div></div>');

    /* mensaje, mapa y confirmación */
    var mapa = enlaceSeguro(datos.mapa) || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([datos.lugar, datos.direccion].filter(Boolean).join(', '));
    var mensaje = seccion('mensaje', 'mensaje f-galaxia despues revelar',
      chispas([[9, 12, 4], [89, 16, 3], [5, 96, 5], [94, 120, 4]]) +
      '<div class="contenido"><div class="ventana"><div class="barra-t"><span>' + esc(datos.tituloVentana) + '</span><i aria-hidden="true">✕</i></div><div class="cuerpo">' +
      '<p>' + esc(datos.mensaje) + '</p><p class="sitio">📍 ' + esc(datos.lugar) + '</p><p class="dir">' + esc(datos.direccion) + '</p>' +
      '<a class="boton b-mapa" href="' + esc(mapa) + '" target="_blank" rel="noopener">VER UBICACIÓN</a>' +
      '<button type="button" class="boton b-rsvp confirmar">CONFIRMAR POR WHATSAPP</button></div></div></div>');

    /* galería */
    var giros = [-4, 3.5, 2.5, -3, -2, 4];
    var galeria = (datos.galeria || []).length ? seccion('galeria', 'galeria f-turquesa despues',
      chispas([[6, 8, 4], [91, 24, 5], [48, 4, 3]]) +
      '<div class="contenido">' + lienzo('g-titulo', datos.tituloGaleria) + '<div class="collage">' +
      datos.galeria.map(function (g, k) {
        var a = fotos[g.id] || {};
        var prop = FORMAS[g.forma] || (recursos.fotos[g.id] && a.ar) || (k % 3 === 0 ? .8 : 1);
        return '<div class="recuerdo revelar"><figure class="marco ' + esc(g.marco || 'polaroid') + '" style="--giro:' + giros[k % 6] + 'deg">' + hueco(g.id, prop) +
          (g.pie ? '<figcaption>' + esc(g.pie) + '</figcaption>' : '') + '</figure></div>';
      }).join('') + '</div></div>') : '';

    var cierre = seccion('cierre', 'cierre f-cebra despues revelar',
      '<div class="contenido">' + lienzo('te-espero', datos.despedida, '255,70,170') +
      '<div class="tarjeta"><p>' + esc(datos.textoFinal) + '</p><button type="button" class="boton b-rsvp confirmar">¡SÍ VOY! ♥</button></div></div>');

    raiz.classList.add('y2k');
    raiz.classList.toggle('vista-final', !editar);
    raiz.classList.remove('abierta');
    ['rosa', 'turquesa', 'galaxia', 'leopardo', 'cebra'].forEach(function (n) {
      var url = assets[n === 'rosa' || n === 'turquesa' ? 'glitter-' + n : n];
      raiz.style.setProperty('--f-' + n, 'url("' + new URL(url, document.baseURI).href + '")');
    });
    function escala() { var w = raiz.clientWidth; if (w) raiz.style.setProperty('--u', (w / 100) + 'px'); }
    escala();
    if (window.ResizeObserver) { var ro = new ResizeObserver(escala); ro.observe(raiz); limpiezas.push(function () { ro.disconnect(); }); }
    else { window.addEventListener('resize', escala); limpiezas.push(function () { window.removeEventListener('resize', escala); }); }

    raiz.innerHTML = portada + camara + ipod + calendario + mensaje + galeria + cierre;

    /* stickers */
    var orden = 0;
    (datos.stickers || []).forEach(function (s) {
      var sec = raiz.querySelector('[data-sec="' + s.sec + '"]');
      var nodo = sec && nodoSticker(s, recursos);
      if (!nodo) return;
      if (s.sec === 'portada' && !editar) { nodo.firstChild.className += ' entra'; nodo.firstChild.style.setProperty('--d', (.15 + orden++ * .09) + 's'); }
      sec.appendChild(nodo);
    });
    /* La animación de entrada se quita al terminar para dar paso a la continua */
    Array.prototype.forEach.call(raiz.querySelectorAll('.entra'), function (e) {
      e.addEventListener('animationend', function (ev) { if (ev.animationName === 'y-entra') e.classList.remove('entra'); });
    });

    /* textos cromados y ajuste de tamaño */
    function pintarCromos() {
      Array.prototype.forEach.call(raiz.querySelectorAll('canvas[data-cromo]'), function (c) {
        var t = c.getAttribute('data-tinte');
        cromo(c, c.getAttribute('data-cromo'), t && t.split(',').map(Number));
      });
      Array.prototype.forEach.call(raiz.querySelectorAll('.nombre,.keep'), function (el) {
        el.style.fontSize = '';
        if (el.scrollWidth > el.clientWidth + 1) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * el.clientWidth / el.scrollWidth * .96) + 'px';
      });
    }
    var vivo = true;
    var listo = document.fonts && document.fonts.load ? Promise.all(["300px YGlobo", "20px YRetro", "20px YRevista"].map(function (x) { return document.fonts.load(x); })) : Promise.resolve();
    listo.then(function () { if (vivo) pintarCromos(); }, function () { if (vivo) pintarCromos(); });

    /* cuenta regresiva */
    var zona = raiz.querySelector('.v-cuenta'), meta = instante(datos);
    function tic() {
      var s = Math.floor((meta - Date.now()) / 1000);
      if (s <= 0) { zona.innerHTML = '<p class="hoy">' + (s > -86400 ? '¡ES HOY! 🎉' : '¡Gracias por venir! ♥') + '</p>'; return; }
      var v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
      zona.innerHTML = '<p class="faltan">FALTAN</p><div class="cuenta">' + ['días', 'horas', 'min', 'seg'].map(function (n, k) { return '<div><b>' + dos(v[k]) + '</b><small>' + n + '</small></div>'; }).join('') + '</div>';
    }
    tic();
    var id = setInterval(tic, 1000);
    limpiezas.push(function () { clearInterval(id); });

    /* música */
    var estado = raiz.querySelector('.estado-mus'), barra = raiz.querySelector('.progreso i'), flotante = null;
    function reflejar() {
      var suena = audio && !audio.paused;
      estado.textContent = suena ? '▶ Sonando' : '♫ Pausa';
      if (flotante) { flotante.textContent = suena ? '❚❚' : '♫'; flotante.setAttribute('aria-label', suena ? 'Pausar música' : 'Reproducir música'); }
    }
    function alternar() {
      if (!audio) return;
      if (audio.paused) { var p = audio.play(); if (p && p.catch) p.catch(reflejar); } else audio.pause();
    }
    if (recursos.musica) {
      audio = new Audio(); audio.loop = true; audio.preload = 'auto'; audio.src = recursos.musica;
      audio.onplay = audio.onpause = reflejar;
      audio.ontimeupdate = function () { if (barra && audio.duration) barra.style.width = (audio.currentTime / audio.duration * 100) + '%'; };
      limpiezas.push(function () { audio.pause(); audio.removeAttribute('src'); audio.load(); });
    }
    raiz.__audio = audio;
    raiz.querySelector('.r-play').onclick = raiz.querySelector('.r-centro').onclick = alternar;
    raiz.querySelector('.r-ant').onclick = function () { if (audio) audio.currentTime = 0; };
    raiz.querySelector('.r-sig').onclick = function () { if (audio && audio.duration) audio.currentTime = (audio.currentTime + 10) % audio.duration; };
    raiz.querySelector('.r-menu').onclick = function () {
      var a = raiz.querySelector('.v-cuenta'), b = raiz.querySelector('.v-info');
      a.hidden = !a.hidden; b.hidden = !a.hidden;
    };

    /* cámara: cada disparo muestra la siguiente foto disponible */
    var carrete = ['camara'].concat((datos.galeria || []).map(function (g) { return g.id; })).filter(function (k) { return recursos.fotos[k]; });
    var turno = 0;
    raiz.querySelector('.disparo').onclick = function () {
      var flash = raiz.querySelector('.flash'); flash.classList.remove('ya'); void flash.offsetWidth; flash.classList.add('ya');
      if (carrete.length < 2) return;
      turno = (turno + 1) % carrete.length;
      var k = carrete[turno], a = fotos[k] || {}, img = raiz.querySelector('.pantalla-cam .hueco img');
      var x = a.x == null ? 50 : a.x, y = a.y == null ? 50 : a.y;
      img.src = recursos.fotos[k]; img.style.objectPosition = img.style.transformOrigin = x + '% ' + y + '%'; img.style.transform = 'scale(' + (a.z || 1) + ')';
    };

    /* ventanas emergentes */
    var velo = null;
    function cerrarVelo() { if (velo) { velo.remove(); velo = null; } }
    limpiezas.push(cerrarVelo);
    function ventana(html) {
      cerrarVelo();
      velo = document.createElement('div'); velo.className = 'y2k-velo'; velo.innerHTML = html;
      velo.onclick = function (e) { if (e.target === velo || e.target.className === 'lupa') cerrarVelo(); };
      velo.onkeydown = function (e) { if (e.key === 'Escape') cerrarVelo(); };
      document.body.appendChild(velo);
      return velo;
    }
    function confirmar() {
      var form = ventana('<form role="dialog" aria-modal="true" aria-label="Confirmar asistencia"><h3>confirmar.exe</h3><div class="c">' +
        '<label>Tu nombre<input name="quien" required autocomplete="name"></label>' +
        '<label>¿Vienes?<select name="va"><option value="si">¡Obvio que sí! ♥</option><option value="no">No podré ir :(</option></select></label>' +
        '<label>¿Cuántas personas?<input name="n" type="number" min="1" max="20" value="1"></label>' +
        '<button type="submit" class="enviar">Enviar por WhatsApp</button><button type="button" class="no">Cancelar</button></div></form>').querySelector('form');
      form.querySelector('.no').onclick = cerrarVelo;
      form.onsubmit = function (e) {
        e.preventDefault();
        var el = form.elements;
        var texto = '¡Hola! Soy ' + el.quien.value.trim() + '. ' +
          (el.va.value === 'si' ? 'Confirmo mi asistencia (' + el.n.value + (el.n.value === '1' ? ' persona' : ' personas') + ')' : 'No podré asistir') +
          ' al cumple de ' + datos.nombre + ' del ' + f.d + '/' + (f.m + 1) + '/' + f.a + ' ♥';
        var tel = String(datos.whatsapp || '').replace(/\D/g, '');
        if (tel.length === 8) tel = '506' + tel;
        abrir('https://wa.me/' + tel + '?text=' + encodeURIComponent(texto));
        cerrarVelo();
      };
      form.elements.quien.focus();
    }
    Array.prototype.forEach.call(raiz.querySelectorAll('.confirmar'), function (b) { b.onclick = confirmar; });

    /* abrir la invitación */
    var observador = null;
    function revelar() {
      var els = raiz.querySelectorAll('.revelar');
      if (!window.IntersectionObserver) { Array.prototype.forEach.call(els, function (e) { e.classList.add('visto'); }); return; }
      observador = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); observador.unobserve(e.target); } });
      }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
      Array.prototype.forEach.call(els, function (e) { observador.observe(e); });
      limpiezas.push(function () { observador.disconnect(); });
    }
    function explosion(origen) {
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var r = origen.getBoundingClientRect(), signos = ['✦', '♥', '★', '✿', '♫'], colores = ['#fff', '#ff2d95', '#3fe6e8', '#fff36b', '#b9f23d'];
      for (var k = 0; k < 36; k++) (function (k) {
        var p = document.createElement('span'); p.className = 'particula'; p.textContent = signos[k % 5];
        p.style.cssText = 'left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height / 2) + 'px;color:' + colores[(k * 3) % 5];
        raiz.appendChild(p);
        var a = k / 36 * 6.283, d = 110 + (k * 47 % 170);
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          p.style.transform = 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px) rotate(' + (k * 40) + 'deg) scale(1.8)'; p.style.opacity = '0';
        }); });
        setTimeout(function () { p.remove(); }, 1100);
      })(k);
    }
    var boton = raiz.querySelector('.abrir'), pausaDesplazar = null;
    function irA() {
      var suave = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      raiz.querySelector('[data-sec="camara"]').scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' });
    }
    boton.onclick = function () {
      if (editar) return;
      var chk = raiz.querySelector('.chk-musica');
      if (raiz.classList.contains('abierta')) { irA(); return; }
      if (audio && chk && chk.checked) alternar();
      explosion(boton);
      raiz.classList.add('abierta');
      if (audio) {
        flotante = document.createElement('button'); flotante.type = 'button'; flotante.className = 'y2k-flotante';
        flotante.onclick = alternar; raiz.appendChild(flotante); reflejar();
      }
      revelar();
      pausaDesplazar = setTimeout(irA, 750);
    };
    limpiezas.push(function () { clearTimeout(pausaDesplazar); });

    if (!editar) Array.prototype.forEach.call(raiz.querySelectorAll('.recuerdo .hueco'), function (h) {
      h.onclick = function () {
        var k = h.getAttribute('data-slot');
        if (recursos.fotos[k]) ventana('<img class="lupa" alt="Foto ampliada" src="' + esc(recursos.fotos[k]) + '">');
      };
    });
    if (editar && opciones.alEditar) Array.prototype.forEach.call(raiz.querySelectorAll('[data-editar]'), function (b) {
      b.onclick = function () { opciones.alEditar(b.getAttribute('data-editar')); };
    });

    return { destruir: function () { vivo = false; limpiezas.forEach(function (fn) { fn(); }); raiz.innerHTML = ''; } };
  }

  /* Un sticker: posición (centro) y ancho en "u"; el giro va aparte de la animación */
  function nodoSticker(s, recursos) {
    var url = s.s.indexOf('u:') === 0 ? recursos.propios[s.s.slice(2)] : recursos.assets[s.s];
    if (!url) return null;
    var el = document.createElement('div');
    el.className = 'st' + (s.delante ? ' delante' : '');
    el.setAttribute('data-id', s.id);
    var interior = document.createElement('div');
    if (s.a && s.a !== 'no') interior.className = 'an-' + s.a;
    var giro = document.createElement('div');
    if (s.f) giro.className = 'flip';
    var img = document.createElement('img'); img.src = url; img.alt = ''; img.draggable = false;
    giro.appendChild(img); interior.appendChild(giro); el.appendChild(interior);
    interior.style.animationDelay = '-' + ((s.x + s.y) % 4).toFixed(1) + 's';
    colocar(el, s);
    return el;
  }
  function colocar(el, s) {
    el.style.left = u(s.x); el.style.top = u(s.y); el.style.width = u(s.w);
    el.style.transform = 'translate(-50%,-50%) rotate(' + (+s.r || 0) + 'deg)';
  }

  return { render: render, nodoSticker: nodoSticker, colocar: colocar, instante: instante, partesFecha: partesFecha, cromo: cromo };
};
