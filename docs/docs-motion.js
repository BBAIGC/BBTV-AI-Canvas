(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (/^\/(?:en\/|ja\/|ko\/|ru\/)?$/.test(location.pathname)) {
    const moveFaq = () => {
      if (location.hash === '#faq') location.replace(location.pathname + 'docs/faq/' + location.search);
    };
    moveFaq();
    addEventListener('hashchange', moveFaq);
  }
  const docs = /^\/(?:en\/|ja\/|ko\/|ru\/)?docs(?:\/|$)/;
  function direction(from, to) {
    if (!from || !to) return '';
    const a = new URL(from), b = new URL(to);
    if (a.origin !== b.origin || a.origin !== location.origin) return '';
    const wasDocs = docs.test(a.pathname), isDocs = docs.test(b.pathname);
    return wasDocs === isDocs ? '' : isDocs ? 'in' : 'out';
  }

  function transition(event, from, to) {
    if (!event.viewTransition) return;
    const slide = direction(from, to);
    const transition = event.viewTransition;
    transition.ready.catch(() => {});
    if (!slide || reduced.matches) {
      // Inside the documentation only the article and newly visible content animate.
      if (reduced.matches || docs.test(location.pathname)) transition.skipTransition();
      return;
    }
    root.dataset.docsSlide = slide;
    transition.finished.finally(() => { delete root.dataset.docsSlide; }).catch(() => {});
  }
  addEventListener('pageswap', event => transition(event, location.href, event.activation?.entry?.url));
  addEventListener('pagereveal', event => transition(event, window.navigation?.activation?.from?.url, location.href));
  // Browsers without cross-document snapshots can still animate the arriving page.
  if (!('onpagereveal' in window) && !reduced.matches && performance.getEntriesByType('navigation')[0]?.type !== 'reload') {
    const slide = direction(document.referrer, location.href);
    if (slide) {
      root.dataset.docsFallback = slide;
      document.addEventListener('animationend', event => {
        if (event.target === document.body) delete root.dataset.docsFallback;
      });
      addEventListener('pagehide', () => { delete root.dataset.docsFallback; });
    }
  }
})();
