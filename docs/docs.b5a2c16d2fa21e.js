(() => {
  const launchFilm = document.querySelector('video[data-launch-film]');
  if (launchFilm && !matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) {
    launchFilm.play().catch(() => {});
  }
  const search = document.querySelector('#search');
  const input = search.querySelector('input');
  const popup = search.querySelector('.search-popup');
  const results = search.querySelector('.results');
  const status = search.querySelector('.search-status');
  let selected = -1;
  const menu = document.querySelector('.menu-trigger');
  const categories = document.querySelector('#categories');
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
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh', {granularity:'word'}) : null;
  const stop = new Set(['怎么','怎样','什么','如何','想','看','选','用','的','我','哪里','哪个','请问','在哪里','可以','了','要','到','在','能','帮我','一个','使用','选择','应该','需要']);
  function terms(query) {
    let rest = query;
    const concepts = [];
    for (const family of aliases) {
      const hits = family.filter(word => rest.includes(word));
      if (!hits.length) continue;
      concepts.push(family);
      for (const hit of hits.sort((a,b) => b.length-a.length)) rest = rest.replaceAll(hit,' ');
    }
    const chunks = rest.match(/[a-z0-9_+./-]+|[\u3400-\u9fff]+/gu) || [];
    for (const token of chunks) {
      const parts = segmenter && /[\u3400-\u9fff]/u.test(token) ? Array.from(segmenter.segment(token),part => part.segment) : [token];
      for (const word of parts) if (!stop.has(word)) concepts.push([word]);
    }
    return concepts.length ? concepts : [[query]];
  }
  function revealCurrentPage() {
    const active = categories.querySelector('[aria-current="page"]');
    if (!active || !categories.offsetHeight) return;
    const box=categories.getBoundingClientRect(), item=active.getBoundingClientRect();
    if (item.bottom > box.bottom || item.top < box.top) categories.scrollTop += item.top-box.top-box.height/3;
  }
  function showMenu(open) {
    categories.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? '关闭' : '目录';
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) revealCurrentPage();
  }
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
      const title = normalize(entry.title), page = normalize(entry.page + ' ' + (topics[entry.url.split('/')[2]] || '')), body = normalize(entry.text);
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
    status.textContent = matches.length ? '找到 ' + matches.length + ' 篇文档' : '没有找到相关文档';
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
      a.setAttribute('aria-label',name + ' / ' + parent + '。' + preview.textContent);
      a.append(header,preview);
      a.addEventListener('click',closeResults);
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
      status.textContent = '正在加载搜索索引…';
      try {
        indexRequest ??= fetch(search.dataset.index).then(r => {
          if (!r.ok) throw Error();
          return r.json();
        });
        index = await indexRequest;
      } catch {
        indexRequest = undefined;
        status.textContent = '搜索索引加载失败，重新输入可重试。';
        return;
      }
    }
    if (!popup.hidden) render();
  }
  results.addEventListener('pointerdown',e => { if (e.pointerType === 'mouse') e.preventDefault(); });
  input.addEventListener('focus',() => { showMenu(false); updateSearch(); });
  input.addEventListener('input',updateSearch);
  search.addEventListener('focusout',e => { if (!search.contains(e.relatedTarget)) closeResults(); });
  document.addEventListener('pointerdown',e => { if (!search.contains(e.target)) closeResults(); });
  addEventListener('pageshow',closeResults);
  input.addEventListener('keydown',e => {
    if (e.isComposing || e.keyCode === 229 || popup.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeResults(); return; }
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
      e.preventDefault(); input.focus();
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
    button.textContent = '复制';
    button.setAttribute('aria-live','polite');
    button.addEventListener('click',async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent);
        button.textContent = '已复制';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = '已选中，请复制';
      }
      setTimeout(() => { button.textContent = '复制'; },2200);
    });
    pre.before(box);
    bar.append(button);
    box.append(bar,pre);
  }
  if ('serviceWorker' in navigator && isSecureContext) {
    const register = () => navigator.serviceWorker.register('/docs/docs-worker.js',{scope:'/docs/'}).catch(() => {});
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
