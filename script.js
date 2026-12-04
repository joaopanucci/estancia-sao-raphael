/* ===== CONFIGURAÇÃO — edite aqui ===== */
// Agenda: link da planilha do Google publicada como CSV (veja ../AGENDA.md).
// Vazio = todas as datas aparecem como "Para consulta".
// Pré-reserva automática: link /exec do Apps Script (veja ../AGENDA.md).
// Preenchido, o site lê e grava por ele; vazio, só lê a planilha publicada abaixo.
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxDcIgdkWU0BNA5-fc2RtlZO_oQbFTrPklQsQtCiwrsd6lvd_BZJGXBtk9VKpons-FhYg/exec';
const PLANILHA_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTWFccGb0HIJNcXOacKKo6d8JrCn9V2r5OHasyWFKykZjf0lCJCSXg9lFx0zp3TiOlfdHp5UfzFWhpA/pub?gid=25486198&single=true&output=csv';
// Próximos eventos abertos ao público. Vazio = mostra o quadro de exemplo do index.html.
// Cada item (o evento some sozinho no dia seguinte à data):
// { data: '2027-01-15', hora: '18h', nome: 'Nome', descricao: 'Texto curto',
//   imagem: 'assets/eventos/cartaz.jpg', link: 'https://...' },   // hora, descricao, imagem e link são opcionais
const EVENTOS = [];
/* ===================================== */

const $ = (s) => document.querySelector(s);
const { name: NOME, whats: WHATS } = document.body.dataset;
const whatsLink = (t) => `https://wa.me/${WHATS}?text=${encodeURIComponent(t)}`;

/* Menu */
const menu = $('.menu');
const nav = $('#nav');
const setMenu = (open) => {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Fechar' : 'Menu';
};
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

/* Carrossel dia/noite: troca a foto do topo e o tema da página */
const hero = $('.hero');
const play = $('#play');
let night = false;
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let heroVisible = true;
let timer;
const showTheme = (value) => {
  night = value;
  document.body.classList.toggle('theme-night', night);
  hero.querySelectorAll('.slides img').forEach((img, i) => {
    img.classList.toggle('on', i === Number(night));
    img.setAttribute('aria-hidden', String(i !== Number(night)));
  });
  hero.querySelectorAll('[data-theme]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.theme === 'night') === night)));
};
// Só troca sozinho enquanto o topo está na tela, para as cores não mudarem durante o preenchimento.
const schedule = () => {
  clearInterval(timer);
  play.textContent = playing ? '❚❚' : '▶';
  play.setAttribute('aria-label', playing ? 'Pausar a troca automática' : 'Retomar a troca automática');
  if (playing && heroVisible) timer = setInterval(() => showTheme(!night), 6000);
};
hero.querySelectorAll('[data-theme]').forEach((b) => b.addEventListener('click', () => {
  showTheme(b.dataset.theme === 'night');
  playing = false;
  schedule();
}));
play.addEventListener('click', () => { playing = !playing; schedule(); });
new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; schedule(); }, { threshold: 0.35 }).observe(hero);
schedule();

/* Álbum e espaços. Para incluir uma foto ou vídeo, adicione o item no álbum (index.html);
   com data-space="florestinha|palco|carvalho|salao|campo|piscina" ele aparece também no espaço. */
