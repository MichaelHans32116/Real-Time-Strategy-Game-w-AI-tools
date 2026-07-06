const games = [
  {
    label: 'Game 1',
    src: 'feudal_iso_rts_asset_edition/feudal_iso_rts_asset_edition/index.html',
  },
  {
    label: 'Game 2',
    src: 'game-2/index.html',
  },
  {
    label: 'Game 3',
    src: 'game-3/index.html',
  },
];

const frame = document.getElementById('gameFrame');
const selectedLabel = document.getElementById('selectedLabel');
const viewerTitle = document.getElementById('viewerTitle');
const openBtn = document.getElementById('openBtn');
const reloadBtn = document.getElementById('reloadBtn');
const cards = [...document.querySelectorAll('.game-card')];

let activeIndex = 0;

function setActiveGame(index) {
  activeIndex = index;
  const game = games[index];
  frame.src = game.src;
  selectedLabel.textContent = game.label;
  viewerTitle.textContent = game.label;

  cards.forEach((card, cardIndex) => {
    const active = cardIndex === index;
    card.classList.toggle('active', active);
    card.setAttribute('aria-pressed', String(active));
  });
}

cards.forEach((card) => {
  card.addEventListener('click', () => {
    const index = Number(card.dataset.game || 0);
    setActiveGame(index);
  });
});

openBtn.addEventListener('click', () => {
  window.location.href = games[activeIndex].src;
});

reloadBtn.addEventListener('click', () => {
  frame.contentWindow?.location.reload();
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === '1' || key === '2' || key === '3') {
    event.preventDefault();
    setActiveGame(Number(key) - 1);
  }
  if (key === 'Enter') {
    event.preventDefault();
    window.location.href = games[activeIndex].src;
  }
});

setActiveGame(0);
