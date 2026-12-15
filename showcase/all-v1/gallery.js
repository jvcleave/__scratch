const search = document.querySelector('input');
const filters = document.querySelectorAll('.filters button');
const groups = document.querySelectorAll('article');
const viewer = document.querySelector('dialog');
const renders = viewer.querySelector('.renders');
const fit = viewer.querySelector('.fit');
let visible = [];
let current = 0;

function filter() {
  const query = search.value.trim().toLowerCase();
  const selected = document.querySelector('[aria-pressed=true]').textContent;
  visible = [];
  for (const group of groups) {
    const {category, collection} = group.dataset;
    const start = visible.length;
    for (const item of group.querySelectorAll('.card')) {
      const matches = selected === 'All' || selected === category || selected === collection ||
                      (selected === 'Swimwear' && item.hasAttribute('data-swim'));
      const text = [collection, category, item.textContent].join(' ').toLowerCase();
      item.hidden = !matches || !text.includes(query);
      if (!item.hidden) visible.push(item);
    }
    group.hidden = start === visible.length;
    group.querySelector('small').textContent = visible.length - start;
  }
  document.querySelector('h1 small').textContent = visible.length;
  document.querySelector('main p').hidden = visible.length > 0;
}

function show(index) {
  current = (index + visible.length) % visible.length;
  const item = visible[current];
  document.querySelector('#title').textContent = item.textContent;
  document.querySelector('#position').textContent = (current + 1) + ' / ' + visible.length;
  renders.replaceChildren();
  fit.replaceChildren();
  viewer.classList.remove('zoom');
  for (const [name, caption] of Object.entries(JSON.parse(item.dataset.views))) {
    const image = new Image();
    image.src = 'all-v1/' + item.id + '/' + name + '.webp';
    image.alt = '';
    const button = document.createElement('button');
    button.append(image, caption);
    button.onclick = () => {
      button.classList.toggle('expanded');
      viewer.classList.toggle('zoom');
      viewer.scrollTop = 0;
    };
    (name.startsWith('fit-') ? fit : renders).append(button);
  }
  document.querySelector('#maps').hidden = !fit.childElementCount;
  if (!viewer.open) viewer.showModal();
  viewer.scrollTop = 0;
}

for (const button of filters) button.onclick = () => {
  for (const other of filters) other.setAttribute('aria-pressed', other === button);
  filter();
};
search.oninput = filter;
document.querySelector('main').addEventListener('click', event => {
  const card = event.target.closest('.card');
  if (card) show(visible.indexOf(card));
});
document.querySelector('#prev').onclick = () => show(current - 1);
document.querySelector('#next').onclick = () => show(current + 1);
document.querySelector('#close').onclick = () => viewer.close();
viewer.onkeydown = event => {
  if (event.key === 'ArrowRight') show(current + 1);
  if (event.key === 'ArrowLeft') show(current - 1);
};
viewer.onclick = event => {
  if (event.target !== viewer) return;
  const rect = viewer.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
};
filter();
