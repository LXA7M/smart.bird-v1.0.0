const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const cur=document.body.dataset.page,C=SITE.contact;
document.documentElement.classList.add('js');

/* Formats */
const p2=n=>String(n).padStart(2,'0');
const fh=d=>p2(d.getHours())+'h'+p2(d.getMinutes());
const fd=d=>d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const fc=d=>d.toLocaleDateString('fr-FR')+' à '+fh(d);
const nom=id=>{const n=SITE.nichoirs.find(x=>x.id==id);return `${n.nom} (${n.lieu})`};
const fn=m=>`nichoir${m.n}-${m.d.getFullYear()}${p2(m.d.getMonth()+1)}${p2(m.d.getDate())}-${p2(m.d.getHours())}${p2(m.d.getMinutes())}.${m.src.startsWith('data:')?'svg':m.src.split('.').pop()}`;

/* Navigation et pied de page */
const NAV=[['index','Accueil'],['histoire','Histoire'],['projet','Projet'],['photos','Photos'],['meilleures','Meilleures'],['carrousel','Carrousel'],['historique','Historique'],['nichoirs','Nichoirs'],['equipe','Équipe'],['contact','Contact']];
$('#nav').innerHTML=`<div class="wrap"><a class="logo" href="index.html">${SITE.nom}</a><nav aria-label="Navigation">${NAV.map(([p,t])=>`<a href="${p}.html"${p===cur||(p==='nichoirs'&&cur==='nichoir')?' aria-current="page"':''}>${t}</a>`).join('')}</nav><button class="bell" aria-label="Notifications" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4"/></svg><i class="bd" hidden></i></button></div>`;
$('#foot').innerHTML=`<div class="wrap"><div><strong>${SITE.nom}</strong><br>Responsable : ${C.nom}</div><div><a href="tel:${C.tel.replace(/\s/g,'')}">${C.tel}</a><a href="mailto:${C.mail}">${C.mail}</a><a class="admin-link" href="admin.html">Espace admin</a></div></div>`;

/* Apparition douce au défilement */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
const reveal=r=>$$('.rv:not(.in)',r).forEach(el=>io.observe(el));
reveal(document);

/* Photo en grand */
function lightbox(m){
  let d=$('#lb');
  if(!d){
    d=document.createElement('dialog');d.id='lb';
    d.innerHTML='<button class="x" aria-label="Fermer">✕</button><img alt=""><div class="cap"><div><strong></strong><time></time></div><a class="btn">Télécharger</a></div>';
    d.onclick=e=>{if(e.target===d||e.target.closest('.x'))d.close()};
    document.body.append(d);
  }
  const i=$('img',d),a=$('a',d);
  i.src=m.src;i.alt='Photo du '+nom(m.n);
  $('strong',d).textContent=nom(m.n);
  $('time',d).textContent=fd(m.d)+' à '+fh(m.d);
  a.href=m.src;a.download=fn(m);
  d.showModal();
}

/* Liste ou grille de photos */
function listPhotos(el,items,view){
  el.dataset.view=view;
  el.innerHTML=items.map((m,i)=>`<article class="ph rv" style="--d:${(i%8)*45}ms"><button class="th" data-i="${i}" aria-label="Agrandir la photo"><img loading="lazy" src="${m.src}" alt="Photo du ${nom(m.n)}"></button><div class="mt"><strong>${nom(m.n)}</strong><time datetime="${m.d.toISOString()}">${fd(m.d)} à ${fh(m.d)}</time></div><a class="btn ghost sm" href="${m.src}" download="${fn(m)}">Télécharger</a></article>`).join('')||'<p class="empty">Aucune photo pour cette sélection.</p>';
  $$('.th',el).forEach(b=>b.onclick=()=>lightbox(items[b.dataset.i]));
  reveal(el);
}