const photoReel = $('#photos');
const videoReel = $('#videos');
const reels = [photoReel, videoReel];
const reelPlay = $('#reel-play');
let reel = photoReel;
let running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let albumVisible = false;
let pointerOver = false;
let reelTimer;
const pauseVideos = (area) => area.querySelectorAll('video').forEach((v) => v.pause());
const slide = (direction) => {
  const [a, b] = reel.children;
  const end = reel.scrollWidth - reel.clientWidth;
  let left = reel.scrollLeft + direction * (b.offsetLeft - a.offsetLeft);
  // Chegou numa ponta: volta para a outra.
  if (direction > 0 && reel.scrollLeft >= end - 4) left = 0;
  if (direction < 0 && reel.scrollLeft <= 4) left = end;
  reel.scrollTo({ left, behavior: 'smooth' });
};
// Só as fotos passam sozinhas (a cada 3 segundos), e esperam enquanto o visitante mexe.
const busy = () => pointerOver || $('#viewer').open || [...document.querySelectorAll('video')].some((v) => !v.paused);
const runReel = () => {
  clearInterval(reelTimer);
  reelPlay.hidden = reel !== photoReel;
  reelPlay.textContent = running ? '❚❚' : '▶';
  reelPlay.setAttribute('aria-label', running ? 'Pausar' : 'Passar sozinho');
  if (running && albumVisible && reel === photoReel && !reel.hidden) reelTimer = setInterval(() => { if (!busy()) slide(1); }, 3000);
};
$('.tabs').addEventListener('click', (e) => {
  const tab = e.target.closest('button');
  if (!tab) return;
  const open = tab.getAttribute('aria-expanded') !== 'true';
  document.querySelectorAll('.tabs button').forEach((b) => b.setAttribute('aria-expanded', String(b === tab && open)));
  pauseVideos($('#album-panel'));
  reel = tab.dataset.kind === 'videos' ? videoReel : photoReel;
  $('#album-panel').hidden = !open;
  reels.forEach((r) => { r.hidden = r !== reel; });
  reel.scrollLeft = 0;
  pointerOver = false;
  runReel();
});
$('#reel-prev').addEventListener('click', () => { slide(-1); runReel(); });
$('#reel-next').addEventListener('click', () => { slide(1); runReel(); });
reelPlay.addEventListener('click', () => { running = !running; runReel(); });
new IntersectionObserver(([entry]) => { albumVisible = entry.isIntersecting; runReel(); }, { threshold: 0.4 }).observe(photoReel);
photoReel.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pointerOver = true; });
photoReel.addEventListener('pointerleave', () => { pointerOver = false; });
photoReel.addEventListener('touchstart', () => clearInterval(reelTimer), { passive: true });
photoReel.addEventListener('touchend', runReel);
photoReel.addEventListener('touchcancel', runReel);
// Arrastar com o mouse (no celular o próprio navegador já arrasta).
let drag = null;
let dragged = false;
reels.forEach((area) => {
  area.addEventListener('pointerdown', (e) => {
    dragged = false;
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('video')) return;
    drag = { area, x: e.clientX, left: area.scrollLeft };
  });
  // O clique que encerra um arrasto não deve ampliar a foto.
  area.addEventListener('click', (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
});
addEventListener('pointermove', (e) => {
  if (!drag) return;
  const distance = e.clientX - drag.x;
  if (Math.abs(distance) > 6) { dragged = true; drag.area.classList.add('dragging'); }
  if (dragged) drag.area.scrollLeft = drag.left - distance;
});
addEventListener('pointerup', () => { drag?.area.classList.remove('dragging'); drag = null; });

/* Espaços: cada cartão mostra os itens do álbum marcados com o seu data-space */
const spaceMedia = $('#space-media');
const itemsOf = (key) => [...document.querySelectorAll(`#album-panel [data-space="${key}"]`)];
document.querySelectorAll('.space').forEach((card) => {
  const items = itemsOf(card.dataset.key);
  const count = (total, word) => (total ? `${total} ${word}${total > 1 ? 's' : ''}` : '');
  const videos = items.filter((item) => item.tagName === 'VIDEO').length;
  card.querySelector('small').textContent = [count(items.length - videos, 'foto'), count(videos, 'vídeo')].filter(Boolean).join(' · ');
  card.addEventListener('click', () => {
    const open = card.getAttribute('aria-expanded') !== 'true';
    document.querySelectorAll('.space').forEach((other) => other.setAttribute('aria-expanded', String(other === card && open)));
    pauseVideos(spaceMedia);
    spaceMedia.replaceChildren(...(open ? items.map((item) => item.cloneNode(true)) : []));
    spaceMedia.setAttribute('aria-label', card.querySelector('span').textContent);
    spaceMedia.hidden = !open;
    if (open) spaceMedia.scrollIntoView({ block: 'nearest' });
  });
});

/* Fotos ao lado do texto: trocam a cada 3 segundos enquanto aparecem na tela */
const show = $('.slideshow');
const shots = [...show.querySelectorAll('img')];
let shot = 0;
let showTimer;
new IntersectionObserver(([entry]) => {
  clearInterval(showTimer);
  if (!entry.isIntersecting || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  showTimer = setInterval(() => {
    if ($('#viewer').open) return;
    shots[shot].classList.remove('on');
    shot = (shot + 1) % shots.length;
    shots[shot].classList.add('on');
  }, 3000);
}, { threshold: 0.3 }).observe(show);

/* Próximos eventos */
const agora = new Date();
const proximos = EVENTOS
  .map((e) => ({ ...e, dia: new Date(`${e.data}T23:59:00`) }))
  .filter((e) => e.dia >= agora)
  .sort((a, b) => a.dia - b.dia);
if (proximos.length) {
  const el = (tag, props) => Object.assign(document.createElement(tag), props);
  const quando = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  $('#events-list').replaceChildren(...proximos.map((e) => {
    const card = el('article', { className: e.imagem ? 'event' : 'event plain' });
    if (e.imagem) card.append(el('img', { className: 'art', src: e.imagem, alt: `Cartaz: ${e.nome}`, loading: 'lazy' }));
    const text = el('div', {});
    const tags = el('p', { className: 'tags' });
    tags.append(el('span', { textContent: 'Aberto ao público' }));
    text.append(tags, el('h3', { textContent: e.nome }),
      el('p', { className: 'when', textContent: [quando.format(e.dia), e.hora].filter(Boolean).join(' · ') }));
    if (e.descricao) text.append(el('p', { textContent: e.descricao }));
    text.append(el('a', { className: 'btn', target: '_blank', rel: 'noopener',
      href: e.link || whatsLink(`Olá! Quero saber sobre o evento ${e.nome}.`),
      textContent: e.link ? 'Saiba mais' : 'Perguntar pelo WhatsApp' }));
    card.append(text);
    return card;
  }));
}

/* Um vídeo por vez */
document.addEventListener('play', (e) => {
  document.querySelectorAll('video').forEach((video) => { if (video !== e.target) video.pause(); });
}, true);

/* Ampliar foto */
const viewer = $('#viewer');
document.addEventListener('click', (e) => {
  const zoom = e.target.closest('.zoom');
  const img = zoom?.querySelector('img.on') ?? zoom?.querySelector('img');
  if (!img) return;
  Object.assign(viewer.querySelector('img'), { src: img.src, alt: img.alt });
  viewer.showModal();
});
viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });

