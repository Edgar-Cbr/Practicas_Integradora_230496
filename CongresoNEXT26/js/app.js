(() => {
'use strict';
const N = window.NEXT, E = N.EVENTS, KEY = 'next26-ecv-230496-v4';
const DAYS = { 23: 'Lun 23', 24: 'Mar 24', 25: 'Mié 25', 26: 'Jue 26', 27: 'Vie 27', all: 'Todos' };
const DLONG = {
  23: 'Lunes 23 de noviembre',
  24: 'Martes 24 de noviembre',
  25: 'Miércoles 25 de noviembre',
  26: 'Jueves 26 de noviembre',
  27: 'Viernes 27 de noviembre'
};
const FILTERS = [
  ['all', 'Todas'],
  ['att', 'Asistidas'],
  ['pending', 'Por asistir'],
  ['Conferencia', 'Conferencias'],
  ['Magistral', 'Magistrales'],
  ['Taller', 'Talleres']
];
const FL = [
  ['c', 'Mi conclusión personal', '¿Qué aprendí o qué cambió en mi forma de pensar? Con mis propias palabras.'],
  ['i', 'Puntos de interés', 'Ideas, herramientas o casos que me llamaron la atención'],
  ['g', 'Mi meta personal', 'Qué voy a hacer con esto, de forma concreta']
];

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let S = {};
try { S = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

const val = (ev, k) => (S[ev.id] && k in S[ev.id]) ? S[ev.id][k] : (ev[k] || '');
const att = ev => !ev.x && (S[ev.id] && 'att' in S[ev.id] ? S[ev.id].att : !!ev.att);
const pf = k => (S.profile && k in S.profile) ? S.profile[k] : N.PROFILE[k];
const done = ev => att(ev) && FL.every(([k]) => val(ev, k).trim().length >= 20);
const nWords = ev => FL.map(([k]) => val(ev, k)).join(' ').split(/\s+/).filter(Boolean).length;
const hours = ev => ev.t + (ev.e ? ' – ' + ev.e : '');
const loc = ev => ev.place === ev.mode ? ev.mode : ev.mode + ' · ' + ev.place;
const whoT = ev => ev.who.replace(/; /g, ' · ');
const grow = t => { t.style.height = 'auto'; t.style.height = Math.max(t.scrollHeight + 4, 104) + 'px'; };
const av = ev => ev.photo
  ? `<img class="av" src="assets/img/speakers/${ev.photo}.jpg" alt="${esc(ev.who)}" loading="lazy">`
  : '<span class="av ico" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="4"/><path d="M4 21c.4-4.6 3.6-7 8-7s7.6 2.4 8 7z"/></svg></span>';

const now = new Date();
const TODAY = now.getFullYear() === 2026 && now.getMonth() === 10
  ? now.getDate()
  : (now > new Date(2026, 10, 28) ? 99 : 0);

let D = S.day || 'all';
if (D !== 'all') D = +D;
let F = S.filter || 'all';
let Q = '';
let V = [];
let openId = null;

/* audio */
const A = { on: false, fx: {} };
['hover', 'click', 'open', 'whoosh', 'done'].forEach(n => {
  const a = new Audio('assets/audio/' + n + '.wav');
  a.preload = 'auto';
  A.fx[n] = a;
});
A.amb = new Audio('assets/audio/ambient.wav');
A.amb.loop = true;
A.amb.volume = 0.22;
const sfx = (n, v = 0.3) => {
  if (!A.on) return;
  const a = A.fx[n].cloneNode();
  a.volume = v;
  a.play().catch(() => {});
};

function toast(m) {
  const t = $('#toast');
  t.textContent = m;
  t.classList.add('on');
  clearTimeout(toast.h);
  toast.h = setTimeout(() => t.classList.remove('on'), 2200);
}

/* tema y vista */
function applyTheme() {
  const light = S.theme === 'light';
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  const btn = $('#themeBtn');
  btn.setAttribute('aria-pressed', light);
  btn.querySelector('span').textContent = light ? 'Claro' : 'Oscuro';
}

function applyView() {
  const agenda = S.view === 'agenda';
  const board = $('#board');
  board.classList.toggle('view-agenda', agenda);
  board.classList.toggle('view-grid', !agenda);
  const btn = $('#viewBtn');
  btn.setAttribute('aria-pressed', agenda);
  $('#viewLabel').textContent = agenda ? 'Agenda' : 'Mosaico';
}

/* perfil */
function syncProfile() {
  $('#pfName').value = pf('name');
  $('#pfCareer').value = pf('career');
  $('#goal').value = pf('goal');
  $('#pfGoalDate').value = pf('goalDate');
  $('#heroGroup').textContent = N.PROFILE.group;
}

$('#heroSection').addEventListener('input', e => {
  const p = e.target.dataset.p;
  if (!p) return;
  (S.profile = S.profile || {})[p] = e.target.value;
  save();
});

/* métricas y pestañas */
function updateStats() {
  const attendedPast = E.filter(e => att(e) && e.day <= TODAY);
  const ready = attendedPast.filter(done).length;
  const total = attendedPast.length;
  const pct = total ? Math.round((ready / total) * 100) : 0;
  const words = attendedPast.reduce((acc, e) => acc + nWords(e), 0);

  $('#topProgressText').textContent = `${ready} / ${total} listas`;
  $('#topProgressPct').textContent = `${pct}%`;
  $('#topProgressBar').style.width = `${pct}%`;

  const circ = 2 * Math.PI * 50;
  $('#ringFg').style.strokeDashoffset = circ * (1 - pct / 100);
  $('#ringPct').textContent = `${pct}%`;
  $('#sN').textContent = ready;
  $('#sT').textContent = total;
  $('#sW').textContent = words;

  const counts = {};
  E.filter(e => att(e)).forEach(e => { counts[e.kind] = (counts[e.kind] || 0) + 1; });
  $('#catBreakdown').innerHTML = Object.entries(counts)
    .map(([k, n]) => `<span class="cat-pill"><b>${n}</b> ${esc(k)}</span>`)
    .join('');
}

function renderTabs() {
  const keys = ['23', '24', '25', '26', '27', 'all'];
  $('#days').innerHTML = keys.map(k => {
    const isAll = k === 'all';
    const dNum = isAll ? null : +k;
    const list = isAll ? E.filter(e => !e.x) : E.filter(e => e.day === dNum && !e.x);
    const attList = list.filter(att);
    const doneCnt = attList.filter(done).length;
    const active = isAll ? D === 'all' : D === dNum;
    return `<button data-d="${k}" aria-pressed="${active}"><span>${DAYS[k]}</span><span class="day-count">${doneCnt}/${attList.length || list.length}</span></button>`;
  }).join('');

  $('#filters').innerHTML = FILTERS.map(([k, label]) =>
    `<button data-f="${k}" aria-pressed="${F === k}">${label}</button>`
  ).join('');
}

function visibleEvents() {
  const q = Q.trim().toLowerCase();
  return E.filter(ev => {
    if (D !== 'all' && ev.day !== D) return false;
    if (F === 'att' && !att(ev)) return false;
    if (F === 'pending' && (att(ev) || ev.x)) return false;
    if ((F === 'Conferencia' || F === 'Magistral' || F === 'Taller') && ev.kind !== F) return false;
    if (!q) return true;
    const hay = `${ev.title} ${ev.who} ${ev.place} ${ev.kind} ${val(ev, 'c')} ${val(ev, 'i')} ${val(ev, 'g')}`.toLowerCase();
    return hay.includes(q);
  });
}

function statusMeta(ev) {
  if (ev.x) return { cls: '', label: 'Cierre' };
  const a = att(ev);
  if (!a) return { cls: 'is-skip', label: 'Por asistir' };
  if (ev.day > TODAY) return { cls: '', label: 'Pendiente' };
  if (done(ev)) return { cls: 'is-done', label: 'Lista' };
  return { cls: '', label: 'Por completar' };
}

function cardHTML(ev, i) {
  const a = att(ev);
  const st = statusMeta(ev);
  const excerpt = a && val(ev, 'c').trim()
    ? val(ev, 'c').trim()
    : (ev.x ? 'Ceremonia oficial de clausura del 2.º Congreso Internacional NEXT UTXJ 2026.' : 'Sin reflexión registrada aún. Haz clic para documentar conclusiones, puntos de interés y meta.');
  const pips = FL.map(([k]) => `<i class="${a && val(ev, k).trim().length >= 20 ? 'd' : ''}"></i>`).join('');

  return `<article class="ecard k-${esc(ev.kind)} ${st.cls}" data-id="${ev.id}" ${ev.x ? '' : 'role="button" tabindex="0"'} aria-label="${ev.x ? esc(ev.title) : 'Abrir ' + esc(ev.title)}">
    <div class="ecard-main">
      <div class="ecard-top">
        <span class="ecard-time code">[${pad(i + 1)}] · ${DAYS[ev.day]} · ${hours(ev)}</span>
        <span class="kind-badge">${esc(ev.kind)}</span>
      </div>
      <h3>${esc(ev.title)}</h3>
      <div class="speaker-row">
        ${av(ev)}
        <div class="speaker-meta">
          <strong>${esc(whoT(ev))}</strong>
          <span>${esc(loc(ev))}</span>
        </div>
      </div>
      <p class="ecard-excerpt">${esc(excerpt)}</p>
    </div>
    <div class="ecard-foot">
      <div class="pips" title="Conclusión · Puntos de interés · Meta">${ev.x ? '' : pips}</div>
      <div class="ecard-actions">
        ${ev.x ? '' : `<button type="button" class="att-toggle ${a ? 'on' : ''}" data-att="${ev.id}" title="Marcar o desmarcar asistencia">${a ? '✓ Asistí' : '+ Asistiré'}</button>`}
        <span class="status-label">${st.label}</span>
      </div>
    </div>
  </article>`;
}

function renderBoard() {
  V = visibleEvents();
  const board = $('#board');
  const dayLabel = D === 'all' ? 'Todos los días (23 al 27 de nov.)' : DLONG[D];
  $('#boardStatus').innerHTML = `<span>${esc(dayLabel)} · ${V.length} ${V.length === 1 ? 'actividad visible' : 'actividades visibles'}</span><span>Clic en una tarjeta para editar reflexión</span>`;

  if (!V.length) {
    board.innerHTML = `<div class="empty-state"><h3>Sin resultados para este filtro</h3><p>Prueba cambiando de día, limpiando la búsqueda o seleccionando "Todas".</p></div>`;
    return;
  }

  let html = '';
  let lastDay = null;
  V.forEach((ev, i) => {
    if (D === 'all' && ev.day !== lastDay) {
      lastDay = ev.day;
      html += `<div class="day-divider"><span class="code">${esc(DLONG[ev.day])}</span><i></i></div>`;
    }
    html += cardHTML(ev, i);
  });
  board.innerHTML = html;
}

const prevDone = {};
function refreshAll() {
  E.forEach(ev => {
    const d = done(ev) && ev.day <= TODAY;
    if (prevDone[ev.id] === false && d) sfx('done', 0.35);
    prevDone[ev.id] = d;
  });
  updateStats();
  renderTabs();
  renderBoard();
}

/* panel lateral */
const panel = $('#panel');
const backdrop = $('#backdrop');

function show(id) {
  const ev = E.find(x => x.id === id);
  if (!ev || ev.x) return;
  openId = id;
  sfx('open');
  const on = att(ev);
  const idx = V.findIndex(x => x.id === id);

  panel.innerHTML = `<div class="panel-head">
    <span class="code" style="color:var(--primary)">${esc(DLONG[ev.day])} · ${hours(ev)}</span>
    <button class="x code" id="px">Esc ✕</button>
  </div>
  <div class="panel-hero">${av(ev)}<div><h2>${esc(ev.title)}</h2></div></div>
  <p class="panel-sub">${esc(whoT(ev))} · ${esc(ev.kind)} · ${esc(loc(ev))}</p>
  <label class="chk-card">
    <span>Asistí a esta actividad</span>
    <input type="checkbox" id="att" ${on ? 'checked' : ''}>
  </label>
  ${ev.note && on ? `<p class="note">${esc(ev.note)}</p>` : ''}
  ${on
    ? FL.map(([k, l, h]) => {
      const txt = val(ev, k);
      const len = txt.trim().length;
      return `<div class="field-group">
        <div class="field-top">
          <label for="f${k}">${l}</label>
          <span class="code ${len >= 20 ? 'ok' : ''}" id="cnt-${k}">${len >= 20 ? '✓ Completo' : len + '/20 mín.'}</span>
        </div>
        <small>${h}</small>
        <textarea id="f${k}" data-k="${k}">${esc(txt)}</textarea>
      </div>`;
    }).join('')
    : '<p class="note">Activa «Asistí a esta actividad» para redactar tu conclusión, puntos de interés y meta personal.</p>'}
  <div class="spec code" id="spec"></div>
  <div class="pn">
    <button id="pv" class="code" ${idx <= 0 ? 'disabled' : ''}>‹ Anterior</button>
    <button id="nx" class="code" ${idx < 0 || idx >= V.length - 1 ? 'disabled' : ''}>Siguiente ›</button>
  </div>`;

  backdrop.hidden = false;
  panel.classList.add('open');
  panel.setAttribute('aria-hidden', 'false');
  $('#px').onclick = closePanel;
  $('#pv').onclick = () => step(-1);
  $('#nx').onclick = () => step(1);
  $('#att').onchange = e => {
    (S[ev.id] = S[ev.id] || {}).att = e.target.checked;
    save();
    sfx('click');
    show(id);
    refreshAll();
  };
  $$('textarea', panel).forEach(grow);
  panel.scrollTop = 0;
  updateSpec();
}

function updateSpec() {
  if (!openId) return;
  const ev = E.find(x => x.id === openId);
  if (!ev) return;
  const st = statusMeta(ev).label.toUpperCase();
  $('#spec').innerHTML = [
    ['DÍA', DLONG[ev.day].toUpperCase()],
    ['HORARIO', hours(ev) + ' H'],
    ['SEDE', loc(ev)],
    ['PONENTE', whoT(ev)],
    ['PALABRAS', nWords(ev)],
    ['ESTADO', st]
  ].map(([a, b]) => `<div><span>${a}</span><b>${esc(b)}</b></div>`).join('');
}

function step(dir) {
  if (!openId) return;
  const list = V.filter(x => !x.x);
  const idx = list.findIndex(x => x.id === openId);
  const next = list[idx + dir];
  if (next) show(next.id);
}

function closePanel() {
  openId = null;
  backdrop.hidden = true;
  panel.classList.remove('open');
  panel.setAttribute('aria-hidden', 'true');
}

panel.addEventListener('input', e => {
  const k = e.target.dataset.k;
  if (!k || !openId) return;
  const ev = E.find(x => x.id === openId);
  if (!ev) return;
  (S[ev.id] = S[ev.id] || {})[k] = e.target.value;
  grow(e.target);
  const len = e.target.value.trim().length;
  const cnt = $(`#cnt-${k}`);
  if (cnt) {
    cnt.textContent = len >= 20 ? '✓ Completo' : `${len}/20 mín.`;
    cnt.classList.toggle('ok', len >= 20);
  }
  save();
  updateSpec();
  refreshAll();
});

backdrop.addEventListener('click', closePanel);

/* eventos tablero y filtros */
$('#board').addEventListener('click', e => {
  const attBtn = e.target.closest('[data-att]');
  if (attBtn) {
    e.stopPropagation();
    const id = attBtn.dataset.att;
    const ev = E.find(x => x.id === id);
    if (!ev) return;
    (S[id] = S[id] || {}).att = !att(ev);
    save();
    sfx('click');
    refreshAll();
    return;
  }
  const card = e.target.closest('.ecard[data-id]');
  if (card) show(card.dataset.id);
});

$('#board').addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.ecard[data-id]')) {
    e.preventDefault();
    show(e.target.dataset.id);
  }
});

