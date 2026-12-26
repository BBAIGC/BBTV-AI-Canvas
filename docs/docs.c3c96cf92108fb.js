(() => {
  'use strict';

  // A destination may not opt into transitions (for example a 404 or external page).
  // Navigation still succeeds; consume the browser's optional animation promises.
  for (const name of ['pageswap', 'pagereveal']) window.addEventListener(name, event => {
    event.viewTransition?.ready.catch(() => {});
    event.viewTransition?.finished.catch(() => {});
  });
  // Chromium can reject its own incoming transition before pagereveal exposes it.
  // Only this optional animation cancellation falls back to ordinary navigation.
  window.addEventListener('unhandledrejection', event => {
    if (event.reason?.name === 'InvalidStateError' && /ViewTransition opt-in disabled/.test(event.reason.message || '')) event.preventDefault();
  });

  const prefetched = new Set();
  const languageFromPath = path => ({ en: 'en', ja: 'ja', ru: 'ru', ko: 'ko' })[path.split('/')[1]] || 'zh-CN';
  const currentLanguage = languageFromPath(window.location.pathname);
  const storageKey = 'bbtv-site-language';
  const prefetch = link => {
    if (navigator.connection?.saveData) return;
    const target = new URL(link.href, window.location.href);
    if (target.origin !== window.location.origin || target.pathname === window.location.pathname || prefetched.has(target.href)) return;
    prefetched.add(target.href);
    const hint = document.createElement('link');
    hint.rel = 'prefetch';
    hint.as = 'document';
    hint.href = target.href;
    document.head.append(hint);
  };

  document.querySelectorAll('[data-language-menu]').forEach(menu => {
    const trigger = menu.querySelector('.bbtv-language-trigger');
    const panel = menu.querySelector('.bbtv-language-options');
    if (!trigger || !panel) return;
    const links = [...panel.querySelectorAll('a[data-site-language]')];
    if (!links.length) return;
    let mode = null;
    let leaveTimer;
    const close = (restoreFocus = false) => {
      clearTimeout(leaveTimer);
      menu.removeAttribute('data-language-open');
      trigger.setAttribute('aria-expanded', 'false');
      panel.inert = true;
      panel.setAttribute('aria-hidden', 'true');
      mode = null;
      if (restoreFocus) trigger.focus();
    };
    const open = reason => {
      clearTimeout(leaveTimer);
      if (reason !== 'hover' || !mode) mode = reason;
      panel.inert = false;
      panel.removeAttribute('aria-hidden');
      menu.setAttribute('data-language-open', '');
      trigger.setAttribute('aria-expanded', 'true');
    };
    const focusLink = index => {
      open('keyboard');
      links[(index + links.length) % links.length].focus();
    };

    // The URL remains authoritative: a saved preference never redirects visitors.
    try {
      const preference = localStorage.getItem(storageKey);
      if (links.some(link => link.dataset.siteLanguage === preference)) menu.dataset.preferredLanguage = preference;
    } catch { /* Storage may be unavailable; real links still work. */ }
    links.forEach(link => {
      if (link.dataset.siteLanguage === currentLanguage) {
        link.setAttribute('aria-current', 'page');
        const label = link.textContent.trim();
        const textNode = [...trigger.childNodes].find(node => node.nodeType === Node.TEXT_NODE);
        if (textNode) textNode.textContent = label;
        else trigger.prepend(document.createTextNode(label));
      } else link.removeAttribute('aria-current');
      link.addEventListener('pointerenter', () => prefetch(link));
      link.addEventListener('focus', () => prefetch(link));
      link.addEventListener('click', () => {
        try { localStorage.setItem(storageKey, link.dataset.siteLanguage); } catch { /* Optional preference only. */ }
        close();
      });
    });
    menu.setAttribute('data-language-enhanced', '');
    close();

    trigger.addEventListener('click', () => {
      if (menu.hasAttribute('data-language-open') && mode !== 'hover') close();
      else open('click');
    });
    trigger.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' || event.key === 'Home') { event.preventDefault(); focusLink(0); }
      else if (event.key === 'ArrowUp' || event.key === 'End') { event.preventDefault(); focusLink(links.length - 1); }
    });
    panel.addEventListener('keydown', event => {
      const index = links.indexOf(document.activeElement);
      if (event.key === 'ArrowDown') { event.preventDefault(); focusLink(index + 1); }
      else if (event.key === 'ArrowUp') { event.preventDefault(); focusLink(index - 1); }
      else if (event.key === 'Home') { event.preventDefault(); focusLink(0); }
      else if (event.key === 'End') { event.preventDefault(); focusLink(links.length - 1); }
    });
    menu.addEventListener('pointerenter', event => {
      clearTimeout(leaveTimer);
      if (event.pointerType !== 'touch' && matchMedia('(hover: hover)').matches) open('hover');
    });
    menu.addEventListener('pointerleave', () => {
      if (mode === 'hover') leaveTimer = setTimeout(() => close(), 80);
    });
    menu.addEventListener('focusout', event => {
      if (event.relatedTarget && menu.contains(event.relatedTarget)) return;
      // During a pointer press Chromium may temporarily focus the body. Wait for
      // focus to settle so the menu does not become inert before the link click.
      setTimeout(() => {
        if (!menu.contains(document.activeElement) && (!menu.matches(':hover') || event.relatedTarget)) close();
      }, 0);
    });
    document.addEventListener('pointerdown', event => { if (!menu.contains(event.target)) close(); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.hasAttribute('data-language-open')) { event.preventDefault(); close(true); }
    });
    window.addEventListener('pagehide', () => close());
    window.addEventListener('pageshow', event => { if (event.persisted) close(); });
  });
})();

