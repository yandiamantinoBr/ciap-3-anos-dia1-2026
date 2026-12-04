(() => {
  'use strict';

  const dataNode = document.getElementById('site-data');
  const app = document.getElementById('app');
  if (!dataNode || !app) return;
  const data = JSON.parse(dataNode.textContent);
  const episodes = data.episodes || [];
  if (!episodes.length) return;
  const galeria = data.galeria || { photos: [], zips: {} };
  const crossDay = data.crossDay;

  const esc = (value = '') => String(value ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  function safeUrl(value) {
    if (!value) return '';
    try {
      const url = new URL(value, location.href);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch { return ''; }
  }
  const attrUrl = value => esc(safeUrl(value));
  const pathHome = data.homeUrl || '/';
  const current = episodes.find(item => item.id === data.selected) || episodes[0];
  const isHome = data.isHome ?? !location.pathname.startsWith('/videos/');
  const sequence = ep => String(episodes.indexOf(ep) + 1).padStart(2, '0');
  const icons = {
    play: '<path d="m8 4.9 11.5 7.1L8 19.1z" fill="currentColor" stroke="none"/>',
    arrow: '<path d="M4 12h15M13 5l7 7-7 7"/>',
    external: '<path d="M6 18 18 6M7 6h11v11"/>',
    down: '<path d="M12 4v15m-7-7 7 7 7-7"/>',
    prev: '<path d="m14 5-7 7 7 7"/>',
    next: '<path d="m9 5 7 7-7 7"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>',
    moon: '<path d="M20.7 13.8A8.8 8.8 0 0 1 10.2 3.3 9 9 0 1 0 20.7 13.8Z"/>',
    download: '<path d="M12 3v11m-4-4 4 4 4-4M4 16v4h16v-4"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    share: '<path d="M12 15V3M7 8l5-5 5 5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
    whatsapp: '<path d="M20.6 11.7a8.6 8.6 0 0 1-12.8 7.5L3 20.6l1.4-4.7a8.6 8.6 0 1 1 16.2-4.2Z"/><path d="M8 7.5c1-.6 1.4.4 1.8 1.5.2.4-.6 1-.6 1.3.3.9 1.5 2.2 2.9 2.7.4.2.9-.9 1.3-.9s2 .9 2.1 1.2c.2.7-.5 1.6-1.2 1.8-2 .5-6.5-2.2-7.2-5.8-.2-.9.4-1.5.9-1.8Z" fill="currentColor" stroke="none"/>',
    landscape: '<rect x="2.5" y="5" width="19" height="14" rx="2"/>',
    portrait: '<rect x="6" y="2" width="12" height="20" rx="2"/>',
    mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5.5 11v.5a6.5 6.5 0 0 0 13 0V11M12 18v4m-4 0h8"/>',
    pin: '<path d="M19 10c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
    caption: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M7 11h4m-4 3h7m2 0h1m-4-3h4"/>'
  };
  const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + (icons[name] || '') + '</svg>';
  function duration(value) {
    if (typeof value === 'string' && value.includes(':')) return value;
    const seconds = Math.round(Number(value) || 0);
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }
  function sizeOf(bytes) {
    if (!bytes) return '';
    return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(bytes / 1000000) + ' MB';
  }

  const modeKey = 'ciap-galeria-tema';
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  let storedTheme;
  try { storedTheme = localStorage.getItem(modeKey); } catch {}
  const validTheme = value => ['dark', 'light'].includes(value);
  function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#11161e' : '#f6f5f0');
    document.querySelectorAll('img[data-brand]').forEach(img => {
      const brand = img.dataset.brand;
      const value = theme === 'dark' ? data.logos?.[brand] : data.logos?.[brand + 'Color'];
      img.src = safeUrl(value || data.logos?.[brand]);
      img.classList.toggle('mono-logo', !value);
    });
    const btn = document.getElementById('theme');
    if (!btn) return;
    const next = theme === 'dark' ? 'claro' : 'escuro';
    btn.setAttribute('aria-label', 'Ativar modo ' + next);
    btn.title = 'Ativar modo ' + next;
    btn.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon');
  }
  const firstTheme = validTheme(storedTheme) ? storedTheme : (systemDark.matches ? 'dark' : 'light');
  setTheme(firstTheme);

  function header() {
    const logo = data.logos?.ciap;
    return '<header class="mast"><div class="wrap mast-inner"><a class="identity" href="' + attrUrl(pathHome) + '" aria-label="Galeria audiovisual do CIAP, início">' +
      (logo ? '<img class="ciap-logo" data-brand="ciap" src="' + attrUrl(logo) + '" alt="CIAP">' : '<strong class="ciap-text">CIAP</strong>') +
      '<span class="identity-sep" aria-hidden="true"></span><span class="identity-title">3 Anos · Dia 1</span></a>' +
      '<nav class="main-nav" aria-label="Navegação principal"><a href="' + attrUrl(pathHome + '#filmes') + '">Filmes</a><a href="' + attrUrl(pathHome + '#fotos') + '">Fotos</a><a href="#sobre">Sobre</a>' +
      (crossDay ? '<a class="nav-cross-day" data-cross-day="nav" href="' + attrUrl(crossDay.url) + '" aria-label="Cobertura do ' + esc(crossDay.label) + '">' + esc(crossDay.label) + '</a>' : '') + '</nav>' +
      '<button type="button" id="theme" class="theme" aria-label="Alternar tema"></button></div></header>';
  }

  function hero() {
    const main = episodes[0];
    const cover = data.cover || main.poster;
    return '<section class="hero" aria-labelledby="hero-title">' +
      '<img class="hero-image" src="' + attrUrl(cover) + '" alt="' + esc(data.coverAlt || '') + '" fetchpriority="high">' +
      '<div class="hero-shade"></div><div class="hero-content"><p class="eyebrow hero-eyebrow"><span class="bar"></span>' + esc(data.heroKicker) + '</p>' +
      '<h1 id="hero-title">' + esc(data.heroHeadlineMain) + ' <span>' + esc(data.heroHeadlineSub) + '</span></h1>' +
      '<p class="hero-story">' + esc(data.heroStory) + '</p>' +
      '<div class="hero-actions"><a class="btn hero-watch" href="' + attrUrl(main.url) + '">' + icon('play') + 'Assistir ao filme 01</a>' +
      '<a class="hero-browse" href="#filmes">Filmes ' + icon('down') + '</a>' +
      '<a class="hero-browse" href="#fotos">Fotos ' + icon('down') + '</a></div>' +
      (crossDay ? '<a class="hero-browse hero-cross-day" data-cross-day="top" href="' + attrUrl(crossDay.url) + '">Veja a cobertura do ' + esc(crossDay.label) + ' ' + icon('arrow') + '</a>' : '') + '</div>' +
      '<div class="hero-meta">' + icon('pin') + '<span>' + esc(data.heroPlace) + '</span><i></i><time datetime="' + esc(data.heroDateIso) + '">' + esc(data.heroDate) + '</time></div></section>';
  }

  function card(ep, index) {
    return '<article class="film-card" data-category="' + esc(ep.category || '') + '"><a data-episode="' + esc(ep.id) + '" href="' + attrUrl(ep.url) + '">' +
      '<div class="card-img"><img src="' + attrUrl(ep.poster) + '" width="768" height="432" alt="' + esc(ep.posterAlt || '') + '" loading="' + (index < 3 ? 'eager' : 'lazy') + '" decoding="async">' +
      '<span class="card-play" aria-hidden="true">' + icon('play') + '</span><span class="runtime">' + esc(duration(ep.duration)) + '</span></div>' +
      '<div class="card-caption"><div><p class="card-tag">' + (ep.category ? esc(ep.category) : 'Filme ' + sequence(ep)) +
      '</p><h3>' + esc(ep.title) + '</h3></div><span class="card-arrow">' + icon('external') + '</span></div></a></article>';
  }

  function catalogue() {
    const categories = [...new Set(episodes.map(v => v.category).filter(Boolean))];
    const tabs = categories.length > 1 ? '<div class="filters" role="group" aria-label="Filtrar filmes por assunto">' +
      ['Todos', ...categories].map((v, i) => '<button class="filter film-filter" type="button" data-filter="' + esc(i ? v : '') + '" aria-pressed="' + String(i === 0) + '">' + esc(v) + '</button>').join('') + '</div>' : '';
    return '<section class="catalogue" id="filmes" aria-labelledby="catalogue-title"><div class="catalog-top"><div class="section-naming">' +
      '<p class="eyebrow section-kicker"><span class="bar"></span>Acervo audiovisual · Dia 1</p><h2 id="catalogue-title">Os 12 filmes<span class="count" id="film-count">' + episodes.length + '</span></h2></div>' + tabs + '</div>' +
      '<div class="card-grid">' + episodes.map(card).join('') + '</div><p class="sr" id="filter-status" role="status"></p></section>';
  }

  function photoGallery() {
    const photos = galeria.photos || [];
    const albums = data.photoAlbums || [];
    if (!photos.length && !albums.length) return '';
    const albumCards = albums.length ? '<div class="album-grid" aria-label="Álbuns completos no Google Fotos">' +
      albums.map(a => a.url
        ? '<a class="album-card album-live" href="' + attrUrl(a.url) + '" target="_blank" rel="noopener noreferrer">' +
          '<div class="album-meta"><span class="album-day">' + esc(a.day) + '</span>' +
          (a.count ? '<span class="album-badge">' + new Intl.NumberFormat('pt-BR').format(a.count) + ' fotos</span>' : '') + '</div>' +
          '<h3>' + esc(a.title) + '</h3><p>' + esc(a.description) + '</p>' +
          '<span class="album-cta">' + esc(a.cta || 'Abrir álbum no Google Fotos') + ' ' + icon('external') + '</span></a>'
        : '<div class="album-card album-soon" aria-disabled="true">' +
          '<div class="album-meta"><span class="album-day">' + esc(a.day) + '</span><span class="album-badge soon">Em breve</span></div>' +
          '<h3>' + esc(a.title) + '</h3><p>' + esc(a.description) + '</p>' +
          '<span class="album-cta muted">' + esc(a.cta || 'Álbum em publicação') + '</span></div>'
      ).join('') + '</div>' : '';
    const cats = ['Todas', 'Destaques', 'Planejamento', 'Projetos', 'Cerimônia & Reitoria', 'Coletivas', 'Confraternização', 'Bastidores', 'Cortes 4:5'];
    const tabs = '<div class="filters" role="group" aria-label="Filtrar destaques por momento">' +
      cats.map((c, i) => '<button class="filter photo-filter" type="button" data-pfilter="' + esc(i ? c : '') + '" aria-pressed="' + String(i === 0) + '">' + esc(c) + '</button>').join('') + '</div>';
    const zips = Object.values(galeria.zips || {}).map(z =>
      '<a class="zip-btn" href="' + attrUrl(z.url) + '" download>' + icon('download') + esc(z.label) + ' <small>' + sizeOf(z.bytes) + '</small></a>'
    ).join('');
    const items = photos.map((p, idx) =>
      '<button type="button" class="photo-card" data-pidx="' + idx + '" data-pcat="' + esc(p.category) + '" data-ptier="' + esc(p.tier) + '" data-ori="' + esc(p.orientation) + '">' +
      '<img src="' + attrUrl(p.src) + '" width="' + esc(p.width) + '" height="' + esc(p.height) + '" alt="' + esc(p.alt) + '" loading="' + (idx < 8 ? 'eager' : 'lazy') + '" decoding="async">' +
      (p.tier === 'destaque' ? '<span class="photo-badge">Destaque</span>' : (p.tier === 'social4x5' ? '<span class="photo-badge">4:5 Social</span>' : '')) +
      '<span class="photo-overlay">' + esc(p.title) + (p.time ? '<small>' + esc(p.time) + '</small>' : '') + '</span></button>'
    ).join('');
    return '<section class="photos-section" id="fotos" aria-labelledby="photos-title"><div class="catalog-top"><div class="section-naming">' +
      '<p class="eyebrow section-kicker"><span class="bar"></span>Acervo fotográfico · Cobertura oficial</p><h2 id="photos-title">Galeria de fotos<span class="count" id="photo-count">' + photos.length + '</span></h2></div>' + tabs + '</div>' +
      albumCards +
      (zips ? '<div class="zip-bar" aria-label="Pacotes em alta resolução">' + zips + '</div>' : '') +
      '<div class="photo-grid" id="photo-grid">' + items + '</div>' +
      '<nav class="photo-pager" id="photo-pager" aria-label="Paginação da galeria de fotos"></nav>' +
      '<p class="sr" id="photo-status" role="status"></p></section>';
  }

  function externalLink(item, cls = '') {
    if (!item?.url) return '';
    return '<a class="' + cls + '" href="' + attrUrl(item.url) + '" target="_blank" rel="noopener noreferrer">' + esc(item.name || item.label || item.url) + icon('external') + '</a>';
  }

  function footer() {
    const v = data.vozes || {};
    const podcast = !v.url ? '' : '<aside class="podcast" aria-labelledby="podcast-title"><div class="podcast-copy"><p class="eyebrow podcast-kicker">' +
      icon('mic') + 'Podcast</p><h2 id="podcast-title">Vozes da Gestão Pública</h2><p>' +
      esc(v.description || '') + '</p><a class="podcast-link" href="' + attrUrl(v.url) + '" target="_blank" rel="noopener noreferrer">Conheça o podcast ' + icon('external') + '</a></div>' +
      (v.image ? '<a class="podcast-art-link" href="' + attrUrl(v.url) + '" target="_blank" rel="noopener noreferrer" aria-label="Abrir site do podcast Vozes da Gestão Pública"><img class="podcast-art" src="' + attrUrl(v.image) + '" alt="' + esc(v.coverAlt || '') + '" loading="lazy" decoding="async"></a>' : '') + '</aside>';
    const institutions = (data.institutions || []).map(institution => '<section class="foot-links"><h3>' +
      esc(institution.name) + '</h3>' + externalLink({ name: 'Site oficial', url: institution.url }) +
      (institution.links || []).map(x => externalLink(x)).join('') + '</section>').join('');
    const author = data.creator || { name: 'Yan Diamantino' };
    const companionLink = data.companion?.url ? '<p style="margin-top:10px">' + externalLink(data.companion) + '</p>' : '';
    const nextDay = crossDay ? '<a class="cross-day-cta" data-cross-day="end" href="' + attrUrl(crossDay.url) + '"><div>' +
      '<p class="eyebrow">' + esc(crossDay.label) + ' · ' + esc(crossDay.date) + '</p>' +
      '<h2>' + esc(crossDay.title) + '</h2><p>' + esc(crossDay.description) + '</p></div>' + icon('arrow') + '</a>' : '';
    return '<div class="wrap">' + podcast + '</div><footer class="footer" id="sobre"><div class="wrap">' + nextDay +
      '<div class="foot-grid"><div class="foot-intro"><div class="co-brand">' +
      (data.logos?.ciap ? '<img data-brand="ciap" src="' + attrUrl(data.logos.ciap) + '" alt="CIAP">' : '<b>CIAP</b>') +
      '<span></span>' + (data.logos?.ufg ? '<img data-brand="ufg" src="' + attrUrl(data.logos.ufg) + '" alt="Universidade Federal de Goiás">' : '<b>UFG</b>') +
      '</div><p>Cobertura audiovisual e fotográfica do Dia 1 do III Encontro Nacional · 3 Anos do CIAP/UFG.</p>' + companionLink + '</div>' + institutions +
      '<section class="foot-links author"><h3>Desenvolvido por</h3><b>' + esc(author.name || 'Yan Diamantino') + '</b>' +
      (author.links || []).map(x => externalLink(x)).join('') + '</section></div>' +
      '<div class="foot-line"><span>CIAP · Universidade Federal de Goiás</span><a href="#topo">Voltar ao topo ' + icon('down') + '</a></div></div></footer>';
  }

  let format = ['9x16', '16x9'].includes(data.initialFormat) ? data.initialFormat : '16x9';
  let caption = ['captioned', 'clean'].includes(data.initialCaption) ? data.initialCaption : 'captioned';
  function preferencesFromAddress() {
    const params = new URLSearchParams(location.search);
    if (['9x16', '16x9'].includes(params.get('formato'))) format = params.get('formato');
    if (['sem', 'com'].includes(params.get('legendas'))) caption = params.get('legendas') === 'sem' ? 'clean' : 'captioned';
  }
  preferencesFromAddress();
  const hasFileShare = (() => {
    try { return !!navigator.canShare?.({ files: [new File(['v'], 'filme.mp4', { type: 'video/mp4' })] }); }
    catch { return false; }
  })();
  function clipUrl(ep = current) {
    const specific = ep.shareUrls?.[format]?.[caption];
    if (specific) return safeUrl(specific);
    const url = new URL(ep.url, location.href);
    url.searchParams.set('formato', format);
    url.searchParams.set('legendas', caption === 'captioned' ? 'com' : 'sem');
    return url.href;
  }

  function specs() {
    const capSrtRow = current.captionSrtUrl
      ? '<a class="download-row" id="dl-srt" href="' + attrUrl(current.captionSrtUrl) + '" download><span class="download-icon">' + icon('caption') +
        '</span><span class="download-name"><b>Legenda (.SRT)</b><small>Trilha sincronizada (incluída no MP4 limpo)</small></span><span class="download-size">.srt</span></a>'
      : '';
    const capVttRow = current.captionUrl
      ? '<a class="download-row" id="dl-vtt" href="' + attrUrl(current.captionUrl) + '" download><span class="download-icon">' + icon('caption') +
        '</span><span class="download-name"><b>Legenda (.VTT)</b><small>Formato web para player HTML5</small></span><span class="download-size">.vtt</span></a>'
      : '';
    return '<section class="controls-box" aria-labelledby="versions-title"><h2 id="versions-title">Escolha a versão</h2>' +
      '<fieldset><legend>Formato</legend><div class="segments"><button type="button" data-format="16x9">' + icon('landscape') + 'Horizontal <small>16:9</small></button>' +
      '<button type="button" data-format="9x16">' + icon('portrait') + 'Vertical <small>9:16</small></button></div></fieldset>' +
      '<fieldset><legend>Legendas no vídeo</legend><div class="segments"><button type="button" data-caption="captioned">Fixa no vídeo</button><button type="button" data-caption="clean">Adicionada (player)</button></div></fieldset>' +
      '<div class="download"><h3>Baixar vídeo e legendas</h3><a class="download-row" id="dl-hd" download><span class="download-icon">' + icon('download') +
      '</span><span class="download-name"><b>Original HD</b><small>MP4 1080p</small></span><span class="download-size" id="sz-hd"></span></a>' +
      '<a class="download-row" id="dl-light" download><span class="download-icon">' + icon('download') + '</span><span class="download-name"><b>Leve para WhatsApp</b><small>MP4 compactado</small></span><span class="download-size" id="sz-light"></span></a>' +
      capSrtRow + capVttRow + '</div></section>';
  }

  function watch() {
    return '<div class="watch wrap"><nav class="breadcrumb" aria-label="Caminho de navegação"><a href="' + attrUrl(pathHome + '#filmes') + '">Filmes</a>' +
      icon('next') + '<span>Filme ' + sequence(current) + '</span></nav><p class="eyebrow section-kicker"><span class="bar"></span>' +
      esc(current.category || '3 Anos do CIAP') + '</p><h1 class="watch-title">' + esc(current.title) + '</h1>' +
      '<div class="watch-layout"><div class="watch-main"><div class="video-frame"><video id="video" playsinline controls preload="metadata" aria-label="' + esc(current.title) + '"></video></div>' +
      '<p class="video-error" id="video-error" hidden>Não foi possível carregar o vídeo. <button type="button" id="retry-video">Tentar novamente</button> ou <a id="open-file">abrir o arquivo</a>.</p>' +
      '<p class="watch-meta">Filme ' + sequence(current) + ' de ' + episodes.length + '<i></i>' + esc(duration(current.duration)) + '<i></i><span id="stream-quality">Reprodução leve</span></p>' +
      '<p class="watch-desc">' + esc(current.description || '') + '</p>' +
      '<div class="sharing"><h2>Compartilhar</h2><div class="share-buttons"><a class="share-btn" id="wa" target="_blank" rel="noopener noreferrer">' +
      icon('whatsapp') + 'Link no WhatsApp</a><button class="share-btn" id="copy" type="button">' + icon('copy') + 'Copiar link</button>' +
      (navigator.share ? '<button type="button" class="share-btn" id="native-share">' + icon('share') + 'Mais opções</button>' : '') +
      (hasFileShare ? '<button type="button" class="share-btn" id="share-file">' + icon('download') + 'Encaminhar MP4 leve</button>' : '') +
      '</div><p class="feedback" id="share-status" aria-live="polite"></p></div></div>' + specs() + '</div>' + nextFilms() + '</div>';
  }

  function nextFilms() {
    const index = episodes.indexOf(current);
    const near = Array.from({ length: Math.min(3, episodes.length - 1) }, (_, i) => episodes[(index + i + 1) % episodes.length]);
    return '<section class="next-films" aria-labelledby="next-heading"><div class="next-head"><h2 id="next-heading">Continue assistindo</h2>' +
      '<a class="text-link" href="' + attrUrl(pathHome + '#filmes') + '">Todos os filmes ' + icon('arrow') + '</a></div><div class="card-grid">' + near.map(card).join('') + '</div></section>';
  }

  app.innerHTML = '<div id="topo"></div><a class="skip-link" href="#principal">Pular para o conteúdo</a>' + header() +
    '<main id="principal">' + (isHome ? '<div class="wrap home">' + hero() + catalogue() + photoGallery() + '</div>' : watch()) + '</main>' + footer();
  setTheme(firstTheme);

  document.getElementById('theme').addEventListener('click', () => {
    storedTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(modeKey, storedTheme); } catch {}
    setTheme(storedTheme);
  });
  systemDark.addEventListener('change', () => {
    if (!validTheme(storedTheme)) setTheme(systemDark.matches ? 'dark' : 'light');
  });

  document.querySelectorAll('.film-filter').forEach(btn => btn.addEventListener('click', () => {
    const chosen = btn.dataset.filter;
    document.querySelectorAll('.film-filter').forEach(el => el.setAttribute('aria-pressed', String(el === btn)));
    let count = 0;
    document.querySelectorAll('.film-card').forEach(cardEl => {
      cardEl.hidden = !!chosen && cardEl.dataset.category !== chosen;
      if (!cardEl.hidden) count++;
    });
    document.getElementById('film-count').textContent = count;
    document.getElementById('filter-status').textContent = count + (count === 1 ? ' filme exibido.' : ' filmes exibidos.');
  }));

  // Filtros, Paginação e Lightbox da Galeria Fotográfica
  if (isHome && (galeria.photos || []).length) {
    const PAGE_SIZE = 12;
    let currentFilter = '';
    let currentPage = 1;
    let showAll = false;
    let visibleIdx = [];
    let activePos = 0;
    const allCards = [...document.querySelectorAll('.photo-card')];
    const pagerEl = document.getElementById('photo-pager');

    function applyPhotoView() {
      visibleIdx = [];
      allCards.forEach((cardEl, idx) => {
        const match = !currentFilter
          ? cardEl.dataset.ptier !== 'social4x5'
          : (currentFilter === 'Destaques' ? cardEl.dataset.ptier === 'destaque' : cardEl.dataset.pcat === currentFilter);
        if (match) visibleIdx.push(idx);
      });
      const total = visibleIdx.length;
      const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
      if (currentPage > totalPages) currentPage = totalPages;
      const start = showAll ? 0 : (currentPage - 1) * PAGE_SIZE;
      const end = showAll ? total : start + PAGE_SIZE;
      const pageSet = new Set(visibleIdx.slice(start, end));
      allCards.forEach((cardEl, idx) => { cardEl.hidden = !pageSet.has(idx); });
      document.getElementById('photo-count').textContent = total;
      document.getElementById('photo-status').textContent = total + ' fotos encontradas (página ' + currentPage + ' de ' + totalPages + ').';
      if (!pagerEl) return;
      if (total <= PAGE_SIZE) { pagerEl.innerHTML = ''; return; }
      if (showAll) {
        pagerEl.innerHTML = '<button type="button" class="pager-btn" data-pact="collapse">Voltar à paginação (12 por página)</button>';
        return;
      }
      pagerEl.innerHTML =
        '<button type="button" class="pager-btn" data-pact="prev"' + (currentPage <= 1 ? ' disabled' : '') + '>' + icon('prev') + ' Anterior</button>' +
        '<span class="pager-info">Página ' + currentPage + ' de ' + totalPages + ' · ' + pageSet.size + ' de ' + total + ' fotos</span>' +
        '<button type="button" class="pager-btn" data-pact="next"' + (currentPage >= totalPages ? ' disabled' : '') + '>Próxima ' + icon('next') + '</button>' +
        '<button type="button" class="pager-btn ghost" data-pact="all">Ver todas (' + total + ')</button>';
    }

    document.querySelectorAll('.photo-filter').forEach(btn => btn.addEventListener('click', () => {
      currentFilter = btn.dataset.pfilter;
      currentPage = 1;
      showAll = false;
      document.querySelectorAll('.photo-filter').forEach(el => el.setAttribute('aria-pressed', String(el === btn)));
      applyPhotoView();
    }));
    pagerEl?.addEventListener('click', e => {
      const btn = e.target.closest('[data-pact]');
      if (!btn || btn.disabled) return;
      const act = btn.dataset.pact;
      if (act === 'prev') currentPage = Math.max(1, currentPage - 1);
      else if (act === 'next') currentPage += 1;
      else if (act === 'all') showAll = true;
      else if (act === 'collapse') { showAll = false; currentPage = 1; }
      applyPhotoView();
      document.getElementById('fotos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    applyPhotoView();

    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.hidden = true;
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Visualizador de foto');
    lb.innerHTML = '<button type="button" class="lb-close" aria-label="Fechar">&times;</button>' +
      '<div class="lb-stage"><img id="lb-img" alt=""></div>' +
      '<div class="lb-bar"><div class="lb-caption" id="lb-cap"></div>' +
      '<div class="lb-actions"><button type="button" class="lb-btn" id="lb-prev">' + icon('prev') + ' Anterior</button>' +
      '<button type="button" class="lb-btn" id="lb-next">Próxima ' + icon('next') + '</button>' +
      '<a class="lb-btn" id="lb-dl" download>' + icon('download') + ' Salvar foto</a></div></div>';
    document.body.append(lb);

    function showLb(pos) {
      if (!visibleIdx.length) return;
      activePos = (pos + visibleIdx.length) % visibleIdx.length;
      const p = galeria.photos[visibleIdx[activePos]];
      document.getElementById('lb-img').src = safeUrl(p.src);
      document.getElementById('lb-img').alt = p.alt || p.title;
      document.getElementById('lb-dl').href = safeUrl(p.src);
      const cap = document.getElementById('lb-cap');
      cap.textContent = p.alt || p.title;
      const small = document.createElement('small');
      small.textContent = [p.momento, p.time, p.orientation].filter(Boolean).join(' · ') + ' (' + (activePos + 1) + '/' + visibleIdx.length + ')';
      cap.append(small);
      lb.hidden = false;
    }
    document.getElementById('photo-grid')?.addEventListener('click', e => {
      const btn = e.target.closest('.photo-card');
      if (!btn) return;
      const idx = Number(btn.dataset.pidx);
      const pos = visibleIdx.indexOf(idx);
      showLb(pos >= 0 ? pos : 0);
    });
    lb.querySelector('.lb-close').addEventListener('click', () => { lb.hidden = true; });
    lb.addEventListener('click', e => { if (e.target === lb) lb.hidden = true; });
    document.getElementById('lb-prev').addEventListener('click', () => showLb(activePos - 1));
    document.getElementById('lb-next').addEventListener('click', () => showLb(activePos + 1));
    document.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') lb.hidden = true;
      else if (e.key === 'ArrowLeft') showLb(activePos - 1);
      else if (e.key === 'ArrowRight') showLb(activePos + 1);
    });
  }

  if (isHome) return;

  const byId = id => document.getElementById(id);
  const video = byId('video');
  const status = byId('share-status');
  const fileButton = byId('share-file');
  let fileTask = null;
  let readyFile = null;
  let pendingSeek = null;
  let resume = false;
  let renderToken = 0;
  function currentFiles() { return current.media?.[format] || {}; }
  function updateVersion(keepTime, rewriteUrl = false) {
    const token = ++renderToken;
    if (fileTask) fileTask.abort();
    readyFile = null; fileTask = null;
    if (fileButton) { fileButton.disabled = false; fileButton.innerHTML = icon('download') + 'Encaminhar MP4 leve'; }
    status.textContent = '';
    const light = currentFiles().light?.[caption] || {};
    const hd = currentFiles().hd?.[caption] || {};
    const source = light.playUrl || hd.playUrl || light.url || hd.url;
    byId('stream-quality').textContent = source && (source === light.playUrl || source === light.url) ? 'Reprodução leve' : 'Reprodução em HD';
    const setSrc = safeUrl(source);
    const previousTime = keepTime ? (video.readyState && Number.isFinite(video.currentTime) ? video.currentTime : pendingSeek || 0) : 0;
    const playing = keepTime && (!video.paused || (video.readyState === 0 && resume));
    pendingSeek = previousTime;
    resume = playing;
    const frame = video.closest('.video-frame');
    frame.dataset.format = format;
    video.poster = safeUrl(format === '9x16' ? (current.posterVertical || current.poster) : current.poster);
    document.querySelectorAll('[data-format]').forEach(btn => {
      if (btn.tagName === 'BUTTON') btn.setAttribute('aria-pressed', String(btn.dataset.format === format));
    });
    document.querySelectorAll('[data-caption]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.caption === caption)));
    for (const [key, file] of [['hd', hd], ['light', light]]) {
      const a = byId('dl-' + key);
      if (file.url) { a.href = safeUrl(file.url); a.removeAttribute('aria-disabled'); }
      else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); }
      byId('sz-' + key).textContent = sizeOf(file.bytes);
    }
    byId('open-file').href = safeUrl(hd.url || light.url) || '#';
    byId('wa').href = 'https://wa.me/?text=' + encodeURIComponent(current.title + '\n' + clipUrl());
    document.querySelectorAll('.next-films a[data-episode]').forEach(link => {
      const nextEpisode = episodes.find(ep => ep.id === link.dataset.episode);
      if (nextEpisode) link.href = clipUrl(nextEpisode);
    });
    byId('video-error').hidden = true;
    if (rewriteUrl) history.replaceState(history.state, '', clipUrl());
    video.onloadedmetadata = () => {
      if (token !== renderToken) return;
      if (pendingSeek > 0 && Number.isFinite(video.duration)) {
        try { video.currentTime = Math.min(pendingSeek, Math.max(0, video.duration - .04)); } catch {}
      }
      pendingSeek = null;
      if (resume) { resume = false; video.play().catch(() => {}); }
    };
    video.onerror = () => {
      if (token === renderToken) byId('video-error').hidden = false;
    };
    video.replaceChildren();
    if (caption === 'clean' && current.captionUrl) {
      const track = document.createElement('track');
      track.kind = 'captions'; track.srclang = 'pt-BR'; track.label = 'Português (Adicionada)'; track.default = true; track.src = safeUrl(current.captionUrl);
      video.append(track);
      if (video.textTracks?.[0]) video.textTracks[0].mode = 'showing';
    }
    if (setSrc) { video.src = setSrc; video.load(); }
    else { video.removeAttribute('src'); video.load(); byId('video-error').hidden = false; }
  }
  document.querySelectorAll('button[data-format]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.format === format) return;
    format = b.dataset.format; updateVersion(true, true);
  }));
  document.querySelectorAll('button[data-caption]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.caption === caption) return;
    caption = b.dataset.caption; updateVersion(true, true);
  }));
  byId('retry-video').addEventListener('click', () => updateVersion(true));
  byId('copy').addEventListener('click', async () => {
    const url = clipUrl();
    try {
      if (!navigator.clipboard?.writeText) throw new Error();
      await navigator.clipboard.writeText(url);
      status.textContent = 'Link da versão selecionada copiado.';
    } catch {
      const field = document.createElement('input');
      field.className = 'copy-field'; field.value = url; field.readOnly = true;
      field.setAttribute('aria-label', 'Link da versão selecionada');
      status.replaceChildren(document.createTextNode('Copie este link: '), field);
      field.focus(); field.select();
    }
  });
  byId('native-share')?.addEventListener('click', async () => {
    try { await navigator.share({ title: current.title, url: clipUrl() }); }
    catch (e) { if (e.name !== 'AbortError') status.textContent = 'Use o botão Copiar link para encaminhar esta versão.'; }
  });
  function fileFallback(version, label) {
    const copy = document.createElement('button');
    copy.type = 'button'; copy.textContent = 'Copiar o link desta versão';
    copy.addEventListener('click', () => byId('copy').click());
    status.replaceChildren(document.createTextNode('O envio do arquivo ficou indisponível. '), copy);
    if (version?.url) {
      const link = document.createElement('a');
      link.href = safeUrl(version.url); link.download = ''; link.textContent = label;
      status.append(document.createTextNode(' ou '), link, document.createTextNode('.'));
    }
  }
  fileButton?.addEventListener('click', async () => {
    if (readyFile) {
      try { await navigator.share({ files: [readyFile] }); }
      catch (e) { if (e.name !== 'AbortError') fileFallback(currentFiles().light?.[caption], 'baixar o MP4 leve'); }
      return;
    }
    const file = currentFiles().light?.[caption];
    if (!file) return;
    const task = new AbortController(); fileTask = task;
    fileButton.disabled = true;
    status.textContent = 'Preparando o MP4 leve para encaminhar…';
    try {
      const response = await fetch(safeUrl(file.playUrl || file.url), { signal: task.signal });
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      const expectedBytes = Number(file.bytes);
      if (!Number.isSafeInteger(expectedBytes) || blob.size !== expectedBytes || blob.size < 12) throw new Error();
      const header = new Uint8Array(await blob.slice(4, 8).arrayBuffer());
      if (String.fromCharCode(...header) !== 'ftyp') throw new Error();
      const prepared = new File([blob], current.id + '-' + format + '-' + (caption === 'captioned' ? 'com-legenda' : 'sem-legenda') + '.mp4', { type: 'video/mp4' });
      if (!navigator.canShare({ files: [prepared] })) throw new Error();
      if (task.signal.aborted) return;
      readyFile = prepared;
      fileButton.innerHTML = icon('share') + 'Enviar arquivo agora';
      status.textContent = 'MP4 pronto. Selecione Enviar arquivo agora para escolher o aplicativo.';
    } catch (e) {
      if (e.name !== 'AbortError') fileFallback(currentFiles().hd?.[caption], 'baixar o original HD');
    } finally {
      if (fileTask === task) { fileButton.disabled = false; fileTask = null; }
    }
  });
  updateVersion(false);
})();