$('#days').addEventListener('click', e => {
  const b = e.target.closest('button[data-d]');
  if (!b) return;
  const nextD = b.dataset.d === 'all' ? 'all' : +b.dataset.d;
  if (nextD === D) return;
  D = nextD;
  S.day = D;
  save();
  sfx('whoosh', 0.22);
  refreshAll();
  toast(D === 'all' ? 'Mostrando todos los días' : DLONG[D]);
});

$('#filters').addEventListener('click', e => {
  const b = e.target.closest('button[data-f]');
  if (!b || b.dataset.f === F) return;
  F = b.dataset.f;
  S.filter = F;
  save();
  sfx('click');
  refreshAll();
});

$('#search').addEventListener('input', e => {
  Q = e.target.value;
  $('#clearSearch').hidden = !Q;
  renderBoard();
});

$('#clearSearch').addEventListener('click', () => {
  Q = '';
  $('#search').value = '';
  $('#clearSearch').hidden = true;
  renderBoard();
  $('#search').focus();
});

addEventListener('keydown', e => {
  if (e.key === 'Escape' && openId) return closePanel();
  if (e.target.closest('input,textarea')) return;
  if (openId && e.key === 'ArrowRight') step(1);
  else if (openId && e.key === 'ArrowLeft') step(-1);
});