/* Calendário */
const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const first = new Date(today.getFullYear(), today.getMonth(), 1);
const last = new Date(today.getFullYear(), today.getMonth() + 18, 1);
let shown = first;
let selected = null;
const key = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const longDate = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const monthName = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
/* Agenda: colunas Data | Situação | Vale até (opcional) */
let agenda = new Map();
let agendaOk = false;
const parseDate = (text, endOfDay = false) => {
  const m = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (!m) return null;
  const [, d, mo, y, h, min] = m;
  const date = new Date(y, mo - 1, d, h ?? (endOfDay ? 23 : 0), min ?? (endOfDay ? 59 : 0));
  return date.getDate() === Number(d) && date.getMonth() === mo - 1 ? date : null;
};
const parseAgenda = (csv) => {
  const rows = csv.trim().split(/\r?\n/).map((line) => line.split(',').map((c) => c.replace(/^"|"$/g, '').trim()));
  // Sem o cabeçalho esperado, não é a planilha (ex.: página de erro): não mostrar tudo como livre.
  if (rows[0][0].toLowerCase() !== 'data') throw new Error('Planilha inválida');
  const result = new Map();
  for (const [day, status = '', until = ''] of rows.slice(1)) {
    const date = parseDate(day);
    // A planilha traz todas as datas: sem marcação (ou "Livre") continua disponível.
    if (!date || /^(livre|dispon[ií]vel)?$/i.test(status)) continue;
    // Qualquer situação que não seja "pré..." bloqueia como reservada.
    const state = /^pr[eé]/i.test(status) ? 'hold' : 'busy';
    const expires = parseDate(until, true);
    if (state === 'hold' && expires && expires <= new Date()) continue;
    if (result.get(key(date)) !== 'busy') result.set(key(date), state);
  }
  return result;
};
const statusOf = (k) => agenda.get(k) ?? 'free';
const days = $('#cal-days');
const formStatus = $('#form-status');

function render() {
  $('#cal-month').textContent = monthName.format(shown);
  $('#prev-month').disabled = shown <= first;
  $('#next-month').disabled = shown >= last;
  days.replaceChildren();
  for (let i = 0; i < shown.getDay(); i++) days.appendChild(document.createElement('span'));
  const total = new Date(shown.getFullYear(), shown.getMonth() + 1, 0).getDate();
  for (let n = 1; n <= total; n++) {
    const date = new Date(shown.getFullYear(), shown.getMonth(), n);
    const k = key(date);
    const state = statusOf(k);
    const isSelected = selected !== null && key(selected) === k;
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: n });
    b.disabled = date < today || state !== 'free';
    if (date >= today && (state !== 'free' || agendaOk)) b.classList.add(state);
    if (isSelected) b.classList.add('on');
    b.setAttribute('aria-pressed', String(isSelected));
    b.setAttribute('aria-label', longDate.format(date) + (state === 'busy' ? ' (reservada)' : state === 'hold' ? ' (pré-reservada)' : agendaOk ? ' (disponível)' : ''));
    b.dataset.date = k;
    b.addEventListener('click', () => {
      selected = date;
      $('#selected-date').textContent = `Data escolhida: ${longDate.format(date)}`;
      formStatus.textContent = '';
      render();
      days.querySelector(`[data-date="${k}"]`).focus({ preventScroll: true });
    });
    days.appendChild(b);
  }
}
const move = (step) => { shown = new Date(shown.getFullYear(), shown.getMonth() + step, 1); render(); };
$('#prev-month').addEventListener('click', () => move(-1));
$('#next-month').addEventListener('click', () => move(1));
render();