function gallery(host,items,withDays){
  let day='all',view='list';
  host.innerHTML=`<div class="bar">${withDays?'<div class="seg days" role="group" aria-label="Jour"></div>':'<span></span>'}<div class="seg" role="group" aria-label="Affichage"><button data-v="list" aria-pressed="true">Liste</button><button data-v="grid" aria-pressed="false">Grille</button></div></div><div class="ph-wrap"></div>`;
  const out=$('.ph-wrap',host),vbox=$('.bar>.seg:last-child',host);
  const draw=()=>listPhotos(out,items.filter(m=>day==='all'||m.d.toDateString()===day),view);
  const sync=(box,k,v)=>$$('button',box).forEach(b=>b.setAttribute('aria-pressed',b.dataset[k]===v));
  if(withDays){
    const box=$('.days',host),t0=new Date().setHours(0,0,0,0);
    const ds=[...new Set(items.map(m=>m.d.toDateString()))];
    box.innerHTML='<button data-d="all" aria-pressed="true">Tous</button>'+ds.map(s=>{
      const k=Math.round((t0-new Date(s).setHours(0,0,0,0))/864e5);
      return `<button data-d="${s}" aria-pressed="false">${k===0?"Aujourd'hui":k===1?'Hier':new Date(s).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'})}</button>`;
    }).join('');
    box.onclick=e=>{const b=e.target.closest('button');if(!b)return;day=b.dataset.d;sync(box,'d',day);draw()};
  }
  vbox.onclick=e=>{const b=e.target.closest('button');if(!b)return;view=b.dataset.v;sync(vbox,'v',view);draw()};
  draw();
}

/* Pages */
if(cur==='index'){
  const m=MEDIAS.find(x=>x.t==='p');
  $('#latest').innerHTML=`<img src="${m.src}" alt="Dernière photo du ${nom(m.n)}"><figcaption><strong>Dernière photo</strong><span>${nom(m.n)}, ${fc(m.d)}</span></figcaption>`;
}

if(cur==='photos')gallery($('#g'),MEDIAS.filter(m=>m.t==='p'),true);

if(cur==='historique'){
  const host=$('#ev'),sel=$('#flt');
  sel.innerHTML='<option value="0">Tous les nichoirs</option>'+SITE.nichoirs.map(n=>`<option value="${n.id}">${n.nom} (${n.lieu})</option>`).join('');
  const draw=()=>{
    const id=+sel.value;
    host.innerHTML=MEDIAS.filter(m=>!id||m.n===id).map((m,i)=>`<li class="ev rv" style="--d:${(i%8)*40}ms"><div><b>${fh(m.d)}</b><span>${m.d.toLocaleDateString('fr-FR')}</span></div><div><strong>${m.t==='v'?'Vidéo enregistrée':'Photo enregistrée'}</strong><span>${nom(m.n)}</span></div><a href="nichoir.html?id=${m.n}">Consulter</a></li>`).join('');
    reveal(host);
  };
  sel.onchange=draw;draw();
}

if(cur==='nichoirs'){
  $('#nl').innerHTML=SITE.nichoirs.map((n,i)=>{
    const ms=MEDIAS.filter(m=>m.n===n.id),ps=ms.filter(m=>m.t==='p');
    return `<a class="nc rv" href="nichoir.html?id=${n.id}" style="--d:${i*80}ms"><img src="${ps[0].src}" alt=""><div><h2>${n.nom}</h2><p>${n.lieu}</p><small>${ps.length} photos et ${ms.length-ps.length} vidéos. Dernière photo le ${fc(ps[0].d)}.</small></div></a>`;
  }).join('');
  reveal($('#nl'));
}

if(cur==='nichoir'){
  const id=+new URLSearchParams(location.search).get('id')||1;
  const n=SITE.nichoirs.find(x=>x.id===id)||SITE.nichoirs[0],ms=MEDIAS.filter(m=>m.n===n.id);
  document.title=`${n.nom} · ${SITE.nom}`;
  $('#nm').textContent=`${n.nom} (${n.lieu})`;$('#ds').textContent=n.desc;
  const host=$('#g'),tabs=$('#tabs');
  const show=t=>{
    if(t==='p')return gallery(host,ms.filter(m=>m.t==='p'),true);
    const vs=ms.filter(m=>m.t==='v');
    host.innerHTML=vs.length?'<div class="vids">'+vs.map((m,i)=>`<article class="vd rv" style="--d:${i*70}ms"><video controls preload="none" poster="${m.poster}"><source src="${m.src}" type="video/mp4"></video><div class="mt"><strong>Vidéo</strong><time datetime="${m.d.toISOString()}">${fd(m.d)} à ${fh(m.d)}</time></div><a class="btn ghost sm" href="${m.src}" download="${fn(m)}">Télécharger</a></article>`).join('')+'</div>':'<p class="empty">Aucune vidéo pour ce nichoir.</p>';
    reveal(host);
  };
  tabs.onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('button',tabs).forEach(x=>x.setAttribute('aria-pressed',x===b));show(b.dataset.t)};
  show('p');
}