/* acciones barra superior */
$('#themeBtn').onclick = () => {
  S.theme = S.theme === 'light' ? 'dark' : 'light';
  save();
  sfx('click');
  applyTheme();
  toast(S.theme === 'light' ? 'Tema claro activado' : 'Tema oscuro activado');
};

$('#viewBtn').onclick = () => {
  S.view = S.view === 'agenda' ? 'grid' : 'agenda';
  save();
  sfx('click');
  applyView();
  toast(S.view === 'agenda' ? 'Vista Agenda cronológica' : 'Vista Mosaico Bento');
};

$('#snd').onclick = e => {
  A.on = !A.on;
  e.currentTarget.setAttribute('aria-pressed', A.on);
  $('#sndLabel').textContent = 'Audio: ' + (A.on ? 'on' : 'off');
  if (A.on) {
    A.amb.play().catch(() => {});
    sfx('click');
  } else {
    A.amb.pause();
  }
};

const mine = () => E.filter(e => att(e) && (e.day <= TODAY || FL.some(([k]) => val(e, k).trim())));
function mdText() {
  return '# Bitácora NEXT UTXJ 2026\n\n**' + pf('name') + '** · Matrícula ' + N.PROFILE.id + ' · ' + N.PROFILE.group + '\n\n> ' + pf('goal') + ' (' + pf('goalDate') + ')\n\n'
    + mine().map(ev => `## ${DAYS[ev.day]} · ${ev.t} · ${ev.title}\n*${whoT(ev)}*\n\n` + FL.map(([k, l]) => `**${l}**\n\n${val(ev, k) || '_Pendiente_'}\n`).join('\n')).join('\n');
}

