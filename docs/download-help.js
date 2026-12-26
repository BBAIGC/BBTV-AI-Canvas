(() => {
  'use strict';

  const officialOrigin = 'https://bbtv.ainivox.cn';
  const metadataTimeout = 3000;
  const probeTimeout = 2500;
  const fastSampleMs = 800;
  const graceMs = 180;
  const sampleSize = 512 * 1024;
  const minimumPartialSample = 64 * 1024;
  const modelRepository = 'https://modelscope.cn/models/BBAIGC/bbtv-releases/resolve/';
  let cachedRelease;
  let releaseRequest;
  let routeRequest;
  let country;

  function downloadSource(raw, version) {
    if (typeof raw !== 'string' || !raw) return null;
    let url;
    try { url = new URL(raw, location.href); } catch { return null; }
    if (url.protocol !== 'https:' || url.username || url.password || url.hash) return null;

    const filename = `BBTV-Setup-${version}.exe`;
    if (url.origin === officialOrigin && url.pathname === `/download/${filename}`) {
      return { id: 'official', url: url.href };
    }
    if (url.origin === 'https://github.com' && url.pathname === `/BBAIGC/BBTV-AI-Canvas/releases/download/v${version}/${filename}`) {
      return { id: 'github', url: url.href };
    }
    const modelPath = /^\/models\/BBAIGC\/bbtv-releases\/resolve\/[0-9a-f]{40}\/downloads\//;
    if (url.origin === 'https://modelscope.cn' && url.pathname.replace(modelPath, '') === filename) {
      return { id: 'modelscope', url: url.href };
    }
    return null;
  }

  function readManifest(manifest) {
    const { version, size, sha256, urls, channel = 'release', edition = 'standard' } = manifest || {};
    if (channel !== 'release' || edition !== 'standard'
      || typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version) || !Number.isSafeInteger(size) || size <= 0
      || typeof sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(sha256) || !Array.isArray(urls)) return null;
    const sources = [];
    for (const raw of urls) {
      const source = downloadSource(raw, version);
      if (source && !sources.some(item => item.id === source.id)) sources.push(source);
    }
    const official = sources.find(source => source.id === 'official')?.url;
    return official ? { version, size, sha256: sha256.toLowerCase(), official, sources } : null;
  }

  function embeddedJson(id) {
    const script = typeof document !== 'undefined' && document.getElementById(id);
    if (script?.type !== 'application/json') return null;
    try { return JSON.parse(script.textContent); } catch { return null; }
  }

  function pageRelease() {
    const page = embeddedJson('bbtv-release');
    const installer = page?.installer;
    if (!installer) return null;
    return readManifest({ ...page, size: installer.bytes, sha256: installer.sha256, urls: [installer.url] });
  }

  function sameBuild(release, page) {
    return release && page && release.official === page.official && release.version === page.version
      && release.size === page.size && release.sha256 === page.sha256;
  }

  async function publishedMirror(page) {
    const record = await readJson(modelRepository + 'master/latest.json');
    const filename = 'downloads/BBTV-Setup-' + page.version + '.exe';
    if (record?.version !== page.version || record.bytes !== page.size || record.sha256 !== page.sha256
      || record.installer !== filename || typeof record.installerRevision !== 'string'
      || !/^[a-f0-9]{40}$/.test(record.installerRevision)) return null;
    return { ...page, urls: [page.official, modelRepository + record.installerRevision + '/' + filename] };
  }

  async function readJson(path) {
    try {
      const response = await fetch(path, { cache: 'no-store', signal: AbortSignal.timeout(metadataTimeout) });
      return response.ok ? await response.json() : null;
    } catch {
      return null;
    }
  }

  function loadRoute() {
    if (!routeRequest) {
      routeRequest = readJson('/docs/download-route.json')
        .then(route => {
          if (/^[A-Z]{2}$/.test(route?.country)) country = route.country;
          return route;
        })
        .finally(() => { routeRequest = undefined; });
    }
    return routeRequest;
  }

  function loadRelease(fallbackUrl) {
    const linked = fallbackSource(fallbackUrl)?.url;
    const embedded = pageRelease();
    const page = !fallbackUrl || linked === embedded?.official ? embedded : null;
    const inline = readManifest(embeddedJson('bbtv-installer-manifest'));
    if (sameBuild(inline, page) && inline.sources.length > 1) {
      const code = document.getElementById('bbtv-installer-manifest').dataset?.country;
      if (/^[A-Z]{2}$/.test(code)) country = code;
      return Promise.resolve(inline);
    }
    const key = page ? [page.official, page.size, page.sha256].join('|') : fallbackUrl || '';
    if (cachedRelease?.key === key && cachedRelease.until > Date.now()) return Promise.resolve(cachedRelease.release);
    if (releaseRequest?.key !== key) {
      const required = manifest => {
        const release = readManifest(manifest);
        if (!release || (page && !sameBuild(release, page))
          || (embedded && linked && linked !== release.official)) {
          throw new Error('Installer manifest unavailable');
        }
        return release;
      };
      const primary = Promise.any([
        loadRoute().then(route => required(route?.release)),
        readJson('/releases/latest.json').then(required),
      ]);
      // Older pages have the installer fingerprint but no mirror list. Give
      // same-origin metadata a head start before consulting the independent host.
      const requests = [primary];
      if (page) {
        const delay = new Promise(resolve => setTimeout(resolve, 350));
        requests.push(Promise.race([primary.catch(() => null), delay])
          .then(result => result || publishedMirror(page).then(required)));
      }
      const promise = Promise.any(requests).catch(() => null).then(release => {
        if (release) cachedRelease = { key, release, until: Date.now() + 60_000 };
        return release;
      }).finally(() => { if (releaseRequest?.promise === promise) releaseRequest = undefined; });
      releaseRequest = { key, promise };
    }
    return releaseRequest.promise;
  }

  function fallbackSource(raw) {
    const version = /\/BBTV-Setup-(\d+\.\d+\.\d+)\.exe(?:\?|$)/.exec(raw || '')?.[1];
    const source = version && downloadSource(raw, version);
    return source?.id === 'official' ? source : null;
  }

  async function mirrors({ fallbackUrl } = {}) {
    const release = await loadRelease(fallbackUrl);
    const fallback = fallbackSource(fallbackUrl);
    return release?.sources.map(source => ({ ...source })) || (fallback ? [fallback] : []);
  }

  async function probe(url, size, signal, deadline) {
    const length = Math.min(size, sampleSize);
    const started = performance.now();
    let response, reader, received = 0;
    try {
      response = await fetch(url, {
        headers: { Range: `bytes=0-${length - 1}` },
        credentials: 'omit',
        cache: 'no-store',
        signal,
      });
      if (response.status !== 206 || !response.body) return 0;
      const range = response.headers.get('Content-Range');
      const contentLength = response.headers.get('Content-Length');
      // A CORS-enabled file host can return a valid 206 without exposing Content-Range.
      if ((range !== null && range !== `bytes 0-${length - 1}/${size}`)
        || (contentLength !== null && Number(contentLength) !== length)) return 0;
      reader = response.body.getReader();
      while (received < length) {
        const { done, value } = await reader.read();
        if (done) return 0;
        if (value.length === 0) continue;
        if (received === 0 && value[0] !== 77) return 0;
        if (received < 2 && received + value.length >= 2 && value[1 - received] !== 90) return 0;
        received += value.length;
      }
      if (received !== length) return 0;
    } catch {
      // A deadline can still leave enough real installer bytes for a throughput measurement.
      if (!deadline.aborted || received < minimumPartialSample) return 0;
    } finally {
      if (reader) void reader.cancel().catch(() => {});
      else if (response?.body) void response.body.cancel().catch(() => {});
    }
    return received / Math.max(1, performance.now() - started);
  }

  async function select({ fallbackUrl } = {}) {
    const pending = loadRelease(fallbackUrl);
    if (!country) void loadRoute();
    const release = await pending;
    if (!release) return fallbackSource(fallbackUrl)?.url || '';

    const deadline = AbortSignal.timeout(probeTimeout);
    const controller = new AbortController();
    const stop = () => controller.abort();
    deadline.addEventListener('abort', stop, { once: true });
    let timer, finish;
    const enough = new Promise(resolve => { finish = resolve; });
    const results = [];
    try {
      const measurements = Promise.all(release.sources.map(async source => {
        const rate = await probe(source.url, release.size, controller.signal, deadline);
        if (controller.signal.aborted && !deadline.aborted) return;
        results.push({ ...source, rate });
        // Only a complete, quick sample can cut short the other probes. Allow
        // close finishes so a comparable regional mirror can still win.
        if (!timer && rate >= sampleSize / fastSampleMs) timer = setTimeout(finish, graceMs);
      }));
      await Promise.race([measurements, enough]);
    } finally {
      stop();
      clearTimeout(timer);
      deadline.removeEventListener('abort', stop);
    }
    const china = country === 'CN' || (!country && typeof navigator !== 'undefined' && /^zh-CN$/i.test(navigator.language));
    const preference = china ? ['modelscope', 'official', 'github'] : ['official', 'modelscope', 'github'];
    results.sort((a, b) => b.rate - a.rate || preference.indexOf(a.id) - preference.indexOf(b.id));
    const fastest = results[0];
    const regional = china && results.find(source => source.id === 'modelscope');
    if (regional && regional.rate >= fastest.rate * 0.9) return regional.url;
    return fastest.url;
  }

  window.bbtvInstallerRouting = { select, mirrors };
})();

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
    const heading = article.querySelector('h3');
    const label = heading.textContent;
    const description = detail?.textContent.replace(/^[\d.,]+\s+[MG]B\s*·\s*/, '') || '';
    function showVersion(version, bytes) {
      if (!/^\d+\.\d+\.\d+$/.test(version) || !Number.isSafeInteger(bytes) || bytes <= 0) return;
      heading.textContent = label + ' V' + version;
      const size = bytes >= 1e9 ? (bytes / 1e9).toFixed(2) + ' GB' : Math.round(bytes / 1e6) + ' MB';
      if (detail) detail.textContent = size + ' · ' + description;
    }
    showVersion(resources.dataset.engineVersion, Number(resources.dataset.engineBytes));
    const release = await currentEngine;
    if (!release) return;
    showVersion(release.version, release.bytes);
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
    zh: ['在线下载', '网盘下载', '选择下载源', '正在测速…', '官网', '魔搭', '关闭'],
    en: ['Direct download', 'Baidu Drive', 'Choose a mirror', 'Testing…', 'Official site', 'ModelScope', 'Close'],
    ja: ['直接ダウンロード', 'Baidu Drive', '配信元を選択', '速度を確認中…', '公式サイト', 'ModelScope', '閉じる'],
    ko: ['바로 다운로드', 'Baidu Drive', '미러 선택', '속도 테스트 중…', '공식 사이트', 'ModelScope', '닫기'],
    ru: ['Скачать напрямую', 'Baidu Drive', 'Выбрать зеркало', 'Проверка скорости…', 'Официальный сайт', 'ModelScope', 'Закрыть'],
  })[language] || ['Direct download', 'Baidu Drive', 'Choose a mirror', 'Testing…', 'Official site', 'ModelScope', 'Close'];
  const [onlineLabel, driveLabel, mirrorLabel, testingLabel, officialLabel, modelScopeLabel, closeLabel] = installerLabels;
  let selectingDownload = false;

  function showMirrors(online, choose) {
    if (document.querySelector('.windows-download-mirrors[open]')) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'windows-download-mirrors';
    dialog.setAttribute('aria-label', mirrorLabel);
    const heading = document.createElement('h2');
    heading.textContent = mirrorLabel;
    const top = document.createElement('div');
    top.className = 'mirror-heading';
    const meta = document.querySelector('[data-installer-meta]')?.textContent.trim();
    const sources = document.createElement('ul');
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', closeLabel);
    close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    function dismiss() {
      if (!dialog.open || dialog.classList.contains('is-closing')) return;
      dialog.classList.add('is-closing');
      const finish = () => { if (dialog.open) dialog.close(); };
      const exit = dialog.getAnimations().find(a => a.animationName === 'mirror-out');
      if (exit) exit.finished.then(finish, finish);
      else finish();
    }
    close.addEventListener('click', dismiss);
    dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dismiss();
    });
    dialog.addEventListener('close', () => {
      dialog.remove();
      const group = choose.closest('.windows-download-picker');
      const target = group?.classList.contains('is-open') ? choose : group?.querySelector('.windows-download-trigger');
      target?.focus({preventScroll:true});
    }, {once:true});
    top.append(heading, close);
    if (meta) {
      const info = document.createElement('span');
      info.textContent = meta;
      top.append(info);
    }
    dialog.append(top, sources);
    document.body.append(dialog);
    const render = mirrors => {
      const names = {official:officialLabel, modelscope:modelScopeLabel, github:'GitHub'};
      for (const {id, url} of mirrors) {
        if (!names[id]) continue;
        const existing = sources.querySelector('a[data-installer-mirror="' + id + '"]');
        if (existing) { existing.href = url; continue; }
        const row = document.createElement('li');
        const link = document.createElement('a');
        link.href = url;
        link.download = new URL(url).pathname.split('/').pop();
        link.dataset.installerMirror = id;
        const icon = document.createElement('span');
        icon.className = 'mirror-brand';
        icon.setAttribute('aria-hidden', 'true');
        if (id === 'github') {
          icon.innerHTML = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 .6a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.25.8-.56v-2.2c-3.26.71-3.94-1.38-3.94-1.38-.54-1.36-1.31-1.72-1.31-1.72-1.07-.73.08-.71.08-.71 1.18.08 1.8 1.21 1.8 1.21 1.05 1.79 2.74 1.28 3.41.98.1-.76.41-1.28.74-1.57-2.6-.3-5.34-1.3-5.34-5.79 0-1.28.46-2.33 1.21-3.15-.12-.3-.52-1.49.12-3.1 0 0 .98-.32 3.22 1.2a11.1 11.1 0 0 1 5.84 0c2.23-1.52 3.21-1.2 3.21-1.2.64 1.61.24 2.8.12 3.1.76.82 1.21 1.87 1.21 3.15 0 4.5-2.74 5.48-5.35 5.77.42.37.8 1.08.8 2.18v3.23c0 .31.21.67.81.55A11.7 11.7 0 0 0 12 .6Z"/></svg>';
        } else {
          const img = document.createElement('img');
          img.alt = '';
          img.src = id === 'official' ? '/assets/bbtv.svg' : '/assets/modelscope.png';
          icon.append(img);
        }
        const arrow = document.createElement('span');
        arrow.className = 'mirror-arrow';
        arrow.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>';
        link.append(icon, names[id], arrow);
        link.addEventListener('click', dismiss);
        row.append(link);
        sources.append(row);
      }
    };
    render([{id:'official', url:online.href}]);
    dialog.showModal();
    sources.querySelector('a')?.focus({preventScroll:true});
    window.bbtvInstallerRouting?.mirrors({fallbackUrl:online.href}).then(render, () => {});
  }

  document.querySelectorAll('a[data-download="installer"]').forEach((online, index) => {
    const group = document.createElement('span');
    const trigger = document.createElement('button');
    const choices = document.createElement('span');
    const drive = document.createElement('a');
    const choose = document.createElement('button');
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
    drive.textContent = driveLabel;
    choose.type = 'button';
    choose.textContent = mirrorLabel;
    choose.setAttribute('aria-haspopup', 'dialog');
    choose.addEventListener('click', () => showMirrors(online, choose));
    online.before(group);
    online.className = 'windows-download-online';
    online.textContent = onlineLabel;
    online.setAttribute('aria-live', 'polite');
    online.addEventListener('click', async event => {
      if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const routing = window.bbtvInstallerRouting;
      if (!routing) return;
      event.preventDefault();
      if (selectingDownload) return;
      selectingDownload = true;
      online.textContent = testingLabel;
      online.setAttribute('aria-disabled', 'true');
      try {
        const href = await routing.select({fallbackUrl:online.href}).catch(() => online.href);
        const link = document.createElement('a');
        link.href = href || online.href;
        link.download = new URL(link.href).pathname.split('/').pop();
        link.hidden = true;
        document.body.append(link);
        link.click();
        link.remove();
      } finally {
        online.textContent = onlineLabel;
        online.removeAttribute('aria-disabled');
        selectingDownload = false;
      }
    });
    choices.append(online, choose, drive);
    group.append(trigger, choices);
    const measure = () => {
      const width = trigger.offsetWidth;
      if (!width) return;
      group.style.setProperty('--win-closed', width + 'px');
      const labelsWidth = [...choices.children].reduce((sum, item) => sum + item.scrollWidth, 0);
      group.style.setProperty('--win-open', Math.max(width + 48, labelsWidth + 14) + 'px');
    };
    measure();
    document.fonts?.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(trigger);
    function expand(open) {
      group.classList.toggle('is-open', open);
      choices.inert = !open;
      trigger.setAttribute('aria-expanded', String(open));
      if (open) void window.bbtvInstallerRouting?.mirrors({fallbackUrl:online.href});
    }
    group.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') expand(true); });
    group.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') expand(false); });
    trigger.addEventListener('click', () => { expand(true); online.focus({preventScroll:true}); });
    group.addEventListener('focusout', e => { if (!group.contains(e.relatedTarget)) expand(false); });
    group.addEventListener('keydown', e => {
      if (e.key === 'Escape') { expand(false); trigger.focus(); e.preventDefault(); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const items = [online, choose, drive];
        const current = items.indexOf(document.activeElement);
        const step = e.key === 'ArrowRight' ? 1 : -1;
        const next = current === -1 ? 0 : (current + step + items.length) % items.length;
        expand(true);
        items[next].focus();
        e.preventDefault();
      }
    });
    document.addEventListener('pointerdown', e => { if (!group.contains(e.target)) expand(false); });
  });
})();