if(cur==='equipe'){
  $('#tm').innerHTML=SITE.team.map((p,i)=>`<div class="pe rv" style="--d:${i*80}ms"><div class="av">${p.nom.split(' ').map(w=>w[0]).join('').slice(0,2)}</div><strong>${p.nom}</strong><br><span>${p.role}</span></div>`).join('');
  reveal($('#tm'));
}

/* ===== Mosaïque des meilleures photos ===== */
function mosaic(g,bs){
  g.innerHTML=bs.map((m,i)=>`<figure class="bp rv${i?'':' big'}" style="--d:${i*60}ms"><button class="th" data-i="${i}" aria-label="Agrandir la photo"><img loading="lazy" src="${m.src}" alt="Photo du ${nom(m.n)}"></button><figcaption><strong>${nom(m.n)}</strong><span>${fc(m.d)}</span></figcaption></figure>`).join('');
  $$('.th',g).forEach(b=>b.onclick=()=>lightbox(bs[b.dataset.i]));
  reveal(g);
}
const BEST=MEDIAS.filter(m=>m.t==='p'&&m.best);
if(cur==='meilleures')mosaic($('#bm'),BEST);
if(cur==='index')mosaic($('#bh'),BEST.slice(0,5));

/* ===== Carrousel ===== */
if(cur==='carrousel'){
  const ps=MEDIAS.filter(m=>m.t==='p').slice(0,10),tr=$('#tr'),dots=$('#dots'),car=$('#car');let k=0,hold=false;
  tr.innerHTML=ps.map(m=>`<figure class="slide"><img src="${m.src}" alt="Photo du ${nom(m.n)}"><figcaption><strong>${nom(m.n)}</strong><span>${fd(m.d)} à ${fh(m.d)}</span></figcaption></figure>`).join('');
  dots.innerHTML=ps.map((_,i)=>`<button aria-label="Photo ${i+1}"></button>`).join('');
  const sl=$$('.slide',tr),step=()=>sl[0].offsetWidth+16;
  const go=i=>tr.scrollTo({left:Math.max(0,Math.min(i,sl.length-1))*step(),behavior:'smooth'});
  const mark=()=>{k=Math.round(tr.scrollLeft/step());sl.forEach((s,i)=>s.classList.toggle('on',i===k));$$('button',dots).forEach((b,i)=>i===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))};
  tr.onscroll=()=>requestAnimationFrame(mark);mark();
  $('.prev').onclick=()=>go(k-1);$('.next').onclick=()=>go(k+1);
  $$('button',dots).forEach((b,i)=>b.onclick=()=>go(i));
  tr.onkeydown=e=>{if(e.key==='ArrowRight')go(k+1);if(e.key==='ArrowLeft')go(k-1)};
  const setHold=v=>{hold=v;dots.classList.toggle('pause',v)};
  ['mouseenter','focusin'].forEach(v=>car.addEventListener(v,()=>setHold(true)));
  ['mouseleave','focusout'].forEach(v=>car.addEventListener(v,()=>setHold(false)));
  car.addEventListener('touchstart',()=>setHold(true),{passive:true});
  car.addEventListener('touchend',()=>setTimeout(()=>setHold(false),4000));
  /* la barre de progression du point actif pilote le défilement automatique */
  dots.addEventListener('animationend',e=>{if(e.animationName==='fill')go(k+1>=sl.length?0:k+1)});
}

/* ===== Contact ===== */
if(cur==='contact'){
  $('#co').innerHTML=`<h2>${C.nom}</h2><p>Responsable du projet</p><a href="tel:${C.tel.replace(/\s/g,'')}">${C.tel}</a><a href="mailto:${C.mail}">${C.mail}</a>`;
  $('#cf').onsubmit=e=>{
    e.preventDefault();const f=new FormData(e.target);
    location.href=`mailto:${C.mail}?subject=${encodeURIComponent('Message de '+f.get('nom'))}&body=${encodeURIComponent(f.get('msg')+'\n\n'+f.get('nom')+' ('+f.get('mail')+')')}`;
    notify('Message prêt','Votre messagerie va s\'ouvrir pour l\'envoi.');e.target.reset();
  };
}

