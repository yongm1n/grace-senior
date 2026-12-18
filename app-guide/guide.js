(() => {
  const find = (selector, context = document) => context.querySelector(selector);
  const all = (selector, context = document) => [...context.querySelectorAll(selector)];
  const desktop = window.matchMedia('(min-width: 811px)');
  const picture = find('#picture');
  const manual = find('#manual');
  const base = find('[rel="canonical"]').href;

  const toast = find('.toast');
  let timer;
  for (const button of all('[data-link]')) {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const hash = button.dataset.link;
      const url = hash ? base + '#' + hash : base;
      try {
        await navigator.clipboard.writeText(url);
        clearTimeout(timer);
        toast.textContent = '링크를 복사했어요.';
        timer = setTimeout(() => { toast.textContent = ''; }, 2600);
      } catch {
        const input = find('input', manual);
        input.value = url;
        if (manual.showModal) {
          manual.showModal();
          input.select();
        } else {
          window.prompt('이 주소를 복사하세요.', url);
        }
      }
    });
  }

  const print = find('#print');
  print.hidden = false;
  print.addEventListener('click', () => window.print());
  let collapsed = [];
  window.addEventListener('beforeprint', () => {
    collapsed = all('details:not([open])');
    collapsed.forEach(item => { item.open = true; });
  });
  window.addEventListener('afterprint', () => {
    collapsed.forEach(item => { item.open = false; });
  });

  if (typeof picture.showModal !== 'function') return;
  for (const dialog of [manual, picture]) {
    find('.close', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const { clientX: x, clientY: y } = event;
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) dialog.close();
    });
  }

  let openGallery;
  function changeOnArrows(event, change) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      change(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }
  find('.back', picture).addEventListener('click', () => openGallery(-1));
  find('.next', picture).addEventListener('click', () => openGallery(1));
  picture.addEventListener('keydown', event => changeOnArrows(event, openGallery));

  function setup(group) {
    const hero = group.classList.contains('art');
    const links = all(hero ? 'a' : '.steps a', group);
    const role = group.id === 'staff' ? '직원' : '가족';
    const viewer = hero ? null : find('#view').content.firstElementChild.cloneNode(true);
    let active = 0;

    function select(index) {
      active = (index + links.length) % links.length;
      const current = links[active];
      const photo = find('img', current);
      const title = current.dataset.label || find('strong', current).textContent;
      if (viewer) {
        links.forEach(link => link.removeAttribute('aria-current'));
        current.setAttribute('aria-current', 'step');
        const button = find('.phone', viewer);
        const image = find('img', button);
        image.src = photo.src;
        image.alt = photo.alt;
        image.width = Number(photo.getAttribute('width'));
        image.height = Number(photo.getAttribute('height'));
        button.setAttribute('aria-label', title + ' 화면 확대');
      }
      if (!picture.open) return;
      find('#caption').textContent = title;
      const enlarged = find('img', picture);
      enlarged.src = photo.src;
      enlarged.alt = photo.alt;
      find('.controls span', picture).textContent = (active + 1) + ' / ' + links.length;
      find('.photo', picture).scrollTop = 0;
    }

    const change = delta => select(active + delta);
    function expand(index) {
      openGallery = change;
      picture.showModal();
      select(index);
    }

    if (viewer) {
      group.append(viewer);
      find('.phone', viewer).addEventListener('click', () => expand(active));
      find('.enlarge', viewer).addEventListener('click', () => expand(active));
      find('.back', viewer).addEventListener('click', () => change(-1));
      find('.next', viewer).addEventListener('click', () => change(1));
      viewer.addEventListener('keydown', event => changeOnArrows(event, change));
      select(role === '가족' ? 1 : 0);
    }

    links.forEach((link, index) => {
      link.addEventListener('click', event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        if (hero || !desktop.matches || active === index) expand(index);
        else select(index);
      });
    });
  }

  setup(find('.art'));
  all('.walk').forEach(setup);
  document.body.classList.add('enhanced');
})();
