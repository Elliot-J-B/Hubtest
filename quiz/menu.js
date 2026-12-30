(()=>{
// ===== TES MUSIQUES =====
const MES_MUSIQUES=[
  "Musiques/Zamal.mp3",
  "Musiques/EpicRap.mp3",
  "Musiques/StarWars.mp3",
  "Musiques/KingVon.mp3",
  "Musiques/Xmas.mp3",
  "Musiques/GhostBusters.mp3",
  "Musiques/TaylorSwift.mp3",
  "Musiques/Party.mp3"
];

// ===== LECTEUR AUDIO =====
const au=new Audio();
au.loop=false;

const quiz=!!document.getElementById('game');

const lire=(k,d)=>{
  try{return localStorage.getItem(k)??d}
  catch(e){return d}
};

const ecrire=(k,v)=>{
  try{localStorage.setItem(k,v)}
  catch(e){}
};

const el=(t,p={},parent)=>{
  const e=Object.assign(document.createElement(t),p);
  parent?.append(e);
  return e;
};

const fmt=(s)=>{
  if(!s||isNaN(s)||!isFinite(s))return '0:00';
  const m=Math.floor(s/60);
  const sec=Math.floor(s%60);
  return `${m}:${sec<10?'0':''}${sec}`;
};

el('link',{
  rel:'icon',
  type:'image/png',
  href:'logo.png'
},document.head);

// ===== STYLE =====
el('style',{textContent:`
#burger{
position:fixed;
top:12px;
left:12px;
z-index:30;
font-size:22px;
width:44px;
height:44px;
padding:0;
border-radius:50%;
border:0;
background:#181012;
color:#fff;
cursor:pointer;
}

#tiroir{
position:fixed;
inset:0 auto 0 0;
z-index:25;
width:min(330px,90vw);
height:100vh;
height:100dvh;
padding:68px 12px 12px;
background:#0a0607;
display:flex;
flex-direction:column;
align-items:stretch;
gap:10px;
overflow:hidden;
text-align:left;
color:#fff;
font:14px system-ui,sans-serif;
box-shadow:8px 0 40px #000;
}

#tiroir[hidden]{display:none}

#tiroir a,#tiroir button{
font:inherit;
color:#fff;
background:none;
border:0;
border-radius:8px;
padding:8px 10px;
text-align:left;
text-decoration:none;
cursor:pointer;
box-shadow:none;
transform:none;
flex-shrink:0;
}

#tiroir a:hover,#tiroir button:hover{
background:#1f1416;
}

#tiroir h3{
margin:12px 10px 0;
font-size:16px;
flex-shrink:0;
}

#tiroir .titre{
display:flex;
gap:12px;
align-items:center;
width:100%;
}

#tiroir .titre svg,
#lecteur>.ligne svg{
width:46px;
height:46px;
border-radius:6px;
flex:none;
}

#tiroir small{
display:block;
color:#a7999b;
}

#tiroir .actif b{
color:#ff2b33;
}

#tiroir .liste-musiques{
flex:1;
min-height:0;
overflow-y:auto;
overscroll-behavior:contain;
scrollbar-width:thin;
scrollbar-color:#663036 #0a0607;
}

#lecteur{
flex-shrink:0;
margin-top:0;
background:#181012;
border-radius:12px;
padding:12px;
display:flex;
flex-direction:column;
gap:10px;
}

.ligne{
display:flex;
gap:12px;
align-items:center;
}

.centre{
justify-content:center;
}

#tiroir .rond{
width:42px;
height:42px;
border-radius:50%;
background:#fff;
color:#000;
text-align:center;
padding:0;
}

#tiroir .rond:hover{
background:#ff2b33;
color:#fff;
}

#tiroir input[type="range"]{
flex:1;
height:4px;
accent-color:#ff2b33;
cursor:pointer;
}

.zone-prog{
display:flex;
align-items:center;
gap:8px;
font-size:11px;
color:#a7999b;
font-variant-numeric:tabular-nums;
}

#barre{
-webkit-appearance:none;
appearance:none;
height:4px;
border-radius:2px;
background:#3a2c2e;
outline:none;
flex:1;
margin:0;
cursor:pointer;
}

#barre::-webkit-slider-thumb{
-webkit-appearance:none;
appearance:none;
width:12px;
height:12px;
border-radius:50%;
background:#ff2b33;
cursor:pointer;
transition:transform .1s;
}

#barre::-webkit-slider-thumb:hover{
transform:scale(1.25);
}

#barre::-moz-range-thumb{
width:12px;
height:12px;
border:0;
border-radius:50%;
background:#ff2b33;
cursor:pointer;
}

#tiroir button.mode-aleatoire{
border:1px solid #554044;
border-radius:9px;
padding:10px;
transition:all .2s;
}

#tiroir button.mode-aleatoire.actif{
color:#ff2b33;
background:#451015;
border-color:#ff2b33;
box-shadow:0 0 12px #ff2b3355;
}
`},document.head);

// ===== MENU =====
const b=el('button',{
  id:'burger',
  textContent:'☰'
},document.body);

const n=el('div',{
  id:'tiroir',
  hidden:true
},document.body);

b.setAttribute('aria-label','Menu');

b.onclick=()=>{
  n.hidden=!n.hidden;
};

[
  ['index','Accueil'],
  ['quiz','Quiz'],
  ['undercover','Undercover'],
  ['mercato','Mercato']
].forEach(([u,t])=>{
  el('a',{
    href:u+'.html',
    textContent:t
  },n);
});

if(quiz)return;

// ===== VARIABLES =====
let ac,vol,bruitB;
let suite=0,pas=0;

let i=+lire('piste',0)||0;
let volume=+lire('volume',60);
let joue=lire('joue','1')==='1';

let aleatoire=lire('aleatoire','0')==='1';
let glisse=false;
const historique=[];

const F=m=>440*2**((m-69)/12);

// ===== SONS =====
function note(m,t,d,v,type='sine',att=.01){
  const o=ac.createOscillator();
  const g=ac.createGain();

  o.type=type;
  o.frequency.value=F(m);

  g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(v,t+att);
  g.gain.exponentialRampToValueAtTime(.0001,t+d);

  o.connect(g).connect(vol);
  o.start(t);
  o.stop(t+d);
}

function kick(t,v=.5){
  const o=ac.createOscillator();
  const g=ac.createGain();

  o.frequency.setValueAtTime(140,t);
  o.frequency.exponentialRampToValueAtTime(40,t+.15);

  g.gain.setValueAtTime(v,t);
  g.gain.exponentialRampToValueAtTime(.001,t+.22);

  o.connect(g).connect(vol);
  o.start(t);
  o.stop(t+.23);
}

function bruit(t,d,v,freq){
  const s=ac.createBufferSource();
  const f=ac.createBiquadFilter();
  const g=ac.createGain();

  s.buffer=bruitB;
  f.type='highpass';
  f.frequency.value=freq;

  g.gain.setValueAtTime(v,t);
  g.gain.exponentialRampToValueAtTime(.001,t+d);

  s.connect(f).connect(g).connect(vol);
  s.start(t);
  s.stop(t+d);
}

// ===== PLAYLIST ORIGINALE =====
const P=[
{
nom:'Gemimusic',
genre:'Cyber Gamelan Funk',
d:.13,
jouer(k,t,m){
  const gammes=[
    [60,62,63,67,70,72,74,79],
    [58,60,62,65,68,70,72,77],
    [55,58,60,63,67,68,72,75],
    [57,60,62,65,67,70,72,74]
  ];
  const g=gammes[m%4];

  if([0,6,10,14].includes(k))kick(t,k===0?.55:.38);
  if([4,12,15].includes(k))bruit(t,.09,k===15?.08:.2,2400);
  if(k%3===0||k===11)bruit(t,.025,.06,8500);

  const idx=(k*3+m)%g.length;
  note(g[idx]+12,t,.16,.07,'triangle',.004);
  if(k%2===0)note(g[idx]+24,t,.08,.025,'sine',.002);

  const basse=[48,46,43,45][m%4];
  if([0,3,8,11,13].includes(k)){
    note(basse+(k===11?7:0),t,.18,.18,'sawtooth',.008);
  }

  if(k===0&&m%2===0){
    [0,5,7,10].forEach(d=>note(basse+12+d,t,3.2,.025,'sine',.4));
  }
}
},
{
nom:'Canapé rouge',
genre:'Lofi',
d:.19,
jouer(k,t,m){
  const c=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]][m%4];

  if(!k)c.forEach((x,j)=>note(x,t+j*.05,2.9,.06,'triangle',.05));
  if(k===0||k===10)kick(t,.35);
  if(k===4||k===12)bruit(t,.18,.12,1500);
  if(k%4===2)bruit(t,.04,.05,7000);
  if(k===0||k===7)note(c[0]-12,t,.8,.18);
}
},
{
nom:'Autoroute néon',
genre:'Synthwave',
d:.125,
jouer(k,t,m){
  const r=[45,41,48,43][m%4];

  if(k%4===0)kick(t,.6);
  if(k%8===4)bruit(t,.2,.25,900);
  if(k%2)bruit(t,.03,.07,8000);

  note(r-(k%2?0:12),t,.11,.07,'sawtooth');

  if(m%8>1)note(r+[24,31,36,31][k%4],t,.1,.035,'square');

  if(!k&&m%8>3){
    [12,19,24].forEach(x=>note(r+x,t,1.9,.025,'sawtooth',.4));
  }
}
},
{
nom:'Niveau bonus',
genre:'8-bit',
d:.11,
jouer(k,t,m){
  const mel=[
    [72,0,76,79,84,0,79,0,76,0,72,76,79,0,0,0],
    [74,0,77,81,86,0,81,0,77,0,74,77,81,0,83,0],
    [76,76,0,76,0,72,76,0,79,0,0,0,67,0,0,0],
    [77,0,76,0,74,0,72,0,71,72,74,0,72,0,0,0]
  ][m%4];

  if(mel[k])note(mel[k],t,.13,.06,'square');
  if(k%2===0)note([48,50,45,43][m%4]+(k%4?12:0),t,.1,.14,'triangle');
  if(k%4===2)bruit(t,.05,.1,4000);
}
},
{
nom:'Sous les étoiles',
genre:'Ambiance',
d:.34,
jouer(k,t,m){
  const c=[[48,55,62,64],[45,52,59,60],[41,48,55,57],[43,50,57,62]][m%4];

  if(!k)c.forEach(x=>note(x+12,t,6,.05,'sine',2));
  if([0,3,6,11].includes(k))note(c[(k+m)%4]+36,t,2.5,.045,'sine');
}
},
{
nom:'Terrasse à Caracas',
genre:'Latino',
d:.14,
jouer(k,t,m){
  const c=[[57,60,64],[62,65,69],[55,59,62],[60,64,67]][m%4];

  if([0,3,6,10,12].includes(k))c.forEach(x=>note(x+12,t,.18,.05,'triangle'));
  if([0,6,8,14].includes(k))note(c[0]-12,t,.3,.22);
  if([0,3,6,10,12].includes(k))note(96,t,.04,.05,'square');

  bruit(t,.03,k%4===2?.12:.04,6000);

  if(k===0||k===8)kick(t,.3);
}
}
];

