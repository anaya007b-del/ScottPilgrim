const key='buildYourScottChoice';

function getChoice(){return localStorage.getItem(key)||'1'}
function setChoice(n){localStorage.setItem(key,n)}

function applyChoice(){
  const n=getChoice();
  document.querySelectorAll('[data-scott-art]').forEach(el=>{
    el.classList.remove('scott-one','scott-two','scott-three');
    el.classList.add('scott-'+n);
    const img=el.querySelector('.scott-png');
    if(img) img.src='images/scott-'+n+'.png';
  });
}

// One persistent audio instance for the entire experience.
// Pages are swapped in-place so Safari/Chrome do not kill the music on navigation.
const bgMusic=new Audio('audio/background.mp3');
bgMusic.loop=true;
bgMusic.volume=.32;
bgMusic.preload='auto';

let glitchSound=null;
let routeTimer=null;

function startBackgroundMusic(){
  if(!bgMusic.paused) return;
  bgMusic.play().catch(()=>{});
}

function playClick(){
  const click=new Audio('audio/click.mp3');
  click.volume=.72;
  click.play().catch(()=>{});
}

function stopGlitchSound(){
  if(!glitchSound) return;
  glitchSound.pause();
  glitchSound.currentTime=0;
  glitchSound=null;
}

function startGlitchSound(){
  stopGlitchSound();
  glitchSound=new Audio('audio/glitch.mp3');
  glitchSound.loop=true;
  glitchSound.volume=.82;
  glitchSound.preload='auto';
  glitchSound.play().catch(()=>{});
}

function clearRouteTimer(){
  if(routeTimer){
    clearTimeout(routeTimer);
    routeTimer=null;
  }
}

async function navigate(path,{push=true,withClick=true}={}){
  startBackgroundMusic();
  if(withClick) playClick();
  clearRouteTimer();
  stopGlitchSound();

  try{
    const res=await fetch(path,{cache:'no-store'});
    if(!res.ok) throw new Error('Navigation failed');
    const html=await res.text();
    const doc=new DOMParser().parseFromString(html,'text/html');
    const nextMain=doc.querySelector('main');
    const currentMain=document.querySelector('main');
    if(!nextMain || !currentMain) throw new Error('Page content missing');

    currentMain.replaceWith(nextMain);
    document.title=doc.title || document.title;
    if(push) history.pushState({path},'',path);
    window.scrollTo(0,0);
    initPage();
  }catch(err){
    // Fallback if fetch is unavailable (for example when opened directly as file://).
    window.location.href=path;
  }
}

function bindControls(){
  document.querySelectorAll('[data-select]').forEach(c=>c.addEventListener('click',()=>{
    startBackgroundMusic();
    playClick();
    document.querySelectorAll('[data-select]').forEach(x=>x.classList.remove('selected','just-selected'));
    c.classList.add('selected');
    void c.offsetWidth;
    c.classList.add('just-selected');
    setTimeout(()=>c.classList.remove('just-selected'),520);
    setChoice(c.dataset.select);
    const b=document.querySelector('#selectScott');
    if(b) b.classList.remove('disabled');
  }));

  const selectBtn=document.querySelector('#selectScott');
  if(selectBtn){
    if(!localStorage.getItem(key)) selectBtn.classList.add('disabled');
    selectBtn.addEventListener('click',()=>{
      if(!selectBtn.classList.contains('disabled')) navigate('confirm.html');
    });
  }

  document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.go)));

  const yes=document.querySelector('#yesRamona');
  if(yes){
    // Remove any old inline navigation so this remains a seamless in-page transition.
    yes.removeAttribute('onclick');
    yes.addEventListener('click',()=>navigate('meet.html'));
  }

  const diff=document.querySelector('#differentBtn');
  if(diff) diff.addEventListener('click',()=>navigate('no-player.html'));

  const cont=document.querySelector('#continueBtn');
  if(cont) cont.addEventListener('click',()=>navigate('index.html'));

  const restart=document.querySelector('#restartBtn');
  if(restart) restart.addEventListener('click',()=>{
    localStorage.removeItem(key);
    navigate('index.html');
  });
}

function initPage(){
  clearRouteTimer();
  stopGlitchSound();
  applyChoice();
  bindControls();

  if(document.querySelector('.meet-page')){
    // Music keeps playing because we have not reloaded the document.
    routeTimer=setTimeout(()=>navigate('glitch.html',{withClick:false}),2800);
  }

  if(document.querySelector('.glitch-page')){
    startGlitchSound();
    routeTimer=setTimeout(()=>navigate('choice.html',{withClick:false}),8000);
  }
}

document.addEventListener('DOMContentLoaded',()=>{
  initPage();
});

window.addEventListener('popstate',()=>{
  const path=location.pathname.split('/').pop()||'index.html';
  navigate(path,{push:false,withClick:false});
});