async function loadAgenda() {
  const source = SCRIPT_URL || PLANILHA_URL;
  if (!source) return;
  const note = $('#cal-status');
  note.textContent = 'Atualizando a agenda…';
  try {
    const response = await fetch(source, { cache: 'no-store' });
    if (!response.ok) throw new Error(response.status);
    agenda = parseAgenda(await response.text());
    agendaOk = true;
    $('#free-label').textContent = 'Disponível';
    note.textContent = '';
    if (selected && statusOf(key(selected)) !== 'free') {
      selected = null;
      $('#selected-date').textContent = 'Essa data não está mais disponível. Escolha outra.';
    }
    render();
  } catch {
    note.textContent = 'Não foi possível carregar a agenda. Confirme a data pelo WhatsApp.';
  }
}
loadAgenda();

/* Formulário */
$('#phone').addEventListener('input', (e) => {
  let d = e.target.value.replace(/\D/g, '');
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
  d = d.slice(0, 11);
  const split = d.length > 10 ? 7 : 6;
  let v = d;
  if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2, split)}`;
  if (d.length > split) v += `-${d.slice(split)}`;
  e.target.value = v;
});
const sendButton = $('.send');
// Grava a pré-reserva na planilha. Devolve 'ok', 'ocupada' ou 'falhou'.
async function preReservar(data) {
  try {
    const response = await fetch(SCRIPT_URL, { method: 'POST', body: new URLSearchParams({ data }), signal: AbortSignal.timeout(20000) });
    const result = await response.json();
    return result.ok ? 'ok' : result.motivo === 'ocupada' ? 'ocupada' : 'falhou';
  } catch {
    return 'falhou';
  }
}
$('#booking-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!selected || statusOf(key(selected)) !== 'free') {
    formStatus.textContent = 'Selecione uma data disponível no calendário.';
    return;
  }
  const data = new FormData(event.target);
  const date = selected;
  // A janela precisa abrir já no clique, senão o navegador bloqueia depois da espera.
  const tab = window.open('', '_blank');
  if (tab) tab.opener = null;
  let result = 'sem-script';
  if (SCRIPT_URL) {
    sendButton.disabled = true;
    formStatus.textContent = 'Guardando a data…';
    result = await preReservar(key(date));
    sendButton.disabled = false;
  }
  if (result === 'ocupada') {
    tab?.close();
    selected = null;
    $('#selected-date').textContent = 'Selecione uma data no calendário';
    formStatus.textContent = 'Essa data acabou de ser ocupada. Escolha outra.';
    agenda.set(key(date), 'busy');
    render();
    loadAgenda();
    return;
  }
  const url = whatsLink([
    `Olá! Gostaria de fazer uma pré-reserva em ${NOME}.`,
    '',
    `Data: ${longDate.format(date)}`,
    `Nome: ${data.get('name').trim()}`,
    `Telefone: ${data.get('phone')}`,
    `Ocasião: ${data.get('type')}`,
    `Pessoas: ${data.get('guests')}`,
    `Detalhes: ${data.get('message').trim() || 'Não informado'}`,
    '',
    'Estou ciente de que a pré-reserva vale por 24 horas e é confirmada mediante pagamento.'
  ].join('\n'));
  if (tab) tab.location.replace(url);
  let note = 'Agora é só enviar a mensagem no WhatsApp. Não abriu? ';
  if (result === 'ok') {
    agenda.set(key(date), 'hold');
    selected = null;
    $('#selected-date').textContent = `Data pré-reservada: ${longDate.format(date)}`;
    render();
    note = 'Data guardada por 24 horas. Envie a mensagem no WhatsApp. Não abriu? ';
  } else if (result === 'falhou') {
    note = 'Não conseguimos guardar a data automaticamente. Confirme pelo WhatsApp. Não abriu? ';
  }
  formStatus.textContent = note;
  formStatus.append(Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noopener', textContent: 'Toque aqui.' }));
});

/* Copiar endereço */
$('#copy-address').addEventListener('click', async (e) => {
  const button = e.currentTarget;
  try {
    await navigator.clipboard.writeText($('#address').textContent.trim());
    button.textContent = 'Endereço copiado ✓';
  } catch {
    button.textContent = 'Selecione e copie o texto';
  }
  setTimeout(() => { button.textContent = 'Copiar endereço'; }, 2500);
});