// ===== AJOUT DES MUSIQUES PERSONNELLES =====
MES_MUSIQUES.forEach(f=>{
  P.push({
    nom:f.split('/').pop().replace(/\.[^.]+$/,''),
    genre:'Ma musique',
    fichier:f
  });
});

i%=P.length;

// ===== POCHETTES =====
function pochette(j){
  let s=j*97+13;
  const r=x=>(s=(s*73+29)%997)%x;

  let o=`<svg viewBox="0 0 60 60" aria-hidden="true">
  <rect width="60" height="60" fill="${['#5a0b10','#3b0d52','#0b3b52','#0d4a30','#6a3505'][j%5]}"/>`;

  for(let k=0;k<6;k++){
    const x=r(60),y=r(60),z=5+r(14);
    const c=['#ff2b33','#ffb800','#fff','#00e5ff'][r(4)];

    o+=k%3===0
      ?`<circle cx="${x}" cy="${y}" r="${z}" fill="${c}" opacity=".8"/>`
      :k%3===1
      ?`<path d="M${x} ${y}l${z} ${z*2}h-${z*2}z" fill="${c}" opacity=".7"/>`
      :`<path d="M${x} ${y}q${z} -${z} ${z*2} 0t${z*2} 0" stroke="${c}" stroke-width="3" fill="none"/>`;
  }

  return o+'</svg>';
}

