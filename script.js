const pages = [...document.querySelectorAll('.page')];
let selectedScott = null;

function showPage(id){
  pages.forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo(0,0);
}

document.querySelectorAll('[data-next]').forEach(btn => {
  btn.addEventListener('click', () => showPage(btn.dataset.next));
});

document.querySelectorAll('.scott-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.scott-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    selectedScott = card.dataset.scott;
    const select = document.getElementById('selectScott');
    select.classList.remove('disabled');
    select.dataset.ready = 'true';
  });
});

document.getElementById('selectScott').addEventListener('click', () => {
  if(!selectedScott) return;
  const selected = document.getElementById('selectedScottLarge');
  const ready = document.getElementById('readyScott');
  const meet = document.getElementById('meetScott');
  [selected, ready, meet].forEach(el => {
    el.classList.remove('scott-one','scott-two','scott-three');
    el.classList.add(`scott-${selectedScott}`);
  });
  showPage('page3');
});

document.getElementById('yesRamona').addEventListener('click', () => {
  showPage('page5');
  setTimeout(() => {
    showPage('page6');
  }, 2800);
});

document.getElementById('continueBtn').addEventListener('click', () => {
  showPage('page1');
});

document.getElementById('differentBtn').addEventListener('click', () => {
  showPage('page8');
});

document.getElementById('restartBtn').addEventListener('click', () => {
  selectedScott = null;
  document.querySelectorAll('.scott-card').forEach(c => c.classList.remove('selected'));
  document.getElementById('selectScott').classList.add('disabled');
  showPage('page1');
});