/* ===== Notifications ===== */
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7v9H4z" fill="#1E293B"/><circle cx="12" cy="14" r="2.3" fill="#9FD3B5"/></svg>';
const evt=m=>m.t==='v'?'Nouvelle vidéo':'Nouvelle photo';
let tbox;
function notify(titre,texte,lien){
  if(!tbox){tbox=document.createElement('div');tbox.className='toasts';tbox.setAttribute('role','status');document.body.append(tbox)}
  const t=document.createElement(lien?'a':'div');t.className='toast';if(lien)t.href=lien;
  t.innerHTML=`<span class="ti">${ICO}</span><span class="tb"><span class="tm"><small>${SITE.nom}</small><small>maintenant</small></span><strong>${titre}</strong><span>${texte}</span></span>`;
  tbox.append(t);
  const off=()=>{t.classList.add('out');setTimeout(()=>t.remove(),450)};
  t.addEventListener('click',off);setTimeout(off,6000);
  if('Notification' in window&&Notification.permission==='granted'&&document.hidden)new Notification(titre,{body:texte});
}
if(!store.get('nc_read'))store.set('nc_read',Date.now()-864e5);
const bell=$('.bell'),panel=document.createElement('div');
panel.className='np';panel.hidden=true;
panel.innerHTML=`<h2>Notifications</h2><ul>${MEDIAS.slice(0,8).map(m=>`<li><a href="nichoir.html?id=${m.n}"><span class="ti">${ICO}</span><span><strong>${evt(m)}</strong><br><small>${nom(m.n)}, ${fc(m.d)}</small></span></a></li>`).join('')}</ul>${'Notification' in window&&Notification.permission==='default'?'<button class="btn ghost sm" id="allow">Activer sur cet appareil</button>':''}`;
document.body.append(panel);
const badge=()=>{const n=MEDIAS.filter(m=>+m.d>+store.get('nc_read')).length,b=$('.bd',bell);b.hidden=!n;b.textContent=n>9?'9+':n};
const closeP=()=>{panel.hidden=true;bell.setAttribute('aria-expanded','false')};
bell.onclick=e=>{e.stopPropagation();const open=panel.hidden;panel.hidden=!open;bell.setAttribute('aria-expanded',String(open));if(open){store.set('nc_read',Date.now());badge()}};
document.addEventListener('click',e=>{if(!panel.contains(e.target))closeP()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeP()});
const allow=$('#allow');
if(allow)allow.onclick=()=>Notification.requestPermission().then(p=>{if(p==='granted')notify('Notifications activées','Vous serez prévenu à chaque nouvelle photo.')});
document.addEventListener('click',e=>{const a=e.target.closest('a[download]');if(a)notify('Téléchargement lancé',a.getAttribute('download'))});
badge();
{
  const last=+store.get('nc_toast')||0,news=MEDIAS.filter(m=>+m.d>last);
  setTimeout(()=>{
    if(!news.length)return;
    if(last&&news.length>1)notify(news.length+' nouveautés','Photos et vidéos depuis votre dernière visite.','historique.html');
    else notify(evt(news[0]),`${nom(news[0].n)}, ${fc(news[0].d)}`,`nichoir.html?id=${news[0].n}`);
    store.set('nc_toast',+news[0].d);
  },1400);
}

/* ===== Barre du haut : lentille « verre liquide » ===== */
{
  const nv=$('#nav nav'),lq=document.createElement('i');
  lq.className='lq';nv.prepend(lq);
  const rest=$('a[aria-current]',nv);
  const to=a=>{if(!a){lq.style.opacity=0;return}lq.style.setProperty('--x',a.offsetLeft+'px');lq.style.setProperty('--w',a.offsetWidth+'px');lq.style.opacity=1};
  to(rest);
  requestAnimationFrame(()=>requestAnimationFrame(()=>lq.classList.add('rdy')));
  $$('a',nv).forEach(a=>{a.addEventListener('mouseenter',()=>to(a));a.addEventListener('focus',()=>to(a))});
  nv.addEventListener('mouseleave',()=>to(rest));
  nv.addEventListener('focusout',()=>to(rest));
  nv.addEventListener('mousemove',e=>lq.style.setProperty('--mx',(e.clientX-lq.getBoundingClientRect().left)+'px'));
  addEventListener('resize',()=>to(rest));
  if(document.fonts)document.fonts.ready.then(()=>to(rest));
}