// ===== TITRE ET LISTE =====
el('h3',{
  textContent:'Ta playlist'
},n);

const liste=el('div',{
  className:'liste-musiques'
},n);

const titres=P.map((p,j)=>{
  const x=el('button',{
    className:'titre',
    innerHTML:pochette(j)+`<span><b>${p.nom}</b><small>${p.genre}</small></span>`
  },liste);

  x.onclick=()=>{
    joue=true;
    piste(j);
  };

  return x;
});

// ===== LECTEUR =====
const L=el('div',{
  id:'lecteur'
},n);

const info=el('div',{
  className:'ligne'
},L);

const zoneProg=el('div',{
  className:'zone-prog'
},L);

const tActuel=el('span',{
  textContent:'0:00'
},zoneProg);

const prog=el('input',{
  id:'barre',
  type:'range',
  min:0,
  max:100,
  step:0.1,
  value:0
},zoneProg);

prog.setAttribute('aria-label','Position dans la musique');

const tTotal=el('span',{
  textContent:'0:00'
},zoneProg);

const cmd=el('div',{
  className:'ligne centre'
},L);

const bouton=(t,nom,cl='')=>{
  const x=el('button',{
    textContent:t,
    className:cl
  },cmd);

  x.setAttribute('aria-label',nom);
  return x;
};

