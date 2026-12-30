{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const GR=['Primera RFEF, grupo I','Primera RFEF, grupo II','Segunda RFEF, grupo I','Segunda RFEF, grupo II','Segunda RFEF, grupo III','Segunda RFEF, grupo IV','Segunda RFEF, grupo V'];
const sel=(id,lab,todos,ops)=>`<label>${lab}<select id="${id}"><option value="">${todos}</option>${ops.map(x=>`<option>${x}</option>`).join('')}</select></label>`;
$('#rev').textContent=REVISADO;
$('#f').innerHTML='<label class="q">Buscar<input id="q" type="search" autocomplete="off" placeholder="Jugador o club"></label>'+sel('gr','Grupo','Todos los grupos',GR)+sel('li','Posición','Todas',['Porteros','Defensas','Centrocampistas','Delanteros'])+sel('es','Estado','Todos',['Interés','Negociación','Muy avanzado','Descartado']);
const pinta=()=>{
  const [q,gr,li,es]=['q','gr','li','es'].map(i=>$('#'+i).value);
  const l=RUMORES.filter(r=>(!gr||r.g.includes(gr))&&(!li||r.pos===li)&&(!es||r.e===es)&&(!q||plain([r.j,r.de,r.a].join(' ')).includes(plain(q)))).sort((a,b)=>a.f<b.f?1:a.f>b.f?-1:0);
  $('#l').innerHTML=l.length?l.map(r=>`<article class="ru rm"><div class="ruh"><h3 style="margin:0;font-size:26px">${esc(r.j)}</h3><span class="es" data-e="${esc(r.e)}">${esc(r.e)}</span></div><p class="mv"><span>${esc(r.de)}</span><svg viewBox="0 0 22 14" aria-label="hacia" role="img"><path d="M1 7h18M13 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg><strong>${esc(r.a)}</strong></p><p>${esc(r.x)}</p><p class="s">${r.p?esc(r.p)+' · ':''}${esc(r.g.join(' y '))} · ${r.f.split('-').reverse().join('/')} · <a href="${esc(r.u)}">${esc(r.m)}</a></p></article>`).join(''):'<p class="note">No hay rumores con esos filtros.</p>';
};
$('#f').addEventListener('input',pinta);pinta();
const datos=c=>`${esc(c.n)}<small>${esc(c.d)} · @${esc(c.u)}</small>`;
$('#xt').textContent=INCRUSTAR?'Elige una cuenta para cargar sus publicaciones. Al hacerlo, X puede usar cookies.':'Cuentas que publican sobre estas categorías. Se abren en X.';
if(!INCRUSTAR)$('#cu').innerHTML=CUENTAS.map(c=>`<a href="https://x.com/${encodeURIComponent(c.u)}">${datos(c)}</a>`).join('');
else $('#cu').innerHTML=CUENTAS.map((c,i)=>`<button type="button" aria-pressed="false" data-i="${i}">${datos(c)}</button>`).join('');
let script;
const cargar=()=>script??=new Promise((ok,mal)=>{const s=document.createElement('script');s.src='https://platform.twitter.com/widgets.js';s.async=true;s.onload=()=>window.twttr?twttr.ready(ok):mal();s.onerror=()=>{script=null;mal()};document.head.append(s)});
let turno=0;
$('#cu').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  const c=CUENTAS[b.dataset.i],yo=++turno,t=$('#tl'),url='https://x.com/'+encodeURIComponent(c.u);
  document.querySelectorAll('#cu button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  t.innerHTML=`<p class="s">Cargando publicaciones…</p>`;
  const enlace=`<p class="s" style="margin-bottom:10px"><a href="${url}">Ver @${esc(c.u)} en X</a></p>`;
  try{
    const tw=await cargar();if(yo!==turno)return;
    t.innerHTML=enlace+'<div></div>';
    const r=await Promise.race([tw.widgets.createTimeline({sourceType:'profile',screenName:c.u},t.lastElementChild,{height:700,tweetLimit:20,dnt:true,lang:'es',theme:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}),new Promise((_,m)=>setTimeout(m,15000))]);
    if(!r)throw 0;
  }catch{if(yo===turno)t.innerHTML=`<p class="note">X no ha dejado cargar las publicaciones. Puede que un bloqueador de anuncios lo impida.</p>`+enlace}
});
}