(() => {
  const menu = document.querySelector('.docs-site-menu');
  const trigger = menu.querySelector('.docs-site-toggle');
  const nav = menu.querySelector('nav');
  const actions = document.querySelector('.docs-resource-actions');
  const controls = document.querySelector('.docs-header-actions');
  const collapsed = matchMedia('(max-width: 1140px)');
  function placeDownloads() {
    (collapsed.matches ? nav : controls).append(actions);
  }
  placeDownloads();
  collapsed.addEventListener('change', placeDownloads);

  const root = document.documentElement;
  const themeButton = document.querySelector('.docs-theme');
  let themeTimer;
  function setTheme(dark, animate) {
    if (animate) {
      root.classList.add('theme-changing');
      clearTimeout(themeTimer);
      themeTimer = setTimeout(() => root.classList.remove('theme-changing'), 280);
    }
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    themeButton.setAttribute('aria-pressed', String(dark));
    document.querySelector('meta[name="theme-color"]').content = dark ? getComputedStyle(root).getPropertyValue('--docs-background').trim() : '#ffffff';
  }
  function restoreTheme() {
    try { setTheme(localStorage.getItem('bbtv.docs.theme') === 'dark', false); }
    catch { setTheme(root.dataset.theme === 'dark', false); }
  }
  restoreTheme();
  themeButton.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    setTheme(dark,true);
    try { localStorage.setItem('bbtv.docs.theme',dark ? 'dark' : 'light'); } catch {}
  });
  addEventListener('pageshow', restoreTheme);
  addEventListener('storage', event => { if (!event.key || event.key === 'bbtv.docs.theme') restoreTheme(); });

  function setOpen(open) {
    menu.toggleAttribute('data-open', open);
    trigger.setAttribute('aria-expanded', String(open));
  }
  trigger.addEventListener('click', () => setOpen(!menu.hasAttribute('data-open')));
  trigger.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    setOpen(true);
    nav.querySelector('a').focus();
  });
  document.addEventListener('pointerdown', event => { if (!menu.contains(event.target)) setOpen(false); });
  menu.addEventListener('focusout', event => { if (!menu.contains(event.relatedTarget)) setOpen(false); });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.hasAttribute('data-open')) {
      setOpen(false);
      trigger.focus();
    }
  });
  collapsed.addEventListener('change', () => setOpen(false));
  window.addEventListener('pagehide', () => setOpen(false));

  const languages = document.querySelectorAll('.docs-bar [data-site-language]');
  function shareSection() {
    for (const link of languages) link.hash = location.hash;
  }
  shareSection();
  addEventListener('hashchange', shareSection);
  addEventListener('pageshow', shareSection);

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('docs-reveal');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.reading article > figure, .reading section > *, .reading .adjacent').forEach(el => observer.observe(el));
  const counts = new Map();
  function animateHeading() {
    const heading = document.getElementById(location.hash.slice(1))?.querySelector('h2');
    if (!heading) return;
    const last = counts.get(heading);
    if (last) cancelAnimationFrame(last);
    heading.classList.remove('docs-anchor-reveal');
    counts.set(heading, requestAnimationFrame(() => requestAnimationFrame(() => {
      heading.classList.add('docs-anchor-reveal');
      counts.delete(heading);
    })));
  }
  addEventListener('hashchange', animateHeading);
})();