const prec=bouton('⏮','Précédent');
const pp=bouton('','Lecture ou pause','rond');
const suiv=bouton('⏭','Suivant');
const alea=bouton('🔀','Lecture aléatoire','mode-aleatoire');

// ===== MODE ALEATOIRE =====
function majAleatoire(){
  alea.classList.toggle('actif',aleatoire);
  alea.setAttribute('aria-pressed',String(aleatoire));
  ecrire('aleatoire',aleatoire?'1':'0');
}

alea.onclick=()=>{
  aleatoire=!aleatoire;
  majAleatoire();
};

majAleatoire();

// ===== VOLUME =====
const lv=el('div',{
  className:'ligne'
},L);

el('span',{
  textContent:'🔉'
},lv);

const v=el('input',{
  type:'range',
  min:0,
  max:100,
  value:volume
},lv);

v.setAttribute('aria-label','Volume');

// ===== AFFICHAGE BARRE DE PROGRESSION =====
function majBarre(pct,actuel,total){
  const p=Math.max(0,Math.min(100,pct||0));
  prog.value=p;
  prog.style.background=`linear-gradient(to right,#ff2b33 ${p}%,#3a2c2e ${p}%)`;
  tActuel.textContent=fmt(actuel);
  tTotal.textContent=fmt(total);
}

// ===== AFFICHAGE =====
function maj(){
  pp.textContent=joue?'❚❚':'▶';

  ecrire('joue',joue?'1':'0');

  info.innerHTML=pochette(i)+
  `<span><b>${P[i].nom}</b><small>${P[i].genre}</small></span>`;

  titres.forEach((x,j)=>{
    x.classList.toggle('actif',i===j);
  });

  const actif=titres[i];

  if(actif){
    actif.scrollIntoView({
      block:'nearest',
      behavior:'auto'
    });
  }
}

// ===== AUDIO =====
const regle=()=>{
  if(vol)vol.gain.value=volume/100*2;
};

function sortie(){
  vol?.disconnect();
  vol=ac.createGain();
  vol.connect(ac.destination);
  regle();
}