/* ===== Espace admin ===== */
if(cur==='admin'){
  const ad=$('#ad'),ses=(k,v)=>{try{return v===undefined?sessionStorage.getItem(k):sessionStorage.setItem(k,v)}catch(e){return null}};
  const sha=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const login=()=>{
    $('#at').textContent='Espace admin';$('#ap').textContent='Connectez-vous pour modifier le site.';
    ad.innerHTML=`<form class="form lg" id="lf"><span class="lk"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2.5"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/></svg></span><label>Identifiant<input name="u" required autocomplete="username" autocapitalize="off"></label><label>Mot de passe<input name="p" type="password" required autocomplete="current-password"></label><p class="err" role="alert" hidden></p><button class="btn">Se connecter</button></form>`;
    const f=$('#lf'),err=$('.err',f);let fails=0,until=0;
    const bad=m=>{err.textContent=m;err.hidden=false;f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake')};
    f.onsubmit=async e=>{
      e.preventDefault();
      const w=Math.ceil((until-Date.now())/1000);
      if(w>0)return bad(`Trop d'essais. Réessayez dans ${w} s.`);
      if(!(window.crypto&&crypto.subtle))return bad('Ouvrez le site avec Live Server (http://localhost) pour utiliser la connexion.');
      const d=new FormData(f);
      const h=await sha(`${ADMIN.sel}|${String(d.get('u')).trim().toLowerCase()}|${d.get('p')}`);
      if(h===ADMIN.hash){ses('nc_admin','1');panel()}
      else{if(++fails>=5){until=Date.now()+30000;fails=0}bad('Identifiant ou mot de passe incorrect.')}
    };
  };
  const panel=()=>{
    $('#at').textContent='Administration';$('#ap').textContent='Modifiez les informations du site.';
    ad.innerHTML=`<form class="form adm" id="af">
<div class="bar"><span></span><button type="button" class="btn ghost sm" id="out">Se déconnecter</button></div>
<section class="ac"><h2>Responsable</h2><div class="row"><label>Nom<input name="c_nom" value="${esc(C.nom)}"></label><label>Téléphone<input name="c_tel" value="${esc(C.tel)}"></label><label>E-mail<input type="email" name="c_mail" value="${esc(C.mail)}"></label></div></section>
<section class="ac"><h2>Nichoirs</h2>${SITE.nichoirs.map(n=>`<div class="sub"><div class="row"><label>Nom<input name="n${n.id}_nom" value="${esc(n.nom)}"></label><label>Lieu<input name="n${n.id}_lieu" value="${esc(n.lieu)}"></label></div><label>Description<input name="n${n.id}_desc" value="${esc(n.desc)}"></label></div>`).join('')}</section>
<section class="ac"><h2>Meilleures photos</h2><p class="hint">Touchez une photo pour l'ajouter ou la retirer des favorites.</p><div class="pick">${MEDIAS.filter(m=>m.t==='p').map(m=>`<button type="button" class="pk" data-id="${m.id}" aria-pressed="${!!m.best}" aria-label="${nom(m.n)}, ${fc(m.d)}"><img loading="lazy" src="${m.src}" alt=""></button>`).join('')}</div></section>
<div class="sv"><button class="btn">Enregistrer</button><button type="button" class="btn ghost" id="cp">Copier la configuration</button><button type="button" class="btn ghost" id="rs">Réinitialiser</button></div></form>`;
    const read=()=>{const f=new FormData($('#af'));return{contact:{nom:f.get('c_nom'),tel:f.get('c_tel'),mail:f.get('c_mail')},nichoirs:SITE.nichoirs.map(n=>({id:n.id,nom:f.get(`n${n.id}_nom`),lieu:f.get(`n${n.id}_lieu`),desc:f.get(`n${n.id}_desc`)})),best:$$('.pk[aria-pressed=true]').map(b=>b.dataset.id)}};
    $$('.pk').forEach(b=>b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true'));
    $('#af').onsubmit=e=>{e.preventDefault();store.set('nc_cfg',JSON.stringify(read()));notify('Modifications enregistrées','Elles s\'affichent sur ce navigateur dès le prochain chargement.')};
    $('#cp').onclick=()=>{const t='const CONFIG='+JSON.stringify(read(),null,2)+';';(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>notify('Configuration copiée','Collez-la dans js/data.js à la place de const CONFIG={};'),()=>notify('Copie impossible','Votre navigateur bloque le presse-papiers.'))};
    $('#rs').onclick=()=>{store.set('nc_cfg','');location.reload()};
    $('#out').onclick=()=>{ses('nc_admin','');login()};
  };
  ses('nc_admin')==='1'?panel():login();
}
