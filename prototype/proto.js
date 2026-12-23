{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const main=$('#main'),side=$('#side'),ov=$('#overlay'),root=$('#root'),note=$('#note'),guide=$('#guide');
const store={},wait={};let cur='',curOv='',Z=1,noteT,flashT,trail=[];
const st={yt:0,me:0,tt:0,paid:0,ad:{}};
window.screen_=(k,o)=>{store[k]=o;(wait[k]||[]).forEach(f=>f(o));delete wait[k]};
const load=k=>store[k]?Promise.resolve(store[k]):new Promise((ok,no)=>{(wait[k]??=[]).push(ok);if(wait[k].length>1)return;const s=document.createElement('script');s.src='screens/'+k+'.js';s.onerror=no;document.head.append(s)});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const txt=e=>[...e.children].map(c=>c.textContent).join(' ').replace(/\s+/g,' ').trim();
const texts=r=>$$('.t',r);
const say=m=>{note.textContent=m;note.classList.add('on');clearTimeout(noteT);noteT=setTimeout(()=>note.classList.remove('on'),2600)};
const size=()=>{Z=Math.min(innerWidth/1440,1.5);for(const e of [root,ov])e.style.zoom=Z;document.documentElement.style.setProperty('--vh',innerHeight/Z+'px');fitScreen()};
const fitScreen=()=>{const s=$('.scr',main);if(s)s.style.height=Math.max(+s.dataset.h,innerHeight/Z)+'px'};
const pos=(e,r)=>{const a=e.getBoundingClientRect(),b=r.getBoundingClientRect();return{x:(a.left-b.left)/Z,y:(a.top-b.top)/Z,w:a.width/Z,h:a.height/Z}};

// ---------- sidebar ----------
const NAV=[['Home'],['Analytics','an'],['Campaigns','camp'],['Artists','arts'],['Tools'],['Artist Managers','mg0'],['Campaign Calculator','calc'],['Finance'],['My Balance','bal']];
async function buildSide(){
  const [f,f2]=await Promise.all([load('side'),load('side2')]),d=document.createElement('div');d.innerHTML=f.html+f2.html;
  const icon=t=>{const e=texts(d).find(x=>txt(x)===t);let p=e;while(p&&!$('svg',p))p=p.parentElement;return $('svg',p).outerHTML};
  const logo=d.firstChild.children[0].children[0].children[0].outerHTML;
  const b=([t,to,src])=>to?`<button class="si" data-to="${to}"><span class="ic">${icon(src||t)}</span>${t}</button>`:`${t==='Home'?'':'<div class="sp"></div>'}<h2>${t}</h2>`;
  side.innerHTML=`<button class="logo" aria-label="Sosialoka, go to analytics" data-to="an">${logo}</button>`+NAV.map(b).join('')+`<div class="end"><button class="si" data-to="set"><span class="ic">${icon('Settings')}</span>Settings</button><button class="si out" data-to="li0"><span class="ic">${icon('Sign Out')}</span>Sign Out</button></div>`;
  side.onclick=e=>{const b=e.target.closest('[data-to]');if(b)go(b.dataset.to==='mg0'&&st.mgr?'mgl':b.dataset.to)};
}
const mark=k=>$$('.si',side).forEach(b=>{const on=b.dataset.to===({mg:'mg0'}[ACTIVE[k]]||ACTIVE[k]||(/^pr\d/.test(k)?'':'camp'));b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});

// ---------- navigation ----------
async function go(k,keep){
  const o=await load(k),y=keep?scrollY:0;closeOv();closeGuide();
  if(!keep&&cur&&cur!==k)trail.push(cur);
  cur=k;
  if(location.hash.slice(1)!==k)history.pushState(null,'','#'+k);
  const app=o.t==='app',s=document.createElement('section');
  s.className='scr '+o.t+(keep?' still':'');s.dataset.h=o.h;s.innerHTML=o.html;
  side.hidden=!app;main.replaceChildren(s);fitScreen();
  if(app){mark(k);navbar(s);steps(s,k)}
  wire(s,k);live(s,k);scrollTo(0,y);
  (R[k]||[]).forEach(r=>{const m=/^(go|tab|fill|ov|pop):(\w+)/.exec(r[1]);if(m)load(m[2]).catch(()=>{})});
}
function navbar(s){const n=$('[data-k=nav]',s);if(!n)return;
  for(const [x,w,l,a] of [[994,44,'Help center','pop:help'],[1042,46,'Notifications','pop:noti'],[1092,48,'Profile','go:pr1']]){const b=document.createElement('button');b.className='zone hot';b.style.cssText=`left:${x}px;top:24px;width:${w}px;height:48px`;b.setAttribute('aria-label',l);b.onclick=e=>{e.stopPropagation();act(a,b)};n.append(b)}}
const back=()=>{const p=PARENT[cur]||trail.pop()||'an';go(p)};

// ---------- modals and popovers ----------
async function openOv(k,at){
  const o=await load(k),pop=o.t==='pop',swap=!ov.hidden&&!pop&&!ov.classList.contains('pop'),y=swap?ov.scrollTop:0;
  curOv=k;ov.hidden=false;ov.className=pop?'pop':'';
  const b=document.createElement('div');b.className='box'+(swap?' still':'');b.style.cssText=`width:${o.w}px;height:${o.h}px`;b.innerHTML=o.html;
  if(pop){let x,t;if(at){const r=at.getBoundingClientRect();x=Math.max(8,Math.min(r.right/Z-o.w,1440-o.w-8));t=r.bottom/Z+6;if(t+o.h>innerHeight/Z)t=Math.max(8,innerHeight/Z-o.h-8)}
    else{x=o.at[0];t=o.fix?o.at[1]:o.at[1]-scrollY/Z}b.style.left=x+Math.max(0,(innerWidth/Z-1440)/2)*(at?0:1)+'px';b.style.top=t+'px'}
  ov.replaceChildren(b);wire(b,k);live(b,k);ov.scrollTop=y;
  document.body.classList.toggle('modal',!pop);if(!pop){document.body.style.overflow='hidden';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true')}
}
function closeOv(){ov.hidden=true;ov.replaceChildren();curOv='';document.body.style.overflow='';document.body.classList.remove('modal');ov.removeAttribute('role')}
ov.addEventListener('click',e=>{if(e.target===ov)closeOv()});
addEventListener('keydown',e=>{if(e.key==='Escape'){closeOv();closeGuide()}
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('.hot:not(button)')){e.preventDefault();e.target.click()}});
function menu(at,items,pick,now){
  ov.hidden=false;ov.className='pop';const b=document.createElement('div');b.className='box menu';b.innerHTML=items.map(i=>`<button aria-current="${i===now}">${esc(i)}</button>`).join('');
  const r=at.getBoundingClientRect();ov.replaceChildren(b);const h=b.offsetHeight,w=b.offsetWidth;
  b.style.left=Math.min(r.left/Z,innerWidth/Z-w-8)+'px';b.style.top=Math.min(r.bottom/Z+6,innerHeight/Z-h-8)+'px';
  $$('button',b).forEach((x,i)=>x.onclick=()=>{closeOv();pick(items[i],i)});$('button',b).focus({preventScroll:true})}

// ---------- actions ----------
function act(a,el,keepPop){
  const i=a.indexOf(':'),v=i<0?a:a.slice(0,i),x=i<0?'':a.slice(i+1);
  if(v==='go')go(x);else if(v==='tab')go(x,1);else if(v==='fill'){go(x,1);say('Sample data filled in')}
  else if(v==='ov')openOv(x);else if(v==='pop')openOv(x);else if(v==='close'){closeOv();if(x)say(x)}
  else if(v==='back')back();else if(v==='note')say(x);else if(v==='fn')(FN[x]||(()=>{}))(el);
}
const TAPS='[data-k=btn],[data-k=crumb],[data-k=field],[data-k=chip]';
function target(t,o={}){
  if(o.up){let e=t;while(e.parentElement&&e.offsetHeight<o.up&&!e.parentElement.matches('.scr,.box'))e=e.parentElement;return e}
  const c=t.closest(TAPS);if(c)return c;
  let e=t;while(e.parentElement&&!e.parentElement.matches('.scr,.box')&&texts(e.parentElement).length===1&&e.parentElement.offsetHeight<=70&&e.parentElement.offsetWidth<=420)e=e.parentElement;return e}
function hot(e,fn,row){if(e._hot)return;e._hot=1;e.classList.add('hot');if(row)e.classList.add('row');if(e.tagName!=='BUTTON'){e.tabIndex=0;e.setAttribute('role','button')}
  e.addEventListener('click',x=>{if(x.target.closest('input'))return;x.stopPropagation();fn(x)})}
function wire(s,k){
  const T=texts(s).map(e=>[e,txt(e)]);const miss=[];
  for(const [m,a,o={}] of R[k]||[]){
    let L;
    if(typeof m==='string'&&m[0]==='#'){const [x,y,w,h]=m.slice(1).split(',');const z=document.createElement('button');z.className='zone';z.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:4px`;z.setAttribute('aria-label',a.split(':')[1]);s.append(z);hot(z,()=>act(a,z));continue}
    if(typeof m==='string'&&m[0]==='@'){L=o.soft?[s]:$$(m.slice(1),s).filter(e=>!e.closest('[data-k=nav]'));if(o.soft){s.addEventListener('click',()=>act(a,s));continue}}
    else{L=T.filter(([e,t])=>(m instanceof RegExp?m.test(t):t===m)).map(x=>x[0]);
      if(o.tabs)L=L.filter(e=>{let p=e;for(let i=0;i<9&&p;i++,p=p.parentElement){const l=texts(p).map(txt);if(l.length>=3&&l.length<=8&&p.offsetHeight<=90)return p.offsetWidth>240}return false}).slice(0,1);
      else if(o.n!==undefined)L=[L.at(o.n)].filter(Boolean)}
    if(!L.length){miss.push(String(m));continue}
    L.forEach(e=>{const g=e.dataset.k&&!e.classList.contains('t')?e:target(e,o);hot(g,()=>act(a,g),o.row)});
  }
  $$('[data-k=x]',s).forEach(x=>{let p=x;if(p.parentElement.offsetWidth<=56)p=p.parentElement;const t=x.closest('[data-k=toast]');
    if(t)hot(p,()=>t.classList.add('gone'));
    else{const chip=x.closest('[data-k=btn],[data-k=chip]');if(chip&&texts(chip).length)hot(p,()=>chip.style.visibility='hidden');else if(curOv&&s.matches('.box'))hot(p,closeOv);
      else hot(p,()=>{let c=p;while(c.parentElement&&c.offsetWidth<200)c=c.parentElement;c.style.visibility='hidden'})}});
  $$('[data-k=back]',s).forEach(b=>hot(b,()=>act('back')));
  $$('[data-k=nav] [data-k=crumb]',s).slice(0,-1).forEach(b=>{const t=txt($('.t',b)||b);const to={Dashboard:'an',Home:'an',Campaigns:'camp','Campaign List':'camp','Artist list':'arts','Artist List':'arts','Artist Manager':'mgl',Profile:'pr1'}[t];if(to)hot(b,()=>go(to))});
  s._miss=miss;
}

// ---------- working components ----------
const BOX={c1:['M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Zm0 16H5V5h14v14ZM17.99 9l-1.41-1.42-6.59 6.59-2.58-2.57-1.42 1.41 4 3.99L17.99 9Z','#3990ca'],c0:['M19 5v14H5V5h14m0-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2Z','#666']};
const setBox=(b,on)=>{const [d,c]=BOX[on?'c1':'c0'];b.dataset.k=on?'c1':'c0';b.setAttribute('aria-checked',on);b.innerHTML=`<svg class="a" viewBox="0 0 24 24" style="inset:0;width:100%;height:100%"><path d="${d}" fill="${c}"/></svg>`};
function live(s,k){
  // checkboxes
  $$('[data-k=c0],[data-k=c1]',s).forEach(b=>{let p=b.parentElement;while(p&&!texts(p).length)p=p.parentElement;const lone=p&&texts(p).length<=2&&p.offsetHeight<=64;const h=lone?p:b;if(h._hot||b.closest('.hot'))return;
    b.setAttribute('role','checkbox');b.setAttribute('aria-checked',b.dataset.k==='c1');hot(h,()=>{const on=b.dataset.k==='c0';setBox(b,on);
      if(lone&&/^(Select All|All age|All)$/.test(txt(texts(p)[0])))$$('[data-k=c0],[data-k=c1]',k==='balfil2'?p.parentElement:s).forEach(x=>{if(x!==b&&k!=='balfil2')setBox(x,on)});
      if(k==='balfil2')balApply(b,s)})});
  // remaining text fields can be typed in
  $$('[data-k=field]',s).forEach(f=>{if(f._hot)return;if($('[data-k=exp]',f)){hot(f,()=>FN.select(f));return}hot(f,()=>edit(f,k))});
  $$('[data-k=search]',s).forEach(f=>{if(!f._hot)hot(f,()=>edit(f,k,1))});
  $$('[data-k=toast]',s).forEach(t=>setTimeout(()=>t.classList.add('gone'),4500));
  $$('[data-k=cards]',s).forEach(c=>{const w=Math.max(0,...[...c.children].map(x=>x.offsetLeft+x.offsetWidth));if(w<=c.offsetWidth+4)return;c.style.width=(1160-pos(c,s).x)+'px';c.style.height=c.offsetHeight+16+'px';c.classList.add('scroll');const pad=document.createElement('i');pad.className='a';pad.style.cssText=`left:${w}px;top:0;width:24px;height:1px`;c.append(pad);drag(c)});
  $$('*',s).filter(e=>/^(\d|10)$/.test(e.textContent.trim())&&e.parentElement?.children.length>=8&&e.offsetWidth<50).forEach(e=>{if(!e._hot)hot(e,()=>pageTo(e))});
  if(['an','cd','anyt','anme','antt','anlt','cdyt','cdme','cdtt','cdlt'].includes(k))chart(s);
}
function drag(c){let d=0,x0,l0,mv;c.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;d=1;mv=0;x0=e.clientX;l0=c.scrollLeft;c.setPointerCapture(e.pointerId);c.classList.add('drag')});
  c.addEventListener('pointermove',e=>{if(d){c.scrollLeft=l0-(e.clientX-x0)/Z}});for(const n of ['pointerup','pointercancel'])c.addEventListener(n,()=>{d=0;c.classList.remove('drag')});c.tabIndex=0;c.setAttribute('aria-label','Key figures, scroll sideways')}
function pageTo(e){const L=[...e.parentElement.children],on=L.find(x=>x.dataset.on)||L[0];if(on===e)return;const a=on.className,b=e.className,ta=$('.t',on)||on.firstElementChild,tb=$('.t',e)||e.firstElementChild;const ia=on.querySelector('i')?.className,ib=e.querySelector('i')?.className;
  on.className=b;e.className=a;const c=ta?.className,d=tb?.className;if(ta&&tb){ta.className=d;tb.className=c}if(ia&&ib){on.querySelector('i').className=ib;e.querySelector('i').className=ia}delete on.dataset.on;e.dataset.on=1}
function edit(f,k,search){
  if(/^(su|li|tf|fe|fn|pay)\w$/.test(k)||texts(f).some(t=>/^\*+$/.test(txt(t))))return say('Sample data only. Use the button to continue');
  let T=texts(f).filter(t=>t.offsetHeight>0);if(!T.length)return;
  const t=T.sort((a,b)=>parseFloat(getComputedStyle(b).fontSize)-parseFloat(getComputedStyle(a).fontSize))[0];
  if($('input.ed',f))return $('input.ed',f).focus();
  const p=pos(t,f),cs=getComputedStyle(t),was=txt(t),ph=f._ph!==undefined?f._ph:(f.dataset.e||search)?was:null;f._ph=ph;
  const i=document.createElement('input');i.className='ed';i.autocomplete='off';i.setAttribute('aria-label',ph||was);if(ph)i.placeholder=ph;
  i.value=f._v??(ph?'':/^\*+$/.test(was)?'':was);i.style.cssText=`left:${p.x}px;top:0;height:100%;width:${Math.max(60,f.offsetWidth-p.x-(search||$('svg',f)?48:14))}px;font-size:${cs.fontSize};font-weight:${cs.fontWeight}`;
  t.style.visibility='hidden';f.append(i);i.focus();
  i.oninput=()=>{f._v=i.value;if(search)find(k,i.value);if(k==='calc')calc(i)};
  i.onblur=()=>{if(!i.value){i.remove();t.style.visibility='';delete f._v}};
}
// filtering keeps the design's slots and moves matching rows into them
const ROWS={camp:[CAMP,150],arts:[/^(Nadira|Sekar|Bima Arkana|Kirana|Dimas Raka|Maya Lestari|Rangga Adi|Lina Hart|Teguh Wira|Jalu Pradana|Elang Putra|Rio Mahesa)$/,300],bal:[/^\d\d-\d\d-2024$/,46,800],bal2:[/^\d\d-\d\d-2024$/,46,800],mgl:[/@example\.com$/,64]};
const q={};
function rows(k){const s=$('.scr',main);if(s._rows)return s._rows;const [re,h,mw=0]=ROWS[k];const L=[];for(const t of texts(s))if(re.test(txt(t))){let e=t;while(e.offsetHeight<h||e.offsetWidth<mw)e=e.parentElement;if(!L.includes(e))L.push(e)}
  return s._rows=L.map(e=>({e,x:e.style.left,y:e.style.top,t:texts(e).map(txt).join(' | '),s:txt(texts(e).find(x=>re.test(txt(x))))}))}
function reflow(k,ok,sort){const L=rows(k),slots=L.map(r=>[r.x,r.y]);let v=L.filter(ok);if(sort)v=[...v].sort(sort);L.forEach(r=>r.e.style.display=v.includes(r)?'':'none');v.forEach((r,i)=>{[r.e.style.left,r.e.style.top]=slots[i]});
  const host=L[0].e.parentElement;$('.empty',host)?.remove();if(!v.length){const d=document.createElement('p');d.className='empty';d.style.top=slots[0][1];d.textContent='Nothing matches. Try another search or filter.';host.append(d)}}
function apply(){const f=q[cur]||{};reflow(cur,r=>(!f.text||r.t.toLowerCase().includes(f.text))&&(!f.status||r.t.includes(f.status))&&(!f.obj||r.t.includes(f.obj))&&(f.groups||[]).every(g=>!g.length||g.some(w=>r.t.toLowerCase().includes(w))),{'Name Z to A':(a,b)=>b.s.localeCompare(a.s),'Name A to Z':(a,b)=>a.s.localeCompare(b.s)}[f.sort])}
function find(k,v){if(!ROWS[k])return;(q[k]??={}).text=v.trim().toLowerCase();apply()}
const label=(el,s,grow)=>{const t=el.classList.contains('t')?el:texts(el)[0],sp=t.firstElementChild,w=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().width/Z};const a=t._w??=w(sp);sp.style.letterSpacing='';sp.textContent=s;const b=w(sp);
  if(!grow){if(b>a&&b<a*1.35)sp.style.letterSpacing=(a-b)/s.length+'px';return}
  const d=b-(t._n??a);t._n=b;let e=t;for(;;){const p=e.parentElement,r=parseFloat(e.style.left);e.style.width=parseFloat(e.style.width)+d+'px';for(const o of p.children)if(o!==e&&parseFloat(o.style.left)>r)o.style.left=parseFloat(o.style.left)+d+'px';if(e.dataset.k==='btn')break;e=p;if(e.matches('.scr'))break}};
const pickFilter=(key,name,opts)=>el=>{const f=q[cur]??={};menu(el,['All',...opts],v=>{f[key]=v==='All'?'':v;label(el,v==='All'?name:v,1);apply()},f[key]||'All')};
function balApply(b,s){const by={};let g='';for(const t of texts(s)){const x=txt(t);if(/^(By Status|Transaction Type|Payment Method)$/.test(x)){g=x;by[g]=[];continue}let p=t.parentElement;while(p&&!$('[data-k=c0],[data-k=c1]',p)&&p!==s)p=p.parentElement;if(p&&p!==s&&texts(p).length===1&&$('[data-k=c1]',p)&&x!=='All')by[g].push({Complete:'success',Withdrawal:'withdraw'}[x]||x.toLowerCase())}
  const isAll=txt(texts(b.parentElement)[0]||b)==='All';if(isAll&&b.dataset.k==='c1')by['By Status']=[];(q[cur]??={}).groups=Object.values(by);
  if(!isAll&&by['By Status'].length){const a=texts(s).find(t=>txt(t)==='All');const c=a&&$('[data-k=c1]',a.parentElement);if(c)setBox(c,false)}apply()}
// calculator
const F=[.62,.031,.0042,.58,.027,.44,.71,.035,.0061];
function calcCells(){const s=$('.scr',main);return s._c??=texts(s).filter(t=>txt(t)==='1,234,567')}
function calc(i){const n=+i.value.replace(/\D/g,'');i.value=n?'IDR '+n.toLocaleString('id-ID'):'IDR ';calcCells().forEach((t,j)=>label(t,n?Math.round(n*F[j]/10).toLocaleString('en-US'):'0'))}
// charts: read values back from the drawn lines
function chart(s){
  const S=$$('svg.a',s).filter(v=>v.offsetWidth===undefined&&parseFloat(v.style.width)>380&&parseFloat(v.style.height)>40&&$('path',v)&&!/^#(1c3a4f|9|a|b|c|d|e4|e5|f4|8|7|6|5)/i.test($('path',v).getAttribute('fill'))&&!v.dataset.k);
  if(S.length<3)return;let box=S[0].parentElement;while(!texts(box).some(t=>txt(t)==='120')||!S.every(v=>box.contains(v)))box=box.parentElement;
  const lab=n=>{const t=texts(box).find(t=>txt(t)===String(n));const p=pos(t,box);return p.y+p.h/2};const y120=lab(120),y30=lab(30);
  while(!texts(box).some(t=>/^Last Update/.test(txt(t)))&&box.parentElement.offsetWidth<1160)box=box.parentElement;
  const Y1=()=>{const f=n=>{const p=pos(texts(box).find(t=>txt(t)===String(n)),box);return p.y+p.h/2};return[f(120),f(30)]};const [a120,a30]=Y1();
  const names=[...new Set(texts(box).map(txt))];
  const ser=S.map(v=>{const c=$('path',v).getAttribute('fill');return{v,c}});
  for(const t of texts(box)){const r=t.parentElement;const d=[...r.children].find(x=>x!==t);if(!d||texts(r).length!==1||r.offsetHeight>40)continue;const col=$('path',d)?.getAttribute('fill')||getComputedStyle(d).backgroundColor;const m=ser.find(q=>q.name===undefined&&same(col,q.c));if(m){m.name=txt(t);hot(r,()=>{m.off=!m.off;m.v.classList.toggle('off',m.off);r.style.opacity=m.off?.45:1})}}
  const L=ser.filter(q=>q.name);if(!L.length)return;s._ser=L;L.forEach(q=>{q.v.classList.add('series');q.k=1;q.v.style.transformOrigin='0 100%';
    const P=$('path',q.v),n=P.getTotalLength();q.p=[];const o=pos(q.v,box);const m=/matrix/.test(q.v.style.transform);for(let i=0;i<=500;i++){const z=P.getPointAtLength(n*i/500);q.p.push([o.x+z.x,o.y+z.y])}q.o=o;q.skip=m});
  const x0=Math.min(...L.map(q=>q.o.x)),x1=Math.max(...L.map(q=>q.o.x+q.o.w));let tip,line;const base=a30+(a30-a120)/3;
  box.addEventListener('pointermove',e=>{const b=box.getBoundingClientRect(),x=(e.clientX-b.left)/Z,y=(e.clientY-b.top)/Z;if(x<x0||x>x1||y<a120-10||y>base+6)return hide();
    if(!tip){tip=document.createElement('div');tip.className='tip';line=document.createElement('div');line.className='vline';box.append(line,tip)}
    line.style.cssText=`left:${x}px;top:${a120}px;height:${base-a120}px`;const day=new Date(2025,6,8+Math.round((x-x0)/(x1-x0)*28)).toLocaleDateString('en-US',{month:'short',day:'numeric'});
    tip.innerHTML=`<strong>${day}</strong>`+L.filter(q=>!q.off).map(q=>{const n=q.p.filter(p=>Math.abs(p[0]-x)<6);if(!n.length)return'';const ys=n.map(p=>p[1]),v=(base-(Math.min(...ys)+Math.max(...ys))/2)/(base-a120)*120*q.k;return`<div><i style="background:${q.c}"></i>${esc(q.name)}<b>${Math.max(0,Math.round(v))}</b></div>`}).join('');
    const w=tip.offsetWidth;tip.style.left=(x+w+20>box.offsetWidth?x-w-14:x+14)+'px';tip.style.top=Math.max(8,Math.min(y,base-tip.offsetHeight))+'px'});
  const hide=()=>{tip?.remove();line?.remove();tip=line=null};box.addEventListener('pointerleave',hide)}
const same=(a,b)=>{const c=document.createElement('canvas').getContext('2d');c.fillStyle='#000';c.fillStyle=a;const x=c.fillStyle;c.fillStyle='#000';c.fillStyle=b;return x===c.fillStyle};

// ---------- behaviours used by flows.js ----------
const AD={Youtube:()=>'yt1',Meta:()=>st.ad.me||'me3',TikTok:()=>st.ad.tt||'tt3',Linktree:()=>'lt1','Influencer Brief':()=>'br1'};
const FN={
  adTab:el=>go(AD[txt(texts(el)[0]||el)](),1), ads:()=>go(AD.Youtube()),
  pickMeta:()=>{st.ad.me='mx2';go('mx2',1)},pickTikTok:()=>{st.ad.tt='tx2';go('tx2',1)},
  saveMap:()=>{closeOv();say('Locations saved')},keywords:()=>{closeOv();say('Keywords generated from your lyrics')},
  created:()=>{go('camp');say('Campaign created')},artistAdded:()=>{go('arp');say('Artist added')},deleted:()=>{go('arts');say('Artist deleted')},saved:()=>{go('set');say('Changes saved')},
  paid:()=>{st.paid=1;go('bal');say('Top up successful')},
  fStatus:pickFilter('status','Status',['Active','Processing','Need Action']),fObjective:pickFilter('obj','Objective',['Awareness','Traffic','Engagement','Mix']),
  fSort:el=>{const f=q[cur]??={};menu(el,['Newest','Name A to Z','Name Z to A'],v=>{f.sort=v;label(el,v,1);apply()},f.sort||'Newest')},
  status:el=>menu(el,['On going','Completed','All'],v=>label(el,v),txt(texts(el)[0]||el)),
  metric:el=>{const K={Awareness:1,Traffic:.78,Engagement:.56};menu(el,Object.keys(K),v=>{label(el,v);($('.scr',main)._ser||[]).forEach((s,i)=>{s.k=K[v]*(v==='Awareness'?1:1-.06*(i%3));s.v.style.transform=`scaleY(${s.k})`})},txt(texts(el)[0]||el))},
  objective:async el=>{const n=txt(texts(el)[0]||el);let c=el;while(c.offsetHeight<480)c=c.parentElement;c._o??=c.innerHTML;let h=c._o;if(n!=='Awareness'){const f=await load('obj'+n);const d=document.createElement('div');d.innerHTML=f.html;h=d.firstChild.innerHTML}c.innerHTML=h;const s=$('.scr',main);wire(c,cur)},
  gender:async el=>{const n=txt(texts(el)[0]||el);const s=$('.scr',main);let c=el;while(!['All','Male','Female'].every(x=>texts(c).some(t=>txt(t)===x)))c=c.parentElement;const f=await load({All:'gAll',Male:'gMale',Female:'gFemale'}[n]);const d=document.createElement('div');d.innerHTML=f.html;let g=texts(d).find(t=>txt(t)==='All');while(!['All','Male','Female'].every(x=>texts(g).some(t=>txt(t)===x)))g=g.parentElement;c.innerHTML=g.innerHTML;wire(c,cur)},
  radius:el=>menu(el,['5 KM','10 KM','25 KM','50 KM'],v=>label(el,v),txt(texts(el)[0]||el)),
  profession:el=>menu(el,['Artist','Labels','Artist Manager'],v=>label(texts(el).find(t=>/^(Artist|Labels|Artist Manager)$/.test(txt(t))),v)),
  select:f=>{const T=texts(f).sort((a,b)=>parseFloat(getComputedStyle(b).fontSize)-parseFloat(getComputedStyle(a).fontSize)),t=T[0],v=txt(t),a=T.map(txt).join(' ');
    const o=/KM/.test(v)?['5 KM','10 KM','25 KM','50 KM']:/Profession/.test(a)?['Artist','Labels','Artist Manager']:/Country Code|\+62/.test(a)?['+62','+60','+65','+61']:/Time Zone/.test(a)?['UTC+07:00 Jakarta','UTC+08:00 Makassar','UTC+09:00 Jayapura']:/Country/.test(a)?['Indonesia','Malaysia','Singapore','Australia']:/Instagram|Youtube|TikTok/.test(v)?['Instagram','Youtube','TikTok']:/Spotify|Apple/.test(a)?['Spotify','Apple Music','Youtube','TikTok']:null;
    if(o)menu(f,o,x=>{label(t,x);t.style.color='#333'},v);else flash()},
  balMenu:el=>openOv('balrow',el),balFilter:el=>openOv('balfil2',el),balReset:()=>{q[cur]={};closeOv();apply()},
  artistMenu:el=>openOv('armore',el),mgrMenu:el=>menu(el,['See Profile','Edit Artist Manager','Assign to an Artist'],(v,i)=>[()=>go('mgp'),()=>openOv('mc1'),()=>openOv('mt2')][i]()),
  linkAcc:el=>{label(el,'Linked');say('Account linked')},language:el=>menu(el,['English (US)','Bahasa Indonesia'],v=>label(texts($('.scr',main)).find(t=>/^(English|Bahasa)/.test(txt(t))),v)),
  chat:async()=>{await openOv('msg0');const o=curOv;setTimeout(()=>{if(curOv===o)openOv('msg1')},1800)},
  toTop:()=>scrollTo({top:0,behavior:'smooth'}),toService:()=>jump('#service'),toFaq:()=>jump('#faq'),toContact:()=>scrollTo({top:1e5,behavior:'smooth'}),open:el=>go(el.dataset.go),
  tutorial:()=>{closeOv();$('button',guide).click()},
  payPick:el=>$$('[data-pm]',main).forEach(x=>x.classList.toggle('on',x===el)),
  addKeyword:el=>addChip(el,'Selected Keywords',['Acoustic','Late Night','Bedroom Pop','Road Trip']),addGenre:el=>addChip(el,'Selected Genre',['R&B','Folk','Jazz','Electronic']),addArtist:el=>addChip(el,'Selected Similar Artist',['Sekar','Halden','Kirana','Mika']),
  calcClear:()=>go('calc',1),none:()=>{},
};

const jump=s=>scrollTo({top:$(s,main).getBoundingClientRect().top+scrollY-60*Z,behavior:'smooth'});
// add a tag by copying the last one in the row under the field
function addChip(el,title,opts){const S='[data-k=btn],[data-k=chip]',t=texts(main).find(t=>txt(t)===title);let r=t;while(!$(S,r))r=r.parentElement;
  const L=$$(S,r).filter(x=>x.style.visibility!=='hidden'&&texts(x).length),have=L.map(x=>txt(texts(x)[0]));
  menu(el,opts.filter(o=>!have.includes(o)),v=>{const last=L.at(-1);if(!last)return;const x=parseFloat(last.style.left)+last.offsetWidth+8;if(x>560)return say('Remove a tag first to add another');
    const c=last.cloneNode(true);[c,...$$('*',c)].forEach(e=>{e.classList.remove('hot');e.removeAttribute('role');e.removeAttribute('tabindex')});last.after(c);c.style.left=x+'px';label(c,v,1);hot($('[data-k=x]',c)||c,()=>c.remove())})}
// five step progress bar, and the last step's button says Launch
function steps(s,k){const b=$('[data-k=prog]',s);if(!b)return;const n=/^s1/.test(k)?0:/^s2/.test(k)?1:/^s4/.test(k)?3:/^rv/.test(k)?4:2;const p=b.parentElement;
  p.innerHTML=`<div class="steps">${STEPS.map(([t,to],i)=>`<button ${i===n?'aria-current="step" ':''}class="${i<n?'done':i===n?'now':''}" data-s="${to}"><i></i>${i+1}. ${t}</button>`).join('')}</div>`;$$('button',p).forEach(x=>hot(x,()=>go(x.dataset.s)));
  if(n===4){const t=texts($('[data-k=foot]',s)).find(t=>txt(t)==='Next'),e=t.closest('[data-k=btn]'),w=e.offsetWidth;label(t,'Launch',1);e.style.left=parseFloat(e.style.left)-(e.offsetWidth-w)+'px'}}

// ---------- guide ----------
function closeGuide(){$('.panel',guide)?.remove();$('button',guide).setAttribute('aria-expanded','false')}
function flash(){document.body.classList.add('flash');clearTimeout(flashT);flashT=setTimeout(()=>document.body.classList.remove('flash'),650)}
guide.innerHTML='<button aria-expanded="false">Portfolio prototype: open guide</button>';
guide.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;
  if(b.parentElement===guide){if($('.panel',guide))return closeGuide();const p=document.createElement('div');p.className='panel';b.setAttribute('aria-expanded','true');
    p.innerHTML='<h3>Gaung by Sosialoka</h3><p>A portfolio prototype of the client side. Names and data are fictional, and nothing you type is sent anywhere.</p>'+FLOWS.map(([t,d,k])=>`<button class="fl" data-go="${k}"><b>${t}</b><span>${d}</span></button>`).join('')+'<h4>More screens</h4><div class="mr">'+MORE.map(([t,k])=>`<button data-go="${k}">${t}</button>`).join('')+'</div><div class="ft"><button data-go="land">Start over</button><button data-show>Show clickable areas</button></div>';guide.append(p);return}
  if(b.dataset.go){closeGuide();go(b.dataset.go)}else if('show' in b.dataset){closeGuide();document.body.classList.add('flash');clearTimeout(flashT);flashT=setTimeout(()=>document.body.classList.remove('flash'),2500)}});
main.addEventListener('click',e=>{closeGuide();if(!e.target.closest('.hot,input,[data-k=cards]'))flash()});
// ---------- start ----------
addEventListener('resize',size);
const fromHash=()=>{const k=location.hash.slice(1);return R[k]&&!/^(help|faq|msg|noti)/.test(k)?k:'land'};
addEventListener('popstate',()=>{const k=fromHash();if(k!==cur){trail.pop();const c=cur;cur='';go(k)}});
window.proto={go,openOv,load,store,get miss(){return ($('.scr',main)?._miss||[]).concat($('.box',ov)?._miss||[])}};
size();buildSide().then(()=>go(fromHash()));
}