// ===== LECTURE =====
function lance(){
  if(!joue)return;

  const f=P[i].fichier;

  if(f){
    ac?.suspend();

    if(au.dataset.f!==f){
      au.dataset.f=f;
      au.src=f;
    }

    au.volume=volume/100;

    au.play().catch(()=>{});
    return;
  }

  au.pause();

  if(!ac){
    ac=new AudioContext();

    bruitB=ac.createBuffer(
      1,
      ac.sampleRate,
      ac.sampleRate
    );

    const x=bruitB.getChannelData(0);

    for(let j=0;j<x.length;j++){
      x[j]=Math.random()*2-1;
    }

    sortie();

    setInterval(()=>{
      if(!joue||P[i].fichier||ac.state!=='running')return;

      if(suite<ac.currentTime){
        suite=ac.currentTime+.1;
      }

      while(suite<ac.currentTime+.6){
        P[i].jouer(
          pas%16,
          suite,
          Math.floor(pas/16)
        );

        pas++;
        suite+=P[i].d;

        if(pas>=512){
          if(aleatoire){
            suivante();
            return;
          }
          pas=0;
        }
      }

      if(!glisse){
        majBarre(pas/5.12,pas*P[i].d,512*P[i].d);
      }
    },100);
  }

  ac.resume();
}

// ===== CHANGEMENT DE PISTE =====
function piste(j){
  i=(j+P.length)%P.length;

  ecrire('piste',i);

  if(historique[historique.length-1]!==i){
    historique.push(i);
    if(historique.length>Math.max(1,P.length-1))historique.shift();
  }

  pas=0;
  suite=0;

  majBarre(0,0,P[i].fichier?0:512*P[i].d);

  au.pause();
  delete au.dataset.f;

  if(ac)sortie();

  maj();
  lance();
}

// ===== PISTE SUIVANTE =====
function suivante(){
  let j=i;

  if(aleatoire&&P.length>1){
    const candidats=P.map((_,idx)=>idx).filter(idx=>idx!==i&&!historique.includes(idx));
    const pool=candidats.length?candidats:P.map((_,idx)=>idx).filter(idx=>idx!==i);
    j=pool[Math.floor(Math.random()*pool.length)];
  }else{
    j=(i+1)%P.length;
  }

  joue=true;
  piste(j);
}

// ===== BOUTONS =====
prec.onclick=()=>{
  joue=true;
  piste(i-1);
};

suiv.onclick=()=>{
  suivante();
};

pp.onclick=()=>{
  joue=!joue;
  maj();

  if(joue){
    lance();
  }else{
    au.pause();
    ac?.suspend();
  }
};

// ===== EVENEMENTS =====
v.oninput=()=>{
  volume=+v.value;
  ecrire('volume',volume);
  regle();
  au.volume=volume/100;
};

prog.oninput=()=>{
  glisse=true;
  const pct=+prog.value;
  const total=P[i].fichier?au.duration:512*P[i].d;
  majBarre(pct,total?pct/100*total:0,total);
};

prog.onchange=()=>{
  const pct=+prog.value;
  if(P[i].fichier){
    if(au.duration){
      au.currentTime=pct/100*au.duration;
    }
  }else{
    pas=Math.floor(pct/100*512);
    if(ac)suite=ac.currentTime+.05;
  }
  glisse=false;
};

au.onloadedmetadata=()=>{
  if(P[i].fichier){
    majBarre(au.duration?au.currentTime/au.duration*100:0,au.currentTime,au.duration);
  }
};

au.ontimeupdate=()=>{
  if(!glisse&&au.duration){
    majBarre(au.currentTime/au.duration*100,au.currentTime,au.duration);
  }
};

au.onended=()=>{
  suivante();
};

// ===== INITIALISATION =====
historique.push(i);
maj();
majBarre(0,0,P[i].fichier?0:512*P[i].d);
lance();

['pointerdown','click','keydown','touchend'].forEach(e=>{
  addEventListener(e,lance);
});

})();