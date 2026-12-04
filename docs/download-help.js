(() => {
  'use strict';
  if (window.bbtvDownloadHelpReady) return;
  window.bbtvDownloadHelpReady = true;
  const cloudUrl = 'https://pan.baidu.com/s/1DNzXSlrRB0bNPPT78RdrRQ?pwd=rpmx';
  const language = document.documentElement.lang.split('-')[0];
  const header = document.querySelector('header.navigation');
  const labels = ({
    zh: ['模型下载', '推理引擎下载', '模型资源下载', '百度网盘', '魔搭社区'],
    en: ['Models', 'Download engine', 'Download models', 'Baidu Drive', 'ModelScope'],
    ja: ['モデル', 'エンジンを入手', 'モデルを入手', 'Baidu Drive', 'ModelScope'],
    ru: ['Модели', 'Скачать движок', 'Скачать модели', 'Baidu Drive', 'ModelScope'],
    ko: ['모델', '엔진 다운로드', '모델 다운로드', 'Baidu Drive', 'ModelScope'],
  })[language] || ['Models', 'Download engine', 'Download models', 'Baidu Drive', 'ModelScope'];
  const modelScope = 'https://modelscope.cn';
  function sourcePicker(kind, baidu, destination) {
    const group = document.createElement('div');
    group.className = 'bbtv-source-picker';
    group.dataset.sourceKind = kind;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'bbtv-source-trigger';
    trigger.textContent = labels[{ nav: 0, engine: 1, models: 2 }[kind]];
    const options = document.createElement('div');
    options.className = 'bbtv-source-options';
    options.id = 'bbtv-source-' + kind;
    options.setAttribute('role', 'group');
    options.setAttribute('aria-label', trigger.textContent);
    trigger.setAttribute('aria-controls', options.id);
    trigger.setAttribute('aria-expanded', 'false');
    options.inert = true;
    for (const [index, href, icon] of [[3, baidu, 'baidu-netdisk.svg'], [4, destination, 'modelscope.png']]) {
      const link = document.createElement('a');
      link.href = href; link.target = '_blank'; link.rel = 'noopener noreferrer';
      const mark = document.createElement('img');
      mark.src = '/assets/' + icon; mark.alt = ''; mark.width = 16; mark.height = 16;
      link.append(mark, document.createTextNode(labels[index]));
      const highlight = () => options.classList.toggle('is-second', index === 4);
      link.addEventListener('pointerenter', highlight);
      link.addEventListener('focus', highlight);
      options.append(link);
    }
    group.append(trigger, options);
    const measure = () => group.style.setProperty('--source-open', (options.scrollWidth + 2) + 'px');
    requestAnimationFrame(measure);
    document.fonts?.ready.then(measure);
    function expand(open) {
      group.classList.toggle('is-open', open);
      trigger.setAttribute('aria-expanded', String(open));
      options.inert = !open;
      if (open) {
        measure();
      } else options.classList.remove('is-second');
    }
    group.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') expand(true); });
    group.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch' && !options.contains(document.activeElement)) expand(false); });
    trigger.addEventListener('click', () => { expand(true); options.firstElementChild.focus({ preventScroll: true }); });
    group.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        expand(false); trigger.focus(); event.preventDefault();
      } else if (['ArrowLeft', 'ArrowRight', 'ArrowDown'].includes(event.key)) {
        expand(true);
        const second = options.contains(document.activeElement) && document.activeElement === options.firstElementChild;
        (second ? options.lastElementChild : options.firstElementChild).focus();
        event.preventDefault();
      }
    });
    group.addEventListener('focusout', event => { if (!group.contains(event.relatedTarget)) expand(false); });
    document.addEventListener('pointerdown', event => { if (group.classList.contains('is-open') && !group.contains(event.target)) expand(false); });
    return group;
  }
  const headerPickers = [...document.querySelectorAll('details.bbtv-header-source')];
  for (const picker of headerPickers) {
    const trigger = picker.querySelector('summary'), options = picker.querySelector('.bbtv-source-options');
    const links = [...options.querySelectorAll('a')];
    const measure = () => {
      if (trigger.offsetWidth) picker.style.setProperty('--source-closed', trigger.offsetWidth + 'px');
      if (picker.open && options.scrollWidth) picker.style.setProperty('--source-open', options.scrollWidth + 'px');
    };
    const expand = () => { picker.open = true; measure(); };
    picker.addEventListener('toggle', measure);
    document.fonts?.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(trigger);
    picker.dataset.enhanced = '';
    picker.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch' && matchMedia('(hover:hover)').matches) expand();
    });
    picker.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch' && !options.contains(document.activeElement)) picker.open = false;
    });
    let restoringFocus = false;
    trigger.addEventListener('focus', () => {
      if (!restoringFocus && trigger.matches(':focus-visible')) expand();
    });
    picker.addEventListener('focusout', event => {
      if (event.relatedTarget && !picker.contains(event.relatedTarget)) picker.open = false;
    });
    picker.addEventListener('keydown', event => {
      if (event.key === 'Escape' && picker.open) {
        event.preventDefault();
        event.stopPropagation();
        picker.open = false;
        restoringFocus = true;
        trigger.focus();
        restoringFocus = false;
      } else if (['ArrowDown', 'ArrowRight', 'ArrowLeft'].includes(event.key)) {
        event.preventDefault();
        expand();
        const current = links.indexOf(document.activeElement);
        links[(current < 0 ? (event.key === 'ArrowLeft' ? 1 : 0) : 1 - current)].focus();
      }
    });
  }
  document.addEventListener('pointerdown', event => {
    for (const picker of headerPickers) if (!picker.contains(event.target)) picker.open = false;
  });
  if (header) {
    const menu = header.querySelector(':scope > nav'), toggle = header.querySelector('.mobile-menu');
    const downloads = headerPickers.filter(picker => picker.parentElement === header);
    const small = matchMedia('(max-width: 850px)');
    function placeDownloads() {
      if (!menu || !toggle) return;
      for (const picker of downloads) {
        picker.open = false;
        if (small.matches) menu.append(picker);
        else header.insertBefore(picker, toggle);
      }
    }
    placeDownloads();
    small.addEventListener('change', placeDownloads);
    const fitNavigation = () => {
      header.classList.remove('bbtv-nav-compact');
      const main = header.querySelector(':scope > nav'), languageMenu = header.querySelector('.bbtv-language');
      if (main && languageMenu && innerWidth > 1180 && getComputedStyle(main).display !== 'none') {
        if (main.getBoundingClientRect().right + 14 > languageMenu.getBoundingClientRect().left) header.classList.add('bbtv-nav-compact');
      }
    };
    fitNavigation(); window.addEventListener('resize', fitNavigation); document.fonts?.ready.then(fitNavigation);
  }
  const resources = document.querySelector('[data-resource-downloads]');
  let rowSizeObserver;
  async function readCurrentEngine() {
    const options = { cache: 'no-store', signal: AbortSignal.timeout(12000) };
    const desktopResponse = await fetch('/releases/latest.json', options);
    if (!desktopResponse.ok) return;
    const desktop = await desktopResponse.json();
    const version = /^\d+\.\d+\.\d+$/;
    if (!version.test(desktop.version)) return;
    const response = await fetch('/support/api/public/engine-feed?clientVersion=' + desktop.version, options);
    if (!response.ok) return;
    const { release } = await response.json();
    if (release?.schemaVersion === 1 && version.test(release.version) &&
        Number.isSafeInteger(release.bytes) && release.bytes > 0) return release;
  }
  const currentEngine = resources && readCurrentEngine().catch(() => null);
  function downloadUrl(value, hosts) {
    if (!URL.canParse(value)) return;
    const url = new URL(value);
    if (url.protocol === 'https:' && !url.username && !url.password && hosts.includes(url.hostname)) return url.href;
  }
  async function showCurrentEngine(article, picker) {
    const detail = article.querySelector('.engine-resource-meta');
    if (detail) detail.textContent = detail.textContent.replace(/^[\d.,]+\s+[MG]B\s*·\s*/, '');
    const release = await currentEngine;
    if (!release) return;
    article.querySelector('h3').append(' V' + release.version);
    const bytes = release.bytes;
    const size = bytes >= 1e9 ? (bytes / 1e9).toFixed(2) + ' GB' : Math.round(bytes / 1e6) + ' MB';
    detail?.prepend(size + ' · ');
    const baidu = downloadUrl(release.downloadUrl, ['pan.baidu.com', 'yun.baidu.com']);
    const sources = Array.isArray(release.onlineSources) ? release.onlineSources : [];
    const source = sources.find(item => item.id === 'modelscope') || sources.find(item => item.id === 'huggingface');
    const repository = downloadUrl(source?.pageUrl, ['modelscope.cn', 'www.modelscope.cn', 'huggingface.co']);
    for (const group of [picker, ...headerPickers.filter(item => item.dataset.docDownload === 'engine')]) {
      const [drive, community] = group.querySelectorAll('.bbtv-source-options a');
      if (baidu && drive) drive.href = baidu;
      if (repository && community) {
        community.href = repository;
        if (source.id === 'huggingface') community.textContent = 'Hugging Face';
      }
    }
  }
  function enhanceResourceRows() {
    rowSizeObserver?.disconnect();
    const articles = resources.querySelectorAll(':scope > article');
    if (articles.length !== 2) return;
    articles.forEach((article, index) => {
      const actions = article.querySelector('.engine-download-actions');
      actions?.querySelector(':scope > small')?.remove();
      const baidu = actions?.querySelector('a[href^="https://pan.baidu.com/"]');
      const kind = index === 0 ? 'engine' : 'models';
      if (!baidu || actions.querySelector(':scope > [data-source-kind="' + kind + '"]')) return;
      const picker = sourcePicker(kind, baidu.href, modelScope + '/models/BBAIGC/' + (index === 0 ? 'bbtv-engine' : 'bbtv-model-library'));
      actions.replaceChildren(picker);
      if (kind === 'engine') showCurrentEngine(article, picker);
    });
    const triggers = [...resources.querySelectorAll('.engine-download-actions > [data-source-kind] > button')];
    if (triggers.length !== 2) return;
    const alignWidths = () => {
      const width = Math.max(...triggers.map(trigger => trigger.offsetWidth));
      if (width) resources.style.setProperty('--resource-trigger-width', (width + 2) + 'px');
    };
    alignWidths();
    rowSizeObserver = new ResizeObserver(alignWidths);
    triggers.forEach(trigger => rowSizeObserver.observe(trigger));
  }
  if (resources) {
    new MutationObserver(enhanceResourceRows).observe(resources, { childList: true });
    enhanceResourceRows();
  }

  const installerLabels = ({
    zh: ['在线下载', '网盘下载'],
    en: ['Direct download', 'Baidu Drive'],
    ja: ['直接ダウンロード', 'Baidu Drive'],
    ko: ['바로 다운로드', 'Baidu Drive'],
    ru: ['Скачать напрямую', 'Baidu Drive'],
  })[language] || ['Direct download', 'Baidu Drive'];

  document.querySelectorAll('a[data-download="installer"]').forEach((online, index) => {
    const group = document.createElement('span');
    const trigger = document.createElement('button');
    const choices = document.createElement('span');
    const drive = document.createElement('a');
    const isNav = online.classList.contains('nav-download');
    group.className = 'windows-download-picker' + (isNav ? ' is-nav' : '');
    trigger.type = 'button';
    trigger.className = online.className + ' windows-download-trigger';
    trigger.innerHTML = online.innerHTML;
    trigger.setAttribute('aria-expanded', 'false');
    choices.id = 'windows-download-options-' + index;
    trigger.setAttribute('aria-controls', choices.id);
    choices.className = 'windows-download-options';
    choices.inert = true;
    drive.href = cloudUrl;
    drive.target = '_blank';
    drive.rel = 'noopener noreferrer';
    drive.textContent = installerLabels[1];
    online.before(group);
    online.className = 'windows-download-online';
    online.textContent = installerLabels[0];
    choices.append(online, drive);
    group.append(trigger, choices);
    const measure = () => {
      const width = trigger.offsetWidth;
      if (!width) return;
      group.style.setProperty('--win-closed', width + 'px');
      group.style.setProperty('--win-open', Math.max(width + 48, choices.scrollWidth + 8) + 'px');
    };
    measure();
    document.fonts?.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(trigger);
    function expand(open) {
      group.classList.toggle('is-open', open);
      choices.inert = !open;
      trigger.setAttribute('aria-expanded', String(open));
    }
    group.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') expand(true); });
    group.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') expand(false); });
    trigger.addEventListener('click', () => { expand(true); online.focus({preventScroll:true}); });
    group.addEventListener('focusout', e => { if (!group.contains(e.relatedTarget)) expand(false); });
    group.addEventListener('keydown', e => {
      if (e.key === 'Escape') { expand(false); trigger.focus(); e.preventDefault(); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        expand(true); (document.activeElement === online ? drive : online).focus(); e.preventDefault();
      }
    });
    document.addEventListener('pointerdown', e => { if (!group.contains(e.target)) expand(false); });
  });
})();
