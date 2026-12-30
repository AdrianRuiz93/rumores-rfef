{
const $=s=>document.getElementById(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const GR=['Primera RFEF, grupo I','Primera RFEF, grupo II','Segunda RFEF, grupo I','Segunda RFEF, grupo II','Segunda RFEF, grupo III','Segunda RFEF, grupo IV','Segunda RFEF, grupo V'];
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const dia=f=>{const [,m,d]=f.split('-');return `${+d} de ${MES[m-1]}`};
const fl=d=>`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d?'M8 15V2M2 8l6-6 6 6':'M8 1v13M2 8l6 6 6-6'}" fill="none" stroke="currentColor" stroke-width="3"/></svg>`;
const va=(c,d,t)=>`<span class="${c}">${fl(d)}<i><i class="vh">${d?'Llega a':'Sale de'} </i>${esc(t)}</i></span>`;
const orden=l=>[...l].sort((a,b)=>b.f.localeCompare(a.f));
const M=orden(MOVIMIENTOS),R=orden(RUMORES);
$('rev').textContent=REVISADO;
$('gr').insertAdjacentHTML('beforeend',GR.map(g=>`<option>${g}</option>`).join(''));
let n=0;
const tablero=()=>{const m=M[n];
  $('led').innerHTML=`<b>${esc(m.j)}</b>${m.de?`<div class="o">${fl(0)}<span>${esc(m.de)}</span></div>`:''}<div class="i">${fl(1)}<span>${esc(m.a)}</span></div><small>${esc([m.t,m.p,dia(m.f)].filter(Boolean).join(' · '))}</small>`;
  $('ct').textContent=`${n+1} de ${M.length}`};
$('an').onclick=()=>{n=(n-1+M.length)%M.length;tablero()};$('si').onclick=()=>{n=(n+1)%M.length;tablero()};tablero();
const pinta=()=>{
  const q=plain($('q').value.trim()),gr=$('gr').value,li=$('li').value;
  const ok=r=>(!gr||r.g.includes(gr))&&(!li||r.pos===li)&&(!q||plain([r.j,r.de,r.a].join(' ')).includes(q));
  const ms=M.filter(ok),dias=[...new Set(ms.map(m=>m.f))];
  $('ml').innerHTML=dias.map(f=>`<div class="dia"><h3>${dia(f)}</h3><div>${ms.filter(m=>m.f===f).map(m=>`<article class="mo"><div><strong>${esc(m.j)}</strong><small>${esc(m.p||'Posición sin confirmar')}<br>${m.g.map(esc).join('<br>')}</small></div><div class="va">${m.de?va('o',0,m.de):''}${va('i',1,m.a)}</div><div><span class="ti">${esc(m.t)}</span><small>${m.n?esc(m.n)+'. ':''}<a href="${esc(m.u)}">${esc(m.m)}</a></small></div></article>`).join('')}</div></div>`).join('')||'<p class="no">No hay movimientos con esos filtros.</p>';
  $('rl').innerHTML=R.filter(ok).map(r=>`<article class="ru"><span class="es" data-e="${esc(r.e)}">${esc(r.e)}</span><h3>${esc(r.j)}</h3><div class="va">${va('o',0,r.de)}${va('i',1,r.a)}</div><p>${esc(r.x)}</p><small>${r.p?esc(r.p)+' · ':''}${esc(r.g.join(' y '))}<br>${dia(r.f)} · <a href="${esc(r.u)}">${esc(r.m)}</a></small></article>`).join('')||'<p class="no">No hay rumores con esos filtros.</p>';
};
for(const i of ['q','gr','li'])$(i).addEventListener('input',pinta);pinta();
$('cl').innerHTML=CUENTAS.map(c=>`<a href="https://x.com/${encodeURIComponent(c.u)}"><b>@${esc(c.u)}</b>${esc([c.n,c.d].filter(Boolean).join('. '))}</a>`).join('');
}
