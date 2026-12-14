const studies = JSON.parse(document.querySelector('#mesh').textContent);
const contacts = document.querySelector('#contacts');
const edges = document.querySelector('#edges');
const buttons = document.querySelectorAll('[data-pose]');
const root = document.querySelector('main');
let pose = 'sitting';

function draw(canvas, triangles, points, target, marked, scale) {
  const ctx = canvas.getContext('2d');
  // Draw the marked faces last so they stay visible when the panel folds over.
  for (const highlight of [false, true]) {
    ctx.fillStyle = highlight ? (contacts.checked ? '#ffd075' : '#ff8667') : '#92b1c6';
    ctx.strokeStyle = highlight ? (contacts.checked ? '#ffb450' : '#f97757') :
      (edges.checked ? '#425d74' : '#92b1c6');
    ctx.lineWidth = highlight ? 1.7 : 1;
    triangles.forEach(([a, b, c], index) => {
      if (marked.has(index) !== highlight) return;
      ctx.beginPath();
      ctx.moveTo(...points[a]);
      ctx.lineTo(...points[b]);
      ctx.lineTo(...points[c]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }
  const tracked = triangles[target].map(index => points[index]);
  const center = [0, 1].map(axis => tracked.reduce((sum, point) => sum + point[axis] / 3, 0));
  ctx.beginPath();
  ctx.arc(...center, 25, 0, Math.PI * 2);
  ctx.strokeStyle = '#0a1e26';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = '#86ffda';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#c1d0db';
  ctx.fillRect(34, 470, scale * 10, 3);
  ctx.font = '22px Arial';
  ctx.fillText('10 mm', 34, 458);
}

function render() {
  buttons.forEach(button => button.setAttribute('aria-pressed', button.dataset.pose === pose));
  root.replaceChildren();
  for (const study of studies) {
    const heading = document.createElement('h2');
    heading.textContent = study.name;
    const row = document.createElement('div');
    row.className = 'pair';
    root.append(heading, row);

    // Share the projection across both versions of the same pose.
    const pair = study.poses[pose];
    const points = pair.flatMap(sample => sample.xy);
    const xs = points.map(([x]) => x);
    const low = Math.min(...xs);
    const high = Math.max(...xs);
    const mid = (high + low) / 2;
    const scale = Math.min(1090 / (high - low), 230 / Math.max(...points.map(([, y]) => Math.abs(y))));
    for (const sample of pair) {
      const target = sample.target ?? study.target;
      const id = sample.id ?? study.id;
      const marked = new Set(contacts.checked ? sample.cross : sample.bad);
      const total = contacts.checked ? sample.pairs : sample.count;
      const metric = contacts.checked ? 'panel crossings' : 'opposed faces';
      const trackedPair = contacts.checked && sample.other != null;
      const tracking = trackedPair ? 'Pair ' + id + ' / ' + sample.other : 'Triangle ' + id;
      const status = trackedPair ? (sample.hit ? '<span class="gold">crossing</span>' : '<b>clear</b>') :
        (sample.bad.includes(target) ? '<em>opposed</em>' : '<b>positive</b>');
      const card = document.createElement('article');
      card.innerHTML = '<header>' + sample.label + '<small>' + tracking + ' · ' + status + '</small></header>' +
        '<canvas width="1152" height="512" role="img"></canvas>' +
        '<footer>' + total.toLocaleString('en-US') + ' ' + metric + ' overall' +
        '<span>' + marked.size + ' faces in this detail</span></footer>';
      const canvas = card.querySelector('canvas');
      canvas.setAttribute('aria-label', study.name + ', ' + sample.label + ', ' +
        document.querySelector('[aria-pressed=true]').textContent + ', ' + metric);
      row.append(card);
      const xy = sample.xy.map(([x, y]) => [(x - mid) * scale + 576, y * scale + 256]);
      draw(canvas, study.tri, xy, target, marked, scale);
    }
  }
}

buttons.forEach(button => button.addEventListener('click', () => {
  pose = button.dataset.pose;
  render();
}));
contacts.addEventListener('change', render);
edges.addEventListener('change', render);
render();