(() => {
  const lang = document.documentElement.lang;
  const ui = JSON.parse(document.body.dataset.docMessages);
  const chinese = lang === 'zh-CN';
  const search = document.querySelector('#search');
  const input = search.querySelector('input');
  const popup = search.querySelector('.search-popup');
  const results = search.querySelector('.results');
  const status = search.querySelector('.search-status');
  let selected = -1;
  const menu = document.querySelector('.menu-trigger');
  const categories = document.querySelector('#categories');
  const treeScroll = categories.querySelector('.docs-tree-scroll');
  const searchButton = document.querySelector('.docs-search-trigger');
  const mobileMenu = matchMedia('(max-width:790px)');
  let indexRequest;
  let index = [];
  const aliases = [
    ['bbapi','bb api','b b api','bb接口'],['大语言模型','大言模型','大模型','语言模型','llm','文本模型'],
    ['图像生成','文生图','生图','绘图','图片生成'],['图片编辑','图生图','改图','修图'],
    ['文本与视觉理解','看图','识图','图片理解','视觉理解'],['分组','组别','推荐组'],
    ['api key','apikey','api密钥','接口密钥','密钥'],['base url','baseurl','接口地址','基础地址'],
    ['分辨率','清晰度','像素'],['宽高比','画幅','比例'],['随机种子','种子','seed'],
    ['采样步数','步数','steps'],['+1','加一','多生成一张'],['重新生成','重生成','重跑'],
    ['参考图','参考图片','垫图'],['提示词','prompt'],['智能体','agent','助手'],
    ['故障','报错','排错','排查','出错'],['诊断编号','报告编号','诊断号'],['截屏','截图'],
    ['接入','连接','接通','配置'],['模板','模版'],['安装','下载软件'],['反推','反解']
  ];
  const normalize = value => value.normalize('NFKC').toLowerCase().trim();
  const topics = {
    'bbapi-create-key':'BBAPI Key 密钥 申请 令牌 新建',
    'bbapi-choose-group':'BBAPI 分组 大语言模型 图片 视频',
    'bbapi-desktop-setup':'BBAPI Base URL 接口地址 添加连接',
    'bbapi-quick-import':'BBAPI 快速导入 快捷导入 一键导入 BBTV 唤起 桌面 确认导入 文本 图片 连接用途',
    'api-feedback-request':'申请 API 兼容问题 反馈 诊断',
    'settings-generation':'生成设置 水印 参数 缓存',
    'image-editor':'编辑图片 图片编辑 改图 编辑菜单',
    'image-editor-comments':'位置评论 评论气泡 编号 N1 N2 批注',
    'image-annotation':'图片标注 文字箭头 画笔 矩形 圈选',
    'image-reverse-prompt':'反推提示词 反对提示 反推图片 识图描述',
    'image-more':'图片节点 更多 工具栏',
    'video-more':'视频节点 更多 工具栏',
    'bbapi':'BBAPI 接口 分组 Key 选模型',
    'image-nodes':'图片生成 生图 图生图 图像编辑 图片节点',
    'video-nodes':'视频生成 视频节点 首尾帧',
    'mcp-clients':'MCP 客户端 接入 连接器 智能体',
    'troubleshooting':'故障排查'
  };
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(lang, {granularity:'word'}) : null;
  const stop = new Set(['怎么','怎样','什么','如何','想','看','选','用','的','我','哪里','哪个','请问','在哪里','可以','了','要','到','在','能','帮我','一个','使用','选择','应该','需要']);
  function terms(query) {
    let rest = query;
    const concepts = [];
    for (const family of chinese ? aliases : []) {
      const hits = family.filter(word => rest.includes(word));
      if (!hits.length) continue;
      concepts.push(family);
      for (const hit of hits.sort((a,b) => b.length-a.length)) rest = rest.replaceAll(hit,' ');
    }
    const chunks = rest.match(/[\p{L}\p{M}\p{N}_+./-]+/gu) || [];
    for (const token of chunks) {
      const parts = segmenter && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(token) ? Array.from(segmenter.segment(token),part => part.segment) : [token];
      for (const word of parts) if (!chinese || !stop.has(word)) concepts.push([word]);
    }
    return concepts.length ? concepts : [[query]];
  }
  function revealCurrentPage() {
    const active = categories.querySelector('[aria-current="page"]');
    if (!active || !categories.offsetHeight) return;
    const box=treeScroll.getBoundingClientRect(), item=active.getBoundingClientRect();
    if (item.bottom > box.bottom || item.top < box.top) treeScroll.scrollTop += item.top-box.top-box.height/3;
  }
  function showMenu(open) {
    categories.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? ui.close : ui.menu;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) revealCurrentPage();
    else closeResults();
  }
  function focusSearch() {
    if (mobileMenu.matches) showMenu(true);
    input.focus();
  }
  searchButton.addEventListener('click', focusSearch);
  menu.addEventListener('click', () => showMenu(!categories.classList.contains('open')));
  matchMedia('(min-width:791px)').addEventListener('change', () => showMenu(false));
  addEventListener('pageshow', () => {
    showMenu(false);
    revealCurrentPage();
  });

  function highlight(node, value, needles) {
    const lower = value.toLowerCase();
    let offset = 0;
    while (offset < value.length) {
      let start = -1, length = 0;
      for (const term of needles) {
        const index = lower.indexOf(term, offset);
        if (index !== -1 && (start === -1 || index < start || (index === start && term.length > length))) {
          start = index; length = term.length;
        }
      }
      if (start < 0) { node.append(value.slice(offset)); break; }
      node.append(value.slice(offset,start));
      const mark = document.createElement('mark');
      mark.textContent = value.slice(start,start+length);
      node.append(mark);
      offset = start+length;
    }
  }
  function excerpt(entry, needles) {
    const source = entry.text;
    const lower = source.toLowerCase();
    const match = needles.find(term => lower.includes(term));
    const start = match ? Math.max(0,lower.indexOf(match)-8) : 0;
    return (start ? '…' : '') + source.slice(start,start+120);
  }
  function render() {
    results.replaceChildren();
    selected = -1;
    input.removeAttribute('aria-activedescendant');
    const query = normalize(input.value);
    if (!query) {
      closeResults();
      return;
    }
    const words = terms(query);
    const ranked = index.map(entry => {
      const topic = chinese ? topics[entry.url.split('/')[2]] : '';
      const title = normalize(entry.title), page = normalize(entry.page + ' ' + (topic || '')), body = normalize(entry.text);
      const scores = words.map(family => Math.max(...family.map(word => (title.includes(word) ? 10 : 0) + (page.includes(word) ? 3 : 0) + (body.includes(word) ? 2 : 0))));
      const hits = scores.filter(Boolean).length;
      const exact = (title.includes(query) ? 28 : 0) + (page.includes(query) ? 12 : 0) + (body.includes(query) ? 4 : 0);
      const toolMatch = entry.keywords?.some(label => normalize(label) === query) ? 80 : 0;
      return {entry, score: toolMatch + exact + (hits && hits >= Math.ceil(words.length * .65) ? scores.reduce((a,b) => a+b,0) + hits * 8 : 0)};
    }).filter(match => match.score).sort((a,b) => b.score-a.score);
    const seen = new Set();
    const matches = ranked.filter(({entry}) => {
      const path = entry.url.split('#')[0];
      if (seen.has(path)) return false;
      seen.add(path); return true;
    });
    const directTerms = words.flat().filter(term => query.includes(term));
    const needles = [...new Set([query,...directTerms,...words.flat()])].filter(Boolean);
    status.classList.toggle('sr-only',matches.length > 0);
    status.textContent = matches.length ? ui.matches.replace('{count}',String(matches.length)) : ui.empty;
    for (const {entry} of matches.slice(0,30)) {
      const a = document.createElement('a');
      a.href = entry.url;
      a.id = 'match-' + results.children.length;
      a.setAttribute('role','option');
      a.tabIndex = -1;
      const header = document.createElement('div');
      header.className = 'match-heading';
      const title = document.createElement('strong'), category = document.createElement('small');
      const inPageTitle = entry.keywords?.some(label => normalize(label) === query) || directTerms.some(term => entry.page.toLowerCase().includes(term));
      const name = inPageTitle ? entry.page : entry.title;
      const parent = inPageTitle ? entry.group : entry.page;
      highlight(title,name,needles);
      category.append('/ ');
      highlight(category,parent,needles);
      header.append(title,category);
      const preview = document.createElement('div');
      preview.className = 'match-excerpt';
      highlight(preview,excerpt(entry,needles),needles);
      a.setAttribute('aria-label',[name,parent,preview.textContent].join(' — '));
      a.append(header,preview);
      a.addEventListener('click',() => {
        closeResults();
        if (mobileMenu.matches) showMenu(false);
      });
      results.append(a);
    }
  }
  function closeResults() {
    popup.hidden = true;
    selected = -1;
    input.setAttribute('aria-expanded','false');
    input.removeAttribute('aria-activedescendant');
  }
  async function updateSearch() {
    if (!input.value.trim()) { closeResults(); return; }
    popup.hidden = false;
    input.setAttribute('aria-expanded','true');
    if (!index.length) {
      status.classList.remove('sr-only');
      status.textContent = ui.loading;
      try {
        indexRequest ??= fetch(search.dataset.index).then(r => {
          if (!r.ok) throw Error();
          return r.json();
        });
        index = await indexRequest;
      } catch {
        indexRequest = undefined;
        status.textContent = ui.failed;
        return;
      }
    }
    if (!popup.hidden) render();
  }
  results.addEventListener('pointerdown',e => { if (e.pointerType === 'mouse') e.preventDefault(); });
  input.addEventListener('focus',updateSearch);
  input.addEventListener('input',updateSearch);
  search.addEventListener('focusout',e => { if (!search.contains(e.relatedTarget)) closeResults(); });
  document.addEventListener('pointerdown',e => { if (!search.contains(e.target)) closeResults(); });
  addEventListener('pageshow',closeResults);
  input.addEventListener('keydown',e => {
    if (e.isComposing || e.keyCode === 229 || popup.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeResults(); return; }
    const links = results.children;
    if (!links.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      selected = e.key === 'ArrowDown' ? (selected + 1) % links.length : (selected <= 0 ? links.length-1 : selected-1);
      for (let i=0;i<links.length;i++) links[i].setAttribute('aria-selected',String(i === selected));
      input.setAttribute('aria-activedescendant',links[selected].id);
      links[selected].scrollIntoView({block:'nearest'});
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      links[Math.max(0,selected)].click();
      input.blur();
    }
  });
  document.addEventListener('keydown',e => {
    if (e.isComposing) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault(); focusSearch();
    } else if (e.key === 'Escape' && categories.classList.contains('open')) {
      showMenu(false); menu.focus();
    }
  });
  for (const pre of document.querySelectorAll('article pre')) {
    const box = document.createElement('div');
    box.className = 'codebox';
    const bar = document.createElement('div');
    bar.className = 'codebar';
    const button = document.createElement('button');
    button.className = 'copy';
    button.type = 'button';
    button.textContent = ui.copy;
    button.setAttribute('aria-live','polite');
    button.addEventListener('click',async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent);
        button.textContent = ui.copied;
      } catch {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = ui.selected;
      }
      setTimeout(() => { button.textContent = ui.copy; },2200);
    });
    pre.before(box);
    bar.append(button);
    box.append(bar,pre);
  }
  if ('serviceWorker' in navigator && isSecureContext) {
    const scope = (chinese ? '' : '/' + lang) + '/docs/';
    const register = () => navigator.serviceWorker.register(scope + 'docs-worker.js',{scope}).catch(() => {});
    if (document.readyState === 'complete') register();
    else addEventListener('load',register,{once:true});
  }
  const headings = Array.from(document.querySelectorAll('article section[id]'));
  const links = Array.from(document.querySelectorAll('.toc a'));
  if (headings.length) {
    let scheduled = false;
    const highlight = () => {
      const current = headings.filter(el => el.getBoundingClientRect().top < 145).at(-1) || headings[0];
      links.forEach(a => a.classList.toggle('active', a.hash === '#' + current.id));
      scheduled = false;
    };
    addEventListener('scroll', () => {
      if (!scheduled) { scheduled = true; requestAnimationFrame(highlight); }
    },{passive:true});
    highlight();
  }
})();