$('#md').onclick = () => {
  sfx('click');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([mdText()], { type: 'text/markdown' }));
  a.download = 'NEXT26_Edgar_Cabrera_230496.md';
  a.click();
  toast('Archivo Markdown descargado');
};

$('#pr').onclick = () => {
  sfx('click');
  print();
};

$('#rs').onclick = () => {
  if (confirm('¿Restaurar el borrador original? Se perderán tus cambios locales.')) {
    S = {};
    try { localStorage.removeItem(KEY); } catch (e) {}
    D = 'all';
    F = 'all';
    Q = '';
    $('#search').value = '';
    $('#clearSearch').hidden = true;
    closePanel();
    applyTheme();
    applyView();
    syncProfile();
    refreshAll();
    toast('Borrador restaurado');
  }
};

addEventListener('beforeprint', () => {
  $('#printDoc').innerHTML = `<h1>Bitácora NEXT UTXJ 2026</h1>
    <p class="m">${esc(pf('name'))} · Matrícula ${N.PROFILE.id} · ${N.PROFILE.group} · ${esc(pf('career'))}</p>
    <article><h2>Mi compromiso <small>${esc(pf('goalDate'))}</small></h2><p>${esc(pf('goal'))}</p></article>`
    + mine().map(ev => `<article><h2>${esc(ev.title)}<small>${DLONG[ev.day]} · ${hours(ev)} h · ${esc(whoT(ev))}</small></h2>${FL.map(([k, l]) => `<h4>${l}</h4><p style="white-space:pre-line">${esc(val(ev, k) || '—')}</p>`).join('')}</article>`).join('');
});

applyTheme();
applyView();
syncProfile();
refreshAll();
})();
