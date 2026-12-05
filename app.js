/* ==========================================================
   Fútbol Store · lógica de la tienda
   Productos, filtros, carro de compras y envío del pedido
   ========================================================== */
'use strict';

/* ---------- Datos de la tienda (cámbialos aquí) ---------- */
const CONF = {
  wsp: '51934081336',
  tel: '934 081 336',
  tel2: '912 376 652'
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const soles = n => 'S/ ' + n.toFixed(2);
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const CATS = [
  ['medias', 'Medias'],
  ['polos', 'Polos'],
  ['shorts', 'Shorts'],
  ['cintas', 'Cintas'],
  ['precortadas', 'Medias pre cortadas'],
  ['canilleras', 'Canilleras cortas'],
  ['zapatillas', 'Zapatillas']
];
const icono = n => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const CON_TALLA = { polos: 1, shorts: 1 };
const TALLAS = ['S', 'M', 'L', 'XL'];

/* ---------- Dibujos SVG de los productos ---------- */
let nClip = 0;
const clip = (d, x) => {
  nClip++;
  return `<defs><clipPath id="c${nClip}"><path d="${d}"/></clipPath></defs><g clip-path="url(#c${nClip})">${x}</g><path d="${d}" fill="none" stroke="#0003"/>`;
};
const wrap = s => `<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
const fondo = a => `<rect width="100" height="100" fill="${a}"/>`;

const SH = 'M30 14L12 26L20 42L28 38V86H72V38L80 42L88 26L70 14Q50 26 30 14Z';
const polo = (a, b, d) => {
  const x = ['',
    [0, 1, 2, 3, 4, 5].map(i => `<rect x="${12 + i * 14}" width="7" height="100" fill="${b}"/>`).join(''),
    `<rect y="44" width="100" height="14" fill="${b}"/>`,
    `<rect width="28" y="24" height="4" fill="${b}"/><rect width="28" y="31" height="4" fill="${b}"/><rect x="72" width="28" y="24" height="4" fill="${b}"/><rect x="72" width="28" y="31" height="4" fill="${b}"/>`,
    `<polygon points="28,90 28,68 72,34 72,56" fill="${b}"/>`][d];
  return clip(SH, fondo(a) + x) + `<path d="M30 14Q50 26 70 14L64 11Q50 19 36 11Z" fill="${b}" stroke="#0003"/>`;
};

const SP = 'M22 18H78L86 78H54L50 50L46 78H14Z';
const short = (a, b) => clip(SP, fondo(a) + `<rect y="18" width="100" height="8" fill="${b}"/>`);

const media = (a, b, alta) => {
  const t = alta ? 6 : 34;
  const d = `M34 ${t}H62V58L84 70Q95 77 90 88H44Q34 88 34 78Z`;
  return clip(d, fondo(a) + `<rect x="34" y="${t}" width="30" height="10" fill="${b}"/>` + (alta ? `<rect x="34" y="${t + 16}" width="30" height="5" fill="${b}"/>` : ''));
};

const manga = (a, b) => `<rect x="32" y="8" width="36" height="84" rx="12" fill="${a}" stroke="#0003"/><rect x="32" y="8" width="36" height="16" rx="8" fill="${b}"/>`;

const KD = 'M36 10H64Q70 10 70 18L66 78Q64 90 50 90Q36 90 34 78L30 18Q30 10 36 10Z';
const cani = (a, b, d) => clip(KD, fondo(a) + ['',
  `<rect x="45" width="10" height="100" fill="${b}"/>`,
  [0, 1, 2].map(i => [0, 1, 2, 3].map(j => `<circle cx="${42 + i * 8}" cy="${22 + j * 16}" r="2.5" fill="${b}"/>`).join('')).join('')][d]);

const cinta = a => `<circle cx="50" cy="50" r="34" fill="${a}" stroke="#0003"/><circle cx="50" cy="50" r="15" fill="#fff" stroke="#0003"/>`;
const DIBUJO = { polo, short, media, manga, cani, cinta };

/* ---------- Productos: [categoría, nombre, precio S/, tipo, ...datos del dibujo] ---------- */
const P = [
  ['medias', 'Media grip corta negra', 29.9, 'media', '#111111', '#ffffff', 0],
  ['medias', 'Media corta blanca', 29.9, 'media', '#ffffff', '#198754', 0],
  ['medias', 'Media grande roja', 34.9, 'media', '#c8102e', '#ffffff', 1],
  ['medias', 'Media grande azul', 34.9, 'media', '#0d47a1', '#ffffff', 1],
  ['medias', 'Media grande verde', 34.9, 'media', '#1b8a3c', '#ffffff', 1],
  ['polos', 'Polo blanco 3 franjas', 79.9, 'polo', '#ffffff', '#111111', 3],
  ['polos', 'Polo rojo rayas verticales', 74.9, 'polo', '#c8102e', '#ffffff', 1],
  ['polos', 'Polo azul franja horizontal', 74.9, 'polo', '#0d47a1', '#ffffff', 2],
  ['polos', 'Polo verde mangas con franjas', 69.9, 'polo', '#1b8a3c', '#ffffff', 3],
  ['polos', 'Polo amarillo banda diagonal', 79.9, 'polo', '#f9c80e', '#111111', 4],
  ['polos', 'Polo negro cuello blanco', 69.9, 'polo', '#111111', '#ffffff', 0],
  ['shorts', 'Short negro con diseño', 49.9, 'short', '#111111', '#9e9e9e'],
  ['shorts', 'Short blanco', 49.9, 'short', '#ffffff', '#198754'],
  ['shorts', 'Short azul', 49.9, 'short', '#0d47a1', '#ffffff'],
  ['shorts', 'Short rojo', 49.9, 'short', '#c8102e', '#111111'],
  ['shorts', 'Short amarillo', 49.9, 'short', '#f9c80e', '#111111'],
  ['cintas', 'Cinta verde', 18.9, 'cinta', '#3cb043'],
  ['cintas', 'Cinta roja', 18.9, 'cinta', '#d62828'],
  ['cintas', 'Cinta blanca', 18.9, 'cinta', '#f5f5f5'],
  ['cintas', 'Cinta negra', 18.9, 'cinta', '#222222'],
  ['cintas', 'Cinta amarilla', 18.9, 'cinta', '#f9c80e'],
  ['cintas', 'Cinta azul', 18.9, 'cinta', '#1565c0'],
  ['precortadas', 'Media pre cortada blanca', 24.9, 'manga', '#ffffff', '#c8c8c8'],
  ['precortadas', 'Media pre cortada negra', 24.9, 'manga', '#111111', '#ffffff'],
  ['precortadas', 'Media pre cortada roja', 24.9, 'manga', '#c8102e', '#ffffff'],
  ['precortadas', 'Media pre cortada azul', 24.9, 'manga', '#0d47a1', '#ffffff'],
  ['precortadas', 'Media pre cortada amarilla', 24.9, 'manga', '#f9c80e', '#111111'],
  ['precortadas', 'Media pre cortada verde', 24.9, 'manga', '#1b8a3c', '#ffffff'],
  ['canilleras', 'Canillera corta negra', 34.9, 'cani', '#111111', '#ffffff', 0],
  ['canilleras', 'Canillera corta blanca lisa', 34.9, 'cani', '#f5f5f5', '#111111', 0],
  ['canilleras', 'Canillera corta azul con franja', 34.9, 'cani', '#0d47a1', '#ffffff', 1],
  ['canilleras', 'Canillera corta roja con puntos', 37.9, 'cani', '#c8102e', '#ffffff', 2],
  ['canilleras', 'Canillera corta verde con franja', 34.9, 'cani', '#1b8a3c', '#ffffff', 1]
];

/* Fotos reales: ponlas en la carpeta img/ con nombres como medias-1.jpg. Si no existen, se ve el dibujo. */
const EXT = '.jpg';
const contador = {};
P.forEach(p => {
  contador[p[0]] = (contador[p[0]] || 0) + 1;
  p.src = `img/${p[0]}-${contador[p[0]]}${EXT}`;
});

/* ---------- Construcción de la página ---------- */
function imagen(i) {
  const [, nom, , tipo, ...datos] = P[i];
  return `<div class="producto-img">${wrap(DIBUJO[tipo](...datos))}<img src="${P[i].src}" alt="${nom}" loading="lazy" onerror="this.remove()"></div>`;
}

function tarjeta(i) {
  const [cat, nom, precio] = P[i];
  const tallas = CON_TALLA[cat]
    ? `<label class="visually-hidden" for="t${i}">Talla de ${nom}</label><select id="t${i}" class="form-select form-select-sm">${TALLAS.map(t => `<option>${t}</option>`).join('')}</select>`
    : '';
  return `<div class="col col-prod" data-nombre="${norm(nom)}">
    <article class="producto">
      ${imagen(i)}
      <div class="producto-cuerpo">
        <h3 class="producto-nombre">${nom}</h3>
        <p class="precio">${soles(precio)}</p>
        ${tallas}
        <button type="button" class="btn btn-cancha" data-add="${i}">Agregar al carro</button>
      </div>
    </article>
  </div>`;
}

/* Aviso para categorías que todavía no tienen productos cargados */
function consulta(id, t) {
  const texto = encodeURIComponent('Hola, quiero consultar por ' + t.toLowerCase() + ': modelos, tallas y precios.');
  return `<div class="col-12 col-prod" data-nombre="${norm(t)}">
    <div class="consulta">
      <span class="mini">${icono(id)}</span>
      <div><h3>${t} de fútbol</h3><p>Escríbenos para conocer modelos, tallas y precios.</p></div>
      <a class="btn btn-cancha" href="https://wa.me/${CONF.wsp}?text=${texto}" target="_blank" rel="noopener">Consultar por WhatsApp</a>
    </div>
  </div>`;
}

function armarPagina() {
  $('#chips').innerHTML =
    `<button type="button" class="chip" data-cat="todas" aria-pressed="true">Todo</button>` +
    CATS.map(([id, t]) => `<button type="button" class="chip" data-cat="${id}" aria-pressed="false">${t}</button>`).join('');

  $('#nav').innerHTML =
    `<li class="nav-item"><a class="nav-link activo" href="#inicio">${icono('inicio')}Inicio</a></li>` +
    CATS.map(([id, t]) => `<li class="nav-item"><a class="nav-link" href="#${id}">${icono(id)}${t}</a></li>`).join('');

  /* tarjetas de acceso rápido a cada categoría */
  $('#accesos').innerHTML = CATS.map(([id, t]) => {
    const n = P.filter(p => p[0] === id).length;
    return `<a class="acceso" href="#${id}"><span class="mini">${icono(id)}</span><strong>${t}</strong><small>${n ? n + ' productos' : 'Consulta modelos'}</small></a>`;
  }).join('');

  $('#catalogo').innerHTML = CATS.map(([id, t]) => {
    const idx = P.map((p, i) => i).filter(i => P[i][0] === id);
    return `<section id="${id}" class="seccion" aria-labelledby="h-${id}">
      <h2 id="h-${id}" class="titulo-seccion">${t} <small>${idx.length ? idx.length + ' productos' : 'Consulta modelos'}</small></h2>
      <div class="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3">${idx.length ? idx.map(tarjeta).join('') : consulta(id, t)}</div>
    </section>`;
  }).join('');
}

/* ---------- Filtros y buscador ---------- */
let catActiva = 'todas';

function filtrar() {
  const q = norm($('#buscar').value.trim());
  let visibles = 0;
  $$('.seccion').forEach(sec => {
    const categoriaOk = catActiva === 'todas' || sec.id === catActiva;
    let n = 0;
    $$('.col-prod', sec).forEach(col => {
      const ok = categoriaOk && col.dataset.nombre.includes(q);
      col.hidden = !ok;
      if (ok) n++;
    });
    sec.hidden = n === 0;
    visibles += n;
  });
  $('#vacio').hidden = visibles > 0;
  $('#bloque-cats').hidden = q !== ''; /* al buscar, los resultados salen junto al buscador */
}

function elegirCategoria(id) {
  catActiva = id;
  $$('.chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.cat === id)));
  filtrar();
}

/* ---------- Carro de compras (se guarda en el celular) ---------- */
const cart = {};
const LLAVE = 'futbolstore.carro.v1';

function guardar() {
  try {
    localStorage.setItem(LLAVE, JSON.stringify(Object.values(cart).map(v => [v.i, v.t, v.q])));
  } catch (e) { /* si el navegador no deja guardar, el carro igual funciona */ }
}

function cargar() {
  try {
    JSON.parse(localStorage.getItem(LLAVE) || '[]').forEach(([i, t, q]) => {
      if (P[i] && q > 0) cart[i + '|' + t] = { i, t, q };
    });
  } catch (e) { /* carro guardado dañado: se ignora */ }
}

function lineas() {
  return Object.entries(cart)
    .filter(([, v]) => v.q > 0)
    .map(([k, v]) => ({ k, t: v.t, q: v.q, nom: P[v.i][1], pr: P[v.i][2] }));
}

function agregar(i, boton) {
  const sel = document.getElementById('t' + i);
  const t = sel ? sel.value : '';
  const k = i + '|' + t;
  cart[k] = cart[k] || { i, t, q: 0 };
  cart[k].q++;
  dibujarCarro();
  aviso(`${P[i][1]}${t ? ' (talla ' + t + ')' : ''} agregado al carro`);
  boton.textContent = '✔ Agregado';
  setTimeout(() => { boton.textContent = 'Agregar al carro'; }, 900);
}

function cambiar(k, d) {
  if (!cart[k]) return;
  cart[k].q += d;
  if (cart[k].q <= 0) delete cart[k];
  dibujarCarro();
}

function dibujarCarro() {
  elegirVendedor(false); /* si cambia el carro, se vuelve a confirmar */
  const ls = lineas();
  let total = 0, cant = 0;

  $('#lista').innerHTML = ls.map(v => {
    total += v.pr * v.q;
    cant += v.q;
    return `<li class="item-carro">
      <div>
        <div class="nombre">${v.nom}${v.t ? ' (' + v.t + ')' : ''}</div>
        <small>${soles(v.pr)} c/u · ${soles(v.pr * v.q)}</small>
      </div>
      <div class="cantidad" role="group" aria-label="Cantidad">
        <button type="button" data-chg="${v.k}" data-d="-1" aria-label="Quitar uno">−</button>
        <span>${v.q}</span>
        <button type="button" data-chg="${v.k}" data-d="1" aria-label="Agregar uno">+</button>
      </div>
    </li>`;
  }).join('') || '<li class="text-muted py-3">Tu carro está vacío. Agrega productos para armar tu pedido.</li>';

  $('#total').textContent = soles(total);
  $('#cnt').textContent = cant;
  $('#env').disabled = !cant;
  $('#vaciar').hidden = !cant;

  /* barra inferior para celulares */
  $('#barra-cant').textContent = cant + (cant === 1 ? ' producto' : ' productos');
  $('#barra-total').textContent = soles(total);
  $('#barra-carro').hidden = !cant;
  document.body.classList.toggle('con-barra', cant > 0);

  guardar();
}

function aviso(texto) {
  const cont = $('#avisos');
  const div = document.createElement('div');
  div.className = 'toast align-items-center text-white border-0';
  div.style.background = '#0e4a27';
  div.setAttribute('role', 'status');
  div.setAttribute('aria-live', 'polite');
  div.innerHTML = `<div class="d-flex"><div class="toast-body"></div><button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button></div>`;
  $('.toast-body', div).textContent = texto;
  cont.appendChild(div);
  const t = new bootstrap.Toast(div, { delay: 1800 });
  div.addEventListener('hidden.bs.toast', () => div.remove());
  t.show();
}

/* ---------- Envío del pedido: correo (FormSubmit) con respaldo por WhatsApp ---------- */
function mensaje(tipo, html) {
  $('#msg').innerHTML = `<div class="alert alert-${tipo}" role="alert">${html}</div>`;
}

/* Muestra u oculta la elección del correo del vendedor */
function elegirVendedor(ver) {
  $('#elegir').hidden = !ver;
  $('#env').hidden = ver;
}

/* Paso 1: revisar los datos y preguntar a qué vendedor va el pedido */
function enviar(ev) {
  ev.preventDefault();
  const f = $('#fp');
  if (!f.checkValidity()) { f.classList.add('was-validated'); return; }
  if (!lineas().length) return;
  $('#msg').innerHTML = '';
  elegirVendedor(true);
  $('#elegir').scrollIntoView({ block: 'nearest' });
}

/* Paso 2: enviar el pedido al correo elegido */
async function mandar(correo) {
  elegirVendedor(false);
  const f = $('#fp');
  if (!f.checkValidity()) { f.classList.add('was-validated'); return; }

  const nombre = $('#nom').value.trim();
  const cel = $('#tel').value.trim();
  const ls = lineas();
  if (!ls.length) return;

  let total = 0;
  const detalle = ls.map(v => {
    total += v.pr * v.q;
    return `${v.q} x ${v.nom}${v.t ? ' (talla ' + v.t + ')' : ''} = ${soles(v.pr * v.q)}`;
  });

  const b = $('#env');
  b.disabled = true;
  b.textContent = 'Enviando...';

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);

  try {
    const r = await fetch('https://formsubmit.co/ajax/' + correo, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        _subject: 'Nuevo pedido - ' + nombre,
        _template: 'table',
        _captcha: 'false',
        Cliente: nombre,
        Celular: cel,
        Pedido: detalle.join('\n'),
        Total: soles(total)
      })
    });
    const d = await r.json();
    if (d.success !== true && d.success !== 'true') throw new Error(d.message || 'no enviado');

    mensaje('success', '<strong>¡Pedido enviado a ' + correo + '!</strong> Te contactaremos pronto al ' + cel + '.');
    Object.keys(cart).forEach(k => delete cart[k]);
    f.reset();
    f.classList.remove('was-validated');
    dibujarCarro();
  } catch (e) {
    console.error('FormSubmit:', e);
    const texto = encodeURIComponent('Hola, quiero hacer este pedido:\n' + detalle.join('\n') + '\nTotal: ' + soles(total) + '\nNombre: ' + nombre + '\nCelular: ' + cel);
    mensaje('danger', 'No se pudo enviar el pedido por correo. <a class="alert-link" href="https://wa.me/' + CONF.wsp + '?text=' + texto + '" target="_blank" rel="noopener">Envíalo por WhatsApp</a> o llámanos al ' + CONF.tel + ' o al ' + CONF.tel2 + '.');
  } finally {
    clearTimeout(timer);
    b.textContent = 'Enviar pedido a la tienda';
    b.disabled = lineas().length === 0;
  }
}

/* ---------- Eventos ---------- */
function eventos() {
  document.addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if (add) return agregar(+add.dataset.add, add);

    const chg = e.target.closest('[data-chg]');
    if (chg) return cambiar(chg.dataset.chg, +chg.dataset.d);

    const chip = e.target.closest('.chip');
    if (chip) {
      elegirCategoria(chip.dataset.cat);
      return $('#catalogo').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    /* al ir a una sección, quitar filtros para que siempre se vea */
    const ir = e.target.closest('#nav .nav-link, .acceso');
    if (ir) {
      $('#buscar').value = '';
      elegirCategoria('todas');
      $$('#nav .nav-link').forEach(a => a.classList.toggle('activo', a.getAttribute('href') === ir.getAttribute('href')));
    }

    /* en celular, cerrar el menú al tocar un enlace */
    const enlace = e.target.closest('#nav .nav-link, #menu .btn');
    const menu = $('#menu');
    if (enlace && menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
  });

  $('#buscar').addEventListener('input', filtrar);
  $('#fp').addEventListener('submit', enviar);
  $$('.opcion-correo').forEach(b => b.addEventListener('click', () => {
    /* se revisan otra vez los datos por si se cambiaron */
    if (!$('#fp').checkValidity()) { $('#fp').classList.add('was-validated'); return elegirVendedor(false); }
    mandar(b.dataset.correo);
  }));
  $('#cancelar').addEventListener('click', () => elegirVendedor(false));
  $('#vaciar').addEventListener('click', () => {
    Object.keys(cart).forEach(k => delete cart[k]);
    dibujarCarro();
  });

  /* el celular solo acepta números y un máximo de 9 dígitos */
  $('#tel').addEventListener('input', e => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 9);
  });
}

/* ---------- Inicio ---------- */
armarPagina();
cargar();
dibujarCarro();
eventos();

if (location.protocol === 'file:') {
  mensaje('warning', 'Estás abriendo la página como archivo. Para que el correo funcione, súbela a un hosting (GitHub Pages, Netlify) o usa XAMPP.');
}
