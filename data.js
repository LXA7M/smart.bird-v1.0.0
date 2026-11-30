/* ===== DONNÉES DU SITE : c'est ici que vous modifiez le contenu ===== */
const SITE={
  nom:'Nichoir connecté',
  contact:{nom:'Prénom Nom',tel:'00 00 00 00 00',mail:'responsable@exemple.com'},
  nichoirs:[
    {id:1,nom:'Nichoir 1',lieu:'Jardin',desc:'Le premier nichoir du projet, installé près de la maison.'},
    {id:2,nom:'Nichoir 2',lieu:'Verger',desc:'Posé sur un arbre fruitier, à l\'abri du vent.'},
    {id:3,nom:'Nichoir 3',lieu:'Lisière',desc:'Au bord du bois, le plus calme des trois.'}
  ],
  team:[
    {nom:'Prénom Nom',role:'Responsable du projet'},
    {nom:'Prénom Nom',role:'Électronique et capteurs'},
    {nom:'Prénom Nom',role:'Développement du site'},
    {nom:'Prénom Nom',role:'Photographie et vidéo'}
  ]
};

/* Image de démonstration (à supprimer quand vous aurez vos vraies photos). */
function ph(h){
  const s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},28%,36%)"/><stop offset="1" stop-color="hsl(${h+25},32%,18%)"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><polygon points="268,206 400,112 532,206" fill="#0004"/><rect x="290" y="190" width="220" height="290" rx="10" fill="#0003"/><circle cx="400" cy="300" r="42" fill="#0008"/><text x="400" y="512" fill="#fff9" font-family="sans-serif" font-size="22" text-anchor="middle">Photo de démonstration</text></svg>`;
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(s);
}

/* Photos (t:'p') et vidéos (t:'v'). n = numéro du nichoir, d = date et heure.
   Pour vos vrais fichiers, remplacez la génération ci-dessous par une liste :
   {t:'p',n:1,d:new Date('2026-11-30T09:42'),src:'media/photos/nichoir1-0942.jpg',best:true}   // best:true = affichée dans « Meilleures photos »
   {t:'v',n:1,d:new Date('2026-11-29T11:20'),src:'media/videos/nichoir1-1120.mp4',poster:'media/photos/nichoir1-1120.jpg'} */
const MEDIAS=[];
[[6,42],[9,15],[13,30],[18,5]].forEach(([H,M],k)=>SITE.nichoirs.forEach(n=>{
  for(let j=0;j<5;j++){
    const d=new Date();d.setDate(d.getDate()-j);d.setHours(H,M+n.id*7,0,0);
    if(d>new Date())continue;
    MEDIAS.push({t:'p',n:n.id,id:`p${n.id}-${j}-${k}`,d,src:ph(n.id*70+k*25),best:(n.id+j+k)%5===0});
  }
}));
SITE.nichoirs.forEach(n=>[1,3].forEach(j=>{
  const d=new Date();d.setDate(d.getDate()-j);d.setHours(11,20+n.id,0,0);
  MEDIAS.push({t:'v',n:n.id,id:`v${n.id}-${j}`,d,src:`media/videos/nichoir${n.id}-j${j}.mp4`,poster:ph(n.id*70+200)});
}));
MEDIAS.sort((a,b)=>b.d-a.d);

/* ===== Configuration et espace admin =====
   CONFIG : collez ici (à la place de la ligne ci-dessous) ce que copie le bouton
   « Copier la configuration » de l'espace admin, pour publier vos modifications. */
const CONFIG={};
/* Identifiants admin : seule l'empreinte (SHA-256) est stockée, pas le mot de passe. */
const ADMIN={sel:'nichoir-connecte',hash:'73b5f4fa7c9d8df9eed0f0ebeff78ff4cd5a9b7d32307fd67efe88c5a84ed4b8'};
MEDIAS.forEach(m=>{m.id=m.id||m.n+'_'+(+m.d)});
(function(){
  let l={};try{l=JSON.parse(localStorage.getItem('nc_cfg')||'{}')}catch(e){}
  const o={...CONFIG,...l};
  if(o.contact)Object.assign(SITE.contact,o.contact);
  (o.nichoirs||[]).forEach(x=>Object.assign(SITE.nichoirs.find(n=>n.id===x.id)||{},x));
  if(o.best)MEDIAS.forEach(m=>{if(m.t==='p')m.best=o.best.includes(m.id)});
})();
