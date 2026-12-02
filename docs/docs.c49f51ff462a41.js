(() => {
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
    'api-feedback-request':'申请 API 兼容问题 反馈 诊断',
    'settings-generation':'生成设置 水印 参数 缓存',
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
  addEventListener('pageshow', () => { showMenu(false); revealCurrentPage(); });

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
      return {entry, score: exact + (hits && hits >= Math.ceil(words.length * .65) ? scores.reduce((a,b) => a+b,0) + hits * 8 : 0)};
    }).filter(match => match.score).sort((a,b) => b.score-a.score);
    status.textContent = ranked.length ? '找到 ' + ranked.length + ' 个段落' : '没有找到相关段落。试试功能名称或按钮上的文字。';
    for (const {entry} of ranked.slice(0,30)) {
      const a = document.createElement('a');
      a.href = entry.url;
      a.id = 'match-' + results.children.length;
      a.setAttribute('role','option');
      a.tabIndex = -1;
      for (const [tag,value] of [['small',entry.group + ' / ' + entry.page],['strong',entry.title]]) {
        const el = document.createElement(tag);
        el.textContent = value;
        a.append(el);
      }
      const preview = document.createElement('span');
      const word = words.flat().find(term => entry.text.toLowerCase().includes(term)) || query;
      const start = Math.max(0, entry.text.toLowerCase().indexOf(word) - 16);
      preview.textContent = (start ? '…' : '') + entry.text.slice(start,start+98);
      a.append(preview);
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