(() => {
  document.addEventListener('click', async event => {
    const button = event.target.closest('[data-copy-community]');
    if (!button || button.dataset.copying) return;
    const number = button.parentElement.querySelector('[data-community-number]');
    const messages = JSON.parse(document.body.dataset.docMessages);
    const label = button.textContent;
    button.dataset.copying = 'true';
    try {
      await navigator.clipboard.writeText(number.textContent);
      button.textContent = messages.copied;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(number);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = messages.selected;
    }
    setTimeout(() => {
      button.textContent = label;
      delete button.dataset.copying;
    }, 2200);
  });
})();

(() => {
  const area = document.querySelector('[data-api-directory]');
  if (!area) return;
  const [provider,type,vendor] = area.querySelectorAll('select');
  const query=area.querySelector('input');
  const list=area.querySelector('ul');
  const docs=area.querySelector('a');
  const fallback=area.querySelector('p');
  const [defaultDocs, allTypes, allVendors] = [docs.textContent,type.options[0].text,vendor.options[0].text];
  const localize = raw => [...area.querySelectorAll('[data-term]')].find(node=>node.dataset.term===raw)?.textContent || raw;
  const index = rows => new Map(rows.map(row=>[row.id,row]));
  const image = src => {
    if (typeof src !== 'string') return;
    const url=src.startsWith('/providers/') ? src.replace('/providers/','/support/provider-icons/') : src;
    if (!/^https:\/\//.test(url) && !/^\/support\/provider-icons\/[\w.-]+$/.test(url)) return;
    const img=new Image(22,22);
    img.referrerPolicy='no-referrer';
    img.loading='lazy';img.src=url;img.alt='';
    img.onerror=()=>img.remove();
    return img;
  };
  let revision=-1;
  async function reload() {
    try {
      const response=await fetch('/support/api/public/provider-catalog',{
        headers:{'X-BBTV-Catalog-Groups':'3'},credentials:'omit',cache:'no-cache',redirect:'error',
      });
      if (!response.ok) return;
      const result=await response.json();
      const data=result.content?.modelDirectory;
      if (!data || result.revision<=revision) return;
      const models=index(data.models), vendors=index(data.vendors), types=index(data.types), services=index(data.services);
      const choices=result.content.providers.filter(p=>!p.hidden && services.has(p.id)).sort((a,b)=>a.order-b.order);
      if (!choices.length) { area.hidden=true; revision=result.revision; return; }
      const previous=provider.value;
      provider.replaceChildren(...choices.map(p=>new Option(p.name,p.id,false,p.id===previous)));
      function change(restore) {
        const service=services.get(provider.value);
        const rows=service.models.map(ref=>{
          const model=models.get(ref.key);
          const maker=vendors.get(model.vendor), kind=types.get(ref.type || model.type);
          const id=ref.id || model.id;
          return {id,model,maker,kind,description:ref.description || model.description};
        });
        const oldType=restore && type.value,oldVendor=restore && vendor.value;
        const usedTypes=new Set(rows.map(row=>row.kind.id)), usedVendors=new Set(rows.map(row=>row.maker.id));
        type.replaceChildren(new Option(allTypes,''),...data.types.filter(t=>usedTypes.has(t.id)).map(t=>new Option(localize(t.name),t.id,false,t.id===oldType)));
        vendor.replaceChildren(new Option(allVendors,''),...data.vendors.filter(v=>usedVendors.has(v.id)).map(v=>new Option(v.name,v.id,false,v.id===oldVendor)));
        vendor.disabled=usedVendors.size<2;
        const link=service.docs;
        docs.textContent=link.label==='开发者文档' ? defaultDocs : link.label;
        if (link.enabled && /^https:\/\//.test(link.url)) {docs.href=link.url;docs.removeAttribute('aria-disabled');}
        else {docs.removeAttribute('href');docs.setAttribute('aria-disabled','true');}
        function render(){
          const text=query.value.trim().toLowerCase();
          const items=rows.filter(({id,maker,kind,model,description})=>
            (!type.value || kind.id===type.value) && (!vendor.value || maker.id===vendor.value) &&
            [id,model.name,maker.name,localize(kind.name),description].join(' ').toLowerCase().includes(text));
          list.replaceChildren(...items.map(({id,model,maker,kind,description})=>{
            const li=document.createElement('li'),name=document.createElement('span'),detail=document.createElement('small');
            name.textContent=model.name && model.name!==id ? model.name+' · '+id : id;
            detail.textContent=[maker.name,localize(kind.name),description].filter(Boolean).join(' · ');
            const icon=image(model.iconUrl || kind.iconUrl || maker.iconUrl);
            if(icon)li.append(icon);
            name.append(detail);li.append(name);return li;
          }));
          fallback.hidden=items.length>0;
          list.scrollTop=0;
        }
        type.onchange=vendor.onchange=query.oninput=render;
        render();
      }
      provider.onchange=()=>{query.value='';change(false);};
      change(true);area.hidden=false;revision=result.revision;
    } catch { /* The article and its illustrated steps remain available offline. */ }
  }
  void reload();
  window.addEventListener('focus',reload);
  setInterval(()=>{if (!document.hidden) void reload();},60000);
})();
