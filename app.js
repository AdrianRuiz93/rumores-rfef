{
const $=s=>document.getElementById(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const iso=d=>new Date(d).toLocaleDateString('sv',{timeZone:'Europe/Madrid'});
const HOY=iso(Date.now()),AYER=iso(Date.now()-864e5);
const dia=f=>{const [,m,d]=f.split('-');return f===HOY?'Hoy':f===AYER?'Ayer':`${+d} de ${MES[m-1]}`};
const ic=p=>`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${p}"/></svg>`;
const SUBE=ic('M8 15V2M2 8l6-6 6 6'),BAJA=ic('M8 1v13M2 8l6 6 6-6');
const IC={Fichaje:SUBE,Traspaso:SUBE,Baja:BAJA,'Cesión':ic('M1 5h13M10 1l4 4-4 4M15 11H2M6 7l-4 4 4 4'),Vuelta:ic('M5 1L1 5l4 4M1 5h9a4 4 0 0 1 0 9H4')};
const orden=l=>[...l].sort((a,b)=>b.f.localeCompare(a.f));
const M=orden(MOVIMIENTOS),R=orden(RUMORES);

// Qué equipos de la lista aparecen en un texto como "Vuelta al Lugo" o "Atlètic Balears (cedido)"
const CL={};for(const g in EQUIPOS)for(const c of EQUIPOS[g])CL[plain(c)]=c;
for(const a in ALIAS)CL[plain(a)]=ALIAS[a];
const club=t=>{const s=plain(t||'').replace(/\(.*?\)/g,'').replace(/^(vuelta|fin de su cesion) (al|del|a|de) /,'').trim();return CL[s]};
const clubes=t=>{const u=club(t);return u?[u]:(t||'').split(/, | o /).map(club).filter(Boolean)};
for(const r of [...M,...R]){r.cd=clubes(r.de);r.ca=clubes(r.a)}
const SIN=/^(sin dato|destino sin confirmar|sin destino conocido)$/i;
const urlClub=c=>'#equipos?'+new URLSearchParams({club:c});
const nom=t=>{const c=club(t);return c?`<a href="${esc(urlClub(c))}">${esc(t)}</a>`:esc(t)};
const va=r=>`<div class="va">${r.de&&!SIN.test(r.de)?`<p class="o">${BAJA}<span><span class="vh">Sale de </span>${nom(r.de)}</span></p>`:''}${r.a&&!SIN.test(r.a)?`<p class="i">${SUBE}<span><span class="vh">Llega a </span>${nom(r.a)}</span></p>`:''}</div>`;
const fuente=r=>`<a href="${esc(r.u)}">${esc(r.m)}</a>`;
const NIV={'Interés':1,'Negociación':2,'Muy avanzado':3};
const estado=r=>`<div class="es" data-e="${esc(r.e)}">${NIV[r.e]?`<span aria-hidden="true">${[1,2,3].map(k=>`<i${k<=NIV[r.e]?' class="on"':''}></i>`).join('')}</span>`:''}${esc(r.e)}</div>`;

// Tablón de la portada
let n=0;
const tablero=()=>{const m=M[n];if(!m)return;
  $('led').innerHTML=`<b>${esc(m.j)}</b>${m.de&&!SIN.test(m.de)?`<div class="o">${BAJA}<span>${esc(m.de)}</span></div>`:''}${m.a&&!SIN.test(m.a)?`<div class="i">${SUBE}<span>${esc(m.a)}</span></div>`:''}<small>${esc([m.t,m.p&&m.p.toLowerCase(),dia(m.f).toLowerCase()].filter(Boolean).join(', '))}</small>`;
  $('ct').textContent=`${n+1} de ${M.length}`};
$('an').onclick=()=>{n=(n-1+M.length)%M.length;tablero()};$('si').onclick=()=>{n=(n+1)%M.length;tablero()};tablero();
$('rev').textContent=REVISADO;
$('gr').insertAdjacentHTML('beforeend',Object.keys(EQUIPOS).map(g=>`<option value="${g}">${g.replace(' RFEF, grupo',' RFEF,')}</option>`).join(''));
$('cl').innerHTML=CUENTAS.map(c=>`<a href="https://x.com/${encodeURIComponent(c.u)}"><b>@${esc(c.u)}</b>${esc([c.n,c.d].filter(Boolean).join('. '))}</a>`).join('');

// El estado (sección, filtros, equipo) vive en la dirección, para poder compartirla
const VISTAS=['movimientos','rumores','equipos','cuentas'],S={};
let vista,verM,verR;
const lee=()=>{const [v,p]=location.hash.slice(1).split('?'),u=new URLSearchParams(p);
  vista=VISTAS.includes(v)?v:'movimientos';for(const k of ['q','grupo','pos','tipo','estado','club'])S[k]=u.get(k)||'';
  if(S.club)S.club=club(S.club)||'';verM=verR=0;
  $('q').value=S.q;$('gr').value=S.grupo;$('li').value=S.pos;S.grupo=$('gr').value;S.pos=$('li').value};
const dir=(v,quita=[])=>{const u=new URLSearchParams();for(const k in S)if(S[k]&&k!=='club'&&!quita.includes(k))u.set(k,S[k]);return '#'+v+(u.size?'?'+u:'')};
const guarda=()=>{history.replaceState(null,'',dir(vista));verM=verR=0;pinta()};

const pasa=r=>(!S.grupo||r.g.includes(S.grupo))&&(!S.pos||r.pos===S.pos)&&(!S.q||plain([r.j,r.de,r.a].join(' ')).includes(plain(S.q.trim())));
const chips=(id,clave,campo,l,op)=>{const nu=o=>l.filter(r=>r[campo]===o).length;
  $(id).innerHTML=[['','Todos',l.length],...op.map(([o,t])=>[o,t,nu(o)])].filter(([o,,c])=>!o||c||S[clave]===o).map(([o,t,c])=>`<button type="button" data-v="${o}" aria-pressed="${S[clave]===o}">${t}<span>${c}</span></button>`).join('')};
for(const [id,k] of [['cm','tipo'],['cr','estado']])$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.v;S[k]=v;guarda();$(id).querySelector(`[data-v="${v}"]`).focus()};
const nada=t=>`<p class="no">${t} <button type="button" data-borra>Quitar los filtros</button></p>`;

const movs=()=>{const b=M.filter(pasa);chips('cm','tipo','t',b,[['Fichaje','Fichajes'],['Cesión','Cesiones'],['Traspaso','Traspasos'],['Vuelta','Vueltas'],['Baja','Bajas']]);
  const l=b.filter(m=>!S.tipo||m.t===S.tipo),v=l.slice(0,15+verM),ds=[...new Set(v.map(m=>m.f))];
  $('ml').innerHTML=ds.map(f=>`<div class="dia"><h3>${dia(f)}</h3><div>${v.filter(m=>m.f===f).map(m=>`<article class="mo"><div class="tp" data-t="${esc(m.t)}">${IC[m.t]||SUBE}</div><div><strong>${esc(m.j)}</strong><small>${esc([m.t,m.p&&m.p.toLowerCase()].filter(Boolean).join(', '))}</small></div>${va(m)}<small class="fu">${m.n?esc(m.n)+'.<br>':''}${fuente(m)}</small></article>`).join('')}</div></div>`).join('')||nada('No hay movimientos con esos filtros.');
  $('mm').hidden=v.length>=l.length};
const rums=()=>{const b=R.filter(pasa);chips('cr','estado','e',b,[['Muy avanzado','Muy avanzados'],['Negociación','En negociación'],['Interés','Con interés'],['Descartado','Descartados']]);
  const l=b.filter(r=>!S.estado||r.e===S.estado),v=l.slice(0,12+verR);
  $('rl').innerHTML=v.map(r=>`<article class="ru">${estado(r)}<h3>${esc(r.j)}</h3>${va(r)}<p>${esc(r.x)}</p><small class="fu pi">${r.p?esc(r.p)+', ':''}${r.p?dia(r.f).toLowerCase():dia(r.f)}<br>${fuente(r)}</small></article>`).join('')||nada('No hay rumores con esos filtros.');
  $('mr').hidden=v.length>=l.length};
const de=c=>({al:M.filter(m=>m.ca.includes(c)),ba:M.filter(m=>m.cd.includes(c)&&!m.ca.includes(c)),ru:R.filter(r=>r.ca.includes(c)||r.cd.includes(c))});
const num=(x,cl,i,t)=>x?`<span class="n ${cl}">${i}${x}<span class="vh"> ${t}</span></span>`:'';
const eqs=()=>{
  if(S.club){const c=S.club,d=de(c),g=Object.keys(EQUIPOS).find(k=>EQUIPOS[k].includes(c));
    const it=(l,v)=>l.map(r=>`<article><strong>${esc(r.j)}</strong>${r.e?estado(r):''}${v(r)}<small class="fu">${esc([r.t,r.p&&(r.t?r.p.toLowerCase():r.p),dia(r.f).toLowerCase()].filter(Boolean).join(', '))}<br>${fuente(r)}</small></article>`).join('');
    const col=(k,t,l,v,no)=>`<div class="${k}"><h3>${t}</h3>${it(l,v)||`<p class="no">${no}</p>`}</div>`;
    $('el').innerHTML=`<a class="vu" href="${esc(dir('equipos'))}">Ver todos los equipos</a><h2>${esc(c)}</h2><p class="sub">${esc(g)}</p><div class="fc"><button type="button" id="sh">Compartir</button><a href="https://x.com/search?${esc(new URLSearchParams({q:`"${c}" (fichaje OR rumor OR cesión OR oficial)`,f:'live'}))}">Buscar lo último en X</a></div><div class="co">${col('al','Altas',d.al,va,'Sin altas registradas aquí todavía.')}${col('ba','Bajas',d.ba,va,'Sin bajas registradas aquí todavía.')}${col('ru0','Rumores',d.ru,r=>va(r)+`<p>${esc(r.x)}</p>`,'Sin rumores publicados.')}</div>`;
    $('sh').onclick=async()=>{const url=location.href,text=`Altas, bajas y rumores: ${c}`;if(navigator.share)try{await navigator.share({title:text,url})}catch{}else{try{await navigator.clipboard.writeText(url);$('sh').textContent='Enlace copiado'}catch{$('sh').textContent='Copia la dirección del navegador'}}};
    return}
  const q=plain(S.q.trim()),ancho=innerWidth>600;
  const gs=Object.keys(EQUIPOS).filter(g=>!S.grupo||g===S.grupo).map(g=>[g,EQUIPOS[g].filter(c=>!q||plain(c).includes(q))]).filter(x=>x[1].length);
  $('el').innerHTML=`<h2>Equipos</h2><p class="sub">Toca un equipo para ver sus altas, bajas y rumores.</p><div class="ley"><span class="eq"><span class="n i">${SUBE}</span>Altas</span><span class="eq"><span class="n o">${BAJA}</span>Bajas</span><span class="eq"><span class="n r">1</span>Rumores</span></div><div class="gs">${gs.map(([g,l],i)=>`<details${ancho||q||S.grupo||!i?' open':''}><summary>${g}</summary>${l.map(c=>{const d=de(c),t=d.al.length+d.ba.length+d.ru.length;return `<a class="eq${t?'':' va0'}" href="${esc(urlClub(c))}"><span>${esc(c)}</span>${num(d.al.length,'i',SUBE,'altas')}${num(d.ba.length,'o',BAJA,'bajas')}${num(d.ru.length,'r','','rumores')}</a>`}).join('')}</details>`).join('')||nada('No hay equipos con ese nombre.')}</div>`};

const pinta=()=>{
  for(const v of VISTAS)$('v-'+v).hidden=v!==vista;
  for(const a of $('nav').children){const v=a.hash.slice(1).split('?')[0];a.href=dir(v);v===vista?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
  $('fil').hidden=vista==='cuentas'||!!S.club;$('lp').hidden=vista==='equipos';$('fil').classList.toggle('sin',vista==='equipos');
  ({movimientos:movs,rumores:rums,equipos:eqs,cuentas(){}})[vista]()};
for(const [i,k] of [['q','q'],['gr','grupo'],['li','pos']])$(i).addEventListener('input',()=>{S[k]=$(i).value;guarda()});
$('mm').onclick=()=>{verM+=15;movs()};$('mr').onclick=()=>{verR+=12;rums()};
$('main').addEventListener('click',e=>{if(e.target.closest('[data-borra]')){for(const k in S)S[k]='';$('q').value=$('gr').value=$('li').value='';guarda()}});
addEventListener('hashchange',()=>{lee();pinta();const t=$('main').offsetTop-document.querySelector('.bar').offsetHeight;if(scrollY>t||S.club)scrollTo(0,t)});
lee();pinta();if(location.hash)scrollTo(0,$('main').offsetTop-document.querySelector('.bar').offsetHeight);
}
