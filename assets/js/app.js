/* Lens Zzz 的小屋 — Dream Archive interaction layer */
(function(){
'use strict';
const D = window.SITE_DATA || {posts:[],labels:[],site:{}};
const $ = (s,c=document)=>c.querySelector(s);
const $$ = (s,c=document)=>Array.from(c.querySelectorAll(s));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k,f=null){try{const v=localStorage.getItem('lenszzz:'+k);return v===null?f:JSON.parse(v)}catch(e){return f}},
  set(k,v){try{localStorage.setItem('lenszzz:'+k,JSON.stringify(v))}catch(e){}}
};
let commentsConfigPromise;
async function mountComments(){
  const host=$('#giscus-thread');if(!host||host.dataset.giscusLoaded==='1')return;
  const setup=`<div class="comments-setup"><span class="setup-signal">◉</span><div><b>公开讨论区待绑定仓库</b><p>Giscus 将评论保存在 GitHub Discussions。启用前需有公开仓库、开启 Discussions，并将仓库 ID 与分类 ID 写入 <code>assets/js/comments-config.json</code>。</p><a href="https://giscus.app/zh-CN" target="_blank" rel="noopener">打开 Giscus 设置说明 ↗</a></div></div>`;
  if(!commentsConfigPromise)commentsConfigPromise=fetch('/Zzz/assets/js/comments-config.json').then(r=>r.ok?r.json():null).catch(()=>{commentsConfigPromise=null;return null});
  const c=await commentsConfigPromise;
  if(!document.contains(host))return;
  if(!c||!c.enabled||!c.repoId||!c.categoryId){host.innerHTML=setup;return}
  host.dataset.giscusLoaded='1';
  const status=document.createElement('div');
  status.className='comments-setup';
  status.innerHTML=`<span class="setup-signal">◉</span><div><b>正在连接 GitHub Discussions</b><p>评论由 Giscus 实时载入；如长期停在此处，请确认已为仓库安装 Giscus 应用，或浏览器未拦截 <code>giscus.app</code>。</p><a href="https://github.com/${c.repo}/discussions" target="_blank" rel="noopener">前往 GitHub Discussions ↗</a></div>`;
  const container=document.createElement('div');
  container.className='giscus';
  const script=document.createElement('script');
  script.src='https://giscus.app/client.js';script.async=true;script.crossOrigin='anonymous';
  const canonicalPath=host.dataset.commentPath;
  const useCanonical=(c.mapping||'pathname')==='pathname'&&canonicalPath&&location.pathname.endsWith('/index.html');
  const params={
    repo:c.repo,repoId:c.repoId,category:c.category,categoryId:c.categoryId,
    mapping:useCanonical?'specific':(c.mapping||'pathname'),
    ...(useCanonical?{term:canonicalPath}:{}),
    strict:c.strict??'0',reactionsEnabled:c.reactionsEnabled??'1',emitMetadata:'0',
    inputPosition:c.inputPosition||'top',
    theme:document.documentElement.dataset.theme==='light'?'light':'dark_dimmed',
    lang:c.lang||'zh-CN',loading:c.loading||'lazy'
  };
  Object.entries(params).forEach(([k,v])=>script.setAttribute('data-'+k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),String(v)));
  const clearStatus=()=>{if(status.isConnected)status.remove();mo?.disconnect();removeEventListener('message',onGiscusMsg)};
  const onGiscusMsg=e=>{if(!document.contains(host)){clearStatus();return}if(e.origin==='https://giscus.app'&&e.data&&e.data.giscus)clearStatus()};
  let mo=null;
  if('MutationObserver' in window){
    mo=new MutationObserver(()=>{
      const iframe=container.querySelector('iframe');
      if(iframe){
        iframe.addEventListener('load',()=>{clearStatus();setGiscusTheme()},{once:true});
        if(iframe.dataset.giscusReady==='1'){clearStatus();setGiscusTheme()}
      }
    });
    mo.observe(container,{childList:true,subtree:true});
  }
  addEventListener('message',onGiscusMsg);
  script.addEventListener('error',()=>{
    mo?.disconnect();removeEventListener('message',onGiscusMsg);
    delete host.dataset.giscusLoaded;
    status.innerHTML=`<span class="setup-signal">◉</span><div><b>评论组件加载失败</b><p>无法连接到 <code>giscus.app</code>，可能是网络或内容拦截器阻止了加载。</p><a href="https://github.com/${c.repo}/discussions" target="_blank" rel="noopener">直接前往 GitHub Discussions 参与讨论 ↗</a></div>`;
  });
  host.textContent='';
  host.append(status,container,script);
}
function setGiscusTheme(){
  const frame=$('#giscus-thread iframe');if(!frame)return;
  try{frame.contentWindow.postMessage({giscus:{setConfig:{theme:document.documentElement.dataset.theme==='light'?'light':'dark_dimmed'} }},'https://giscus.app')}catch(e){}
}
function mountContents(){
  const input=$('#contents-search');if(!input||input.dataset.bound==='1')return;input.dataset.bound='1';
  const rows=$$('.contents-row'),years=$$('.contents-year'),count=$('#contents-count'),empty=$('#contents-empty');
  const filter=()=>{const q=input.value.trim().toLocaleLowerCase();let shown=0;rows.forEach(row=>{const text=(row.dataset.search+' '+row.textContent).toLocaleLowerCase();const yes=!q||text.includes(q);row.hidden=!yes;if(yes)shown++});years.forEach(y=>{y.hidden=!$$('.contents-row:not([hidden])',y).length});if(count)count.textContent=shown+' / '+rows.length;if(empty)empty.hidden=shown>0};
  input.addEventListener('input',filter);filter();
}
let artifactClockTimer=null,stop404Game=null;
function mountArtifactRoom(root=document){
  const model=$('#reliquary-object',root);
  if(model&&model.dataset.bound!=='1'){
    model.dataset.bound='1';let drag=false,lastX=0,lastY=0,rx=-23,ry=28,moved=false;
    const status=$('#reliquary-status',root);
    const setAngle=(x,y)=>{rx=Math.max(-70,Math.min(70,x));ry=y;model.style.setProperty('--model-x',rx+'deg');model.style.setProperty('--model-y',ry+'deg')};
    if(!model.hasAttribute('tabindex'))model.setAttribute('tabindex','0');
    if(!model.hasAttribute('aria-label'))model.setAttribute('aria-label','3D 档案匣模型：拖动或使用方向键旋转，回车或点击唤醒');
    model.addEventListener('pointerdown',e=>{drag=true;moved=false;lastX=e.clientX;lastY=e.clientY;model.setPointerCapture?.(e.pointerId)});
    model.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;if(Math.abs(dx)+Math.abs(dy)>2)moved=true;setAngle(rx-dy*.55,ry+dx*.65)});
    const stop=()=>{if(!drag)return;drag=false;setTimeout(()=>{moved=false},70)};
    model.addEventListener('pointerup',stop);model.addEventListener('pointercancel',stop);model.addEventListener('lostpointercapture',stop);
    const toggleAwake=()=>{const awake=model.classList.toggle('reliquary-awake');model.setAttribute('aria-pressed',String(awake));if(status)status.textContent=awake?'已唤醒：档案匣正在回忆':'睡回去了';toast(awake?'有一段信号回应了你。':'信号重新沉入静默。')};
    model.addEventListener('click',()=>{if(moved)return;toggleAwake()});
    model.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'){e.preventDefault();setAngle(rx,ry-14)}
      else if(e.key==='ArrowRight'){e.preventDefault();setAngle(rx,ry+14)}
      else if(e.key==='ArrowUp'){e.preventDefault();setAngle(rx+12,ry)}
      else if(e.key==='ArrowDown'){e.preventDefault();setAngle(rx-12,ry)}
      else if(e.key==='0'||e.key.toLowerCase()==='r'){e.preventDefault();setAngle(-23,28)}
      else if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleAwake()}
    });
  }
  const grid=$('#hermann-grid',root),toggle=$('#illusion-reveal',root),caption=$('#illusion-caption',root);
  if(grid&&toggle&&toggle.dataset.bound!=='1'){toggle.dataset.bound='1';toggle.addEventListener('click',()=>{const on=grid.classList.toggle('illusion-revealed');toggle.innerHTML=on?'收起提示 <span>↶</span>':'揭示答案 <span>↗</span>';if(caption)caption.textContent=on?'答案：交点没有灰点；对比与周边视觉造成了错觉。':'盯住一个交点。视线边缘也许会浮出暗色的点。'})}
  if($('#archive-clock',root)&&!artifactClockTimer){const tick=()=>{const el=$('#archive-clock');if(!el)return;const d=new Date();el.dateTime=d.toISOString();el.textContent=new Intl.DateTimeFormat('zh-CN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(d)};tick();artifactClockTimer=setInterval(tick,1000)}
}
function mount404Game(root=document){
  const canvas=$('#lost-signal-canvas',root);if(!canvas||canvas.dataset.bound==='1')return;canvas.dataset.bound='1';
  const ctx=canvas.getContext('2d');if(!ctx)return;const W=720,H=300,status=$('#signal-status',root),scoreEl=$('#signal-score',root),startBtn=$('#signal-start',root);
  let active=false,raf=0,last=0,left=25,score=0,player={x:90,y:H/2},target={x:90,y:H/2},keys={},shards=[],hazards=[],stars=[];
  const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function reset(){score=0;left=25;player={x:80,y:H/2};target={x:80,y:H/2};keys={};shards=Array.from({length:6},()=>({x:rand(170,W-35),y:rand(28,H-28),got:false,phase:rand(0,6)}));hazards=Array.from({length:4},(_,i)=>({x:210+i*145,y:rand(35,H-35),phase:rand(0,6),speed:rand(.7,1.35)}));stars=Array.from({length:38},()=>({x:rand(0,W),y:rand(0,H),a:rand(.12,.75),r:rand(.5,1.7)}));if(scoreEl)scoreEl.textContent='0 / 6'}
  function moveTarget(e){const r=canvas.getBoundingClientRect();target.x=clamp((e.clientX-r.left)*W/r.width,18,W-18);target.y=clamp((e.clientY-r.top)*H/r.height,18,H-18)}
  canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons)moveTarget(e)});canvas.addEventListener('pointerdown',e=>{canvas.focus();moveTarget(e)});
  canvas.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){e.preventDefault();keys[k]=true}});
  canvas.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});canvas.addEventListener('blur',()=>{keys={}});
  function draw(now){
    if(!document.contains(canvas)){active=false;cancelAnimationFrame(raf);return}
    const dt=last?Math.min(.05,Math.max(0,(now-last)/1000)):0;last=now;
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#0a1117';ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(116,187,194,.075)';ctx.lineWidth=1;for(let x=0;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
    stars.forEach(s=>{ctx.globalAlpha=s.a*(.65+.35*Math.sin(now*.001+s.x));ctx.fillStyle='#d9e6dd';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()});ctx.globalAlpha=1;
    // A slowly shifting perspective corridor gives the rescue field a quiet depth cue.
    ctx.strokeStyle='rgba(117,189,196,.12)';for(let i=0;i<7;i++){const y=H/2+(i-3)*35;ctx.beginPath();ctx.moveTo(0,H/2);ctx.lineTo(W,y);ctx.stroke()}
    hazards.forEach(h=>{h.y=H/2+Math.sin(now*.001*h.speed+h.phase)*(H*.36);ctx.save();ctx.translate(h.x,h.y);ctx.rotate(Math.sin(now*.001+h.phase)*.2);ctx.fillStyle='rgba(219,105,92,.82)';ctx.fillRect(-8,-8,16,16);ctx.strokeStyle='#ffb29b';ctx.strokeRect(-8,-8,16,16);ctx.restore()});
    shards.forEach(s=>{if(s.got)return;const pulse=1+Math.sin(now*.006+s.phase)*.25;ctx.save();ctx.translate(s.x,s.y);ctx.rotate(now*.0008+s.phase);ctx.shadowBlur=18;ctx.shadowColor='#ddbd83';ctx.fillStyle='#e7c98c';ctx.beginPath();for(let i=0;i<8;i++){const r=i%2?4:9*pulse,a=i*Math.PI/4;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.restore();if(Math.hypot(player.x-s.x,player.y-s.y)<18){s.got=true;score++;if(scoreEl)scoreEl.textContent=score+' / 6';if(score===6){active=false;cancelAnimationFrame(raf);if(status)status.textContent='搜救成功：六颗信号都回家了。再玩一次？';if(startBtn)startBtn.textContent='再玩一局 ↻';toast('信号已归档 ✦')}}});
    if(active){let dx=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0),dy=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0);if(dx||dy){target.x=clamp(target.x+dx*220*dt,16,W-16);target.y=clamp(target.y+dy*220*dt,16,H-16)}player.x+=(target.x-player.x)*.09;player.y+=(target.y-player.y)*.09;
      hazards.forEach(h=>{if(Math.hypot(player.x-h.x,player.y-h.y)<19){player.x=80;player.y=H/2;target.x=80;target.y=H/2;if(score>0){score--;if(scoreEl)scoreEl.textContent=score+' / 6'}if(status)status.textContent='擦到一段噪声了，别急，继续搜救。'}});
      ctx.save();ctx.translate(player.x,player.y);ctx.shadowBlur=18;ctx.shadowColor='#78d0d0';ctx.fillStyle='#b4ece0';ctx.strokeStyle='#f4efd9';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(-10,-9);ctx.lineTo(-5,0);ctx.lineTo(-10,9);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
      left-=dt;if(left<=0){left=0;active=false;cancelAnimationFrame(raf);if(status)status.textContent='时间到了，信号还在附近。再试一次？';if(startBtn)startBtn.textContent='重新开始 ↻'}
      ctx.fillStyle='rgba(238,230,212,.8)';ctx.font='11px ui-monospace,monospace';ctx.fillText('TIME '+Math.ceil(left)+'s',W-82,20);raf=requestAnimationFrame(draw)
    }
  }
  function start(){cancelAnimationFrame(raf);reset();active=true;last=performance.now();if(status)status.textContent='信号正在漂移……找到六颗光点！';if(startBtn)startBtn.textContent='重新开始 ↻';canvas.focus();raf=requestAnimationFrame(draw)}
  stop404Game=()=>{active=false;cancelAnimationFrame(raf)};
  startBtn?.addEventListener('click',start);reset();draw(0);
}
function mountContentWarning(){
  const modal=$('#content-warning');if(!modal)return;
  const key='lenszzz:content-warning:'+modal.dataset.warningKey;
  try{if(sessionStorage.getItem(key)==='accepted')return}catch(e){}
  closeLightbox();
  const check=$('#warning-consent',modal),next=$('#warning-continue',modal),exit=$('#warning-exit',modal);
  modal.classList.add('open');document.body.style.overflow='hidden';
  if(check&&next){check.addEventListener('change',()=>{next.disabled=!check.checked});next.addEventListener('click',()=>{
    if(!check.checked)return;try{sessionStorage.setItem(key,'accepted')}catch(e){}
    modal.classList.remove('open');document.body.style.overflow='';$('#post-body')?.focus({preventScroll:true});
  })}
  exit?.addEventListener('click',()=>{modal.classList.remove('open');document.body.style.overflow='';navigate('/Zzz/')});
  check?.focus({preventScroll:true});
}

/* ---------- theme ---------- */
function syncThemeChrome(t){
  document.documentElement.dataset.theme=t;
  const meta=$('meta[name="theme-color"]');if(meta)meta.content=t==='light'?'#e8e3d8':'#0b0b0a';
  $('.theme-toggle')?.setAttribute('aria-pressed',String(t==='light'));
}
const savedTheme = store.get('theme', matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');
syncThemeChrome(savedTheme);
$('.theme-toggle')?.addEventListener('click',()=>{
  const next = document.documentElement.dataset.theme==='light'?'dark':'light';
  syncThemeChrome(next); store.set('theme',next);setGiscusTheme();
  toast(next==='light'?'已调亮房间里的灯':'已关掉房间里的灯');
});
/* ---------- public page translation ---------- */
const langWrap=$('#language-wrap'),langTrigger=$('#language-trigger'),langMenu=$('#language-menu');
function setLanguageMenu(open){if(!langMenu||!langTrigger)return;langMenu.hidden=!open;langTrigger.setAttribute('aria-expanded',String(open));if(open)langMenu.querySelector('[data-translate-lang]')?.focus()}
langTrigger?.addEventListener('click',()=>setLanguageMenu(langMenu.hidden));
langMenu?.addEventListener('click',e=>{
  const option=e.target.closest('[data-translate-lang]');if(!option)return;
  const target=option.dataset.translateLang;const url=new URL('https://translate.google.com/translate');
  url.searchParams.set('sl','zh-CN');url.searchParams.set('tl',target);url.searchParams.set('u',location.href);
  window.open(url.href,'_blank','noopener,noreferrer');setLanguageMenu(false);
});
document.addEventListener('click',e=>{if(langWrap&&!langWrap.contains(e.target))setLanguageMenu(false)});

/* ---------- toast ---------- */
let toastTimer;
function toast(msg,ms=2600){
  const el=$('#toast'); if(!el)return;
  el.textContent=msg;el.classList.add('show');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),ms);
}
window.toast=toast;

/* ---------- header / progress ---------- */
const header=$('#site-header');
const progress=$('.reading-progress i');
let ticking=false,activePostSlug=null,postScrolled=false;
function revealVisible(){
  $$('.reveal:not(.in-view)').forEach(el=>{
    const r=el.getBoundingClientRect();
    if(r.top<innerHeight+140&&r.bottom>-140)el.classList.add('in-view');
  });
}
function onScroll(){
  if(ticking)return;ticking=true;
  requestAnimationFrame(()=>{
    const y=scrollY;
    header?.classList.toggle('scrolled',y>30);
    if(progress){
      const max=document.documentElement.scrollHeight-innerHeight;
      progress.style.width=(max>0?Math.min(100,y/max*100):0)+'%';
    }
    const heroImg=$('.hero-bg img');
    if(heroImg&&y<innerHeight*1.2&&!reduced)heroImg.style.translate=`0 ${y*.14}px`;
    const postHero=$('.post-hero-img img');
    if(postHero&&y<innerHeight&&!reduced)postHero.style.transform=`translateY(${y*.22}px)`;
    if(!reduced)revealVisible();
    if(activePostSlug&&!navigating&&(y>0||postScrolled)){
      const m=store.get('reading',{});m[activePostSlug]=Math.round(y);store.set('reading',m);
    }
    ticking=false;
  });
}
addEventListener('scroll',()=>{if(activePostSlug&&!navigating)postScrolled=true;onScroll()},{passive:true});onScroll();

/* ---------- drawer ---------- */
const drawer=$('#side-drawer'),backdrop=$('.drawer-backdrop'),menuBtn=$('.menu-trigger');
function setMenu(open){
  drawer?.classList.toggle('open',open);backdrop?.classList.toggle('open',open);
  menuBtn?.setAttribute('aria-expanded',String(open));drawer?.setAttribute('aria-hidden',String(!open));
  document.body.style.overflow=open?'hidden':'';
}
menuBtn?.addEventListener('click',()=>setMenu(!drawer.classList.contains('open')));
backdrop?.addEventListener('click',()=>setMenu(false));
addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(closeLightbox())return;
    setMenu(false);closePalette();closeEgg();setLanguageMenu(false);
  }
});
$$('.side-drawer a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));

/* ---------- page transitions ---------- */
let navigating=false,routeTimer,currentPath=location.pathname;
function scrollToHash(hash){
  if(!hash||hash.length<2)return;
  let id=hash.slice(1);try{id=decodeURIComponent(id)}catch(e){}
  const target=document.getElementById(id);
  target?.scrollIntoView({behavior:reduced?'auto':'smooth'});
}
async function navigate(url, push=true){
  if(navigating)return;
  closeLightbox();document.body.style.overflow='';
  clearTimeout(routeTimer);document.body.classList.remove('arriving');
  const dest=new URL(url,location.href);
  if(dest.origin!==location.origin||dest.pathname==='/Zzz/compass'||dest.pathname.startsWith('/Zzz/compass/')){location.href=dest.href;return}
  if(dest.pathname===currentPath){
    closePalette();setMenu(false);setLanguageMenu(false);
    if(dest.hash){
      scrollToHash(dest.hash);
      if(push&&dest.href!==location.href)history.pushState({path:dest.pathname},'',dest.href);
    }else if(!push){
      window.scrollTo({top:0,behavior:'smooth'});
    }
    return;
  }
  navigating=true;
  activePostSlug=null;postScrolled=false;
  const oldMain=$('#main');
  document.body.classList.add('leaving');
  savePlayerState();
  try{
    const response=await fetch(dest.href,{headers:{'X-Requested-With':'LensZzz'}});
    if(!response.ok)throw new Error('route '+response.status);
    const text=await response.text();
    const parsed=new DOMParser().parseFromString(text,'text/html');
    const incoming=parsed.querySelector('#main');
    if(!incoming)throw new Error('missing main');
    await new Promise(r=>setTimeout(r,reduced?0:270));
    oldMain.innerHTML=incoming.innerHTML;
    document.title=parsed.title;
    const desc=parsed.querySelector('meta[name="description"]')?.content||'';
    const ogTitle=parsed.querySelector('meta[property="og:title"]')?.content||parsed.title;
    const ogDesc=parsed.querySelector('meta[property="og:description"]')?.content||desc;
    const ogImage=parsed.querySelector('meta[property="og:image"]')?.content||'';
    const metaSet=(selector,value)=>{const m=document.querySelector(selector);if(m)m.content=value};
    metaSet('meta[name="description"]',desc);metaSet('meta[property="og:title"]',ogTitle);metaSet('meta[property="og:description"]',ogDesc);metaSet('meta[property="og:image"]',ogImage);
    document.body.className=parsed.body.className;
    if(!reduced&&matchMedia('(pointer:fine)').matches)document.body.classList.add('has-custom-cursor');
    document.body.dataset.path=parsed.body.dataset.path||dest.pathname;
    currentPath=dest.pathname;
    if(push)history.pushState({path:dest.pathname},'',dest.href);
    document.body.classList.add('arriving');
    closePalette();setMenu(false);setLanguageMenu(false);
    window.scrollTo(0,0);onScroll();
    mountPage();
    if(dest.hash)setTimeout(()=>scrollToHash(dest.hash),120);
    routeTimer=setTimeout(()=>document.body.classList.remove('arriving'),800);
  }catch(err){
    console.warn('Soft navigation fallback:',err);
    location.href=dest.href;
  }finally{navigating=false;document.body.classList.remove('leaving')}
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[data-link]');
  if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank')return;
  const href=a.getAttribute('href');if(!href||href.startsWith('#'))return;
  e.preventDefault();navigate(href);
});
addEventListener('popstate',()=>navigate(location.href,false));
addEventListener('pageshow',()=>{document.body.classList.remove('leaving');navigating=false});

/* ---------- subtle 3D tilt / lens parallax ---------- */
if(!reduced&&matchMedia('(pointer:fine)').matches){
  document.addEventListener('pointermove',e=>{
    const card=e.target.closest('.contents-row');if(!card)return;
    const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    card.style.setProperty('--rx',(-y*3.2).toFixed(2)+'deg');card.style.setProperty('--ry',(x*3.2).toFixed(2)+'deg');
  },{passive:true});
  document.addEventListener('pointerout',e=>{const card=e.target.closest?.('.contents-row');if(card&&!card.contains(e.relatedTarget)){card.style.removeProperty('--rx');card.style.removeProperty('--ry')}},{passive:true});
}

function randomPost(){
  const p=D.posts[Math.floor(Math.random()*D.posts.length)];
  toast('正在翻开：'+p.title);
  setTimeout(()=>navigate(p.url),450);
}

/* ---------- image lightbox (portal on body, with zoom & pan) ---------- */
const lbState={open:false,items:[],index:0,scale:1,tx:0,ty:0,dragging:false,moved:false,pinching:false,suppressClick:false,startX:0,startY:0,startTx:0,startTy:0,pinchDist:0,pinchScale:1,lastFocus:null};
let lbEl=null,lbImg=null,lbViewport=null,lbCount=null,lbCaption=null,lbReset=null,lbZoomIn=null,lbZoomOut=null,lbPrev=null,lbNext=null;
function ensureLightbox(){
  if(lbEl)return lbEl;
  lbEl=document.createElement('div');
  lbEl.id='image-lightbox';
  lbEl.className='image-lightbox';
  lbEl.setAttribute('role','dialog');
  lbEl.setAttribute('aria-modal','true');
  lbEl.setAttribute('aria-hidden','true');
  lbEl.setAttribute('aria-label','图片放大查看');
  lbEl.innerHTML=`
    <div class="lightbox-bar">
      <div class="lightbox-meta">
        <span class="lightbox-count" id="lightbox-count" hidden></span>
        <span class="lightbox-caption" id="lightbox-caption"></span>
      </div>
      <div class="lightbox-actions">
        <button type="button" id="lightbox-zoom-out" aria-label="缩小" title="缩小 (-)">−</button>
        <button type="button" id="lightbox-zoom-reset" aria-label="重置缩放" title="重置缩放 (0)">100%</button>
        <button type="button" id="lightbox-zoom-in" aria-label="放大" title="放大 (+)">＋</button>
        <button type="button" class="lightbox-close" id="lightbox-close" aria-label="关闭" title="关闭 (ESC)">×</button>
      </div>
    </div>
    <div class="lightbox-stage">
      <button type="button" class="lightbox-nav prev" id="lightbox-prev" aria-label="上一张" title="上一张 (←)" hidden>‹</button>
      <div class="lightbox-viewport" id="lightbox-viewport">
        <img class="lightbox-img" id="lightbox-img" alt="">
      </div>
      <button type="button" class="lightbox-nav next" id="lightbox-next" aria-label="下一张" title="下一张 (→)" hidden>›</button>
    </div>
    <div class="lightbox-hint">点击图片放大细节 · 滚轮或双指缩放 · 拖拽移动 · 点击背景或 ESC 关闭</div>
  `;
  document.body.appendChild(lbEl);
  lbImg=$('#lightbox-img',lbEl);
  lbViewport=$('#lightbox-viewport',lbEl);
  lbCount=$('#lightbox-count',lbEl);
  lbCaption=$('#lightbox-caption',lbEl);
  lbReset=$('#lightbox-zoom-reset',lbEl);
  lbZoomIn=$('#lightbox-zoom-in',lbEl);
  lbZoomOut=$('#lightbox-zoom-out',lbEl);
  lbPrev=$('#lightbox-prev',lbEl);
  lbNext=$('#lightbox-next',lbEl);

  const getMaxScale=()=>{
    const cw=lbImg.clientWidth||1,ch=lbImg.clientHeight||1;
    const nw=lbImg.naturalWidth||cw,nh=lbImg.naturalHeight||ch;
    return Math.max(4,Math.min(10,Math.ceil(Math.max(nw/cw,nh/ch)*1.5)));
  };
  const clampPan=()=>{
    const vw=lbViewport.clientWidth||1,vh=lbViewport.clientHeight||1;
    const zw=lbImg.clientWidth*lbState.scale,zh=lbImg.clientHeight*lbState.scale;
    const maxX=Math.max(0,(zw-vw)/2+24),maxY=Math.max(0,(zh-vh)/2+24);
    lbState.tx=Math.max(-maxX,Math.min(maxX,lbState.tx));
    lbState.ty=Math.max(-maxY,Math.min(maxY,lbState.ty));
  };
  const renderTransform=()=>{
    if(lbState.scale<=1.01){lbState.scale=1;lbState.tx=0;lbState.ty=0}
    else clampPan();
    lbImg.style.transform=`translate3d(${lbState.tx}px,${lbState.ty}px,0) scale(${lbState.scale})`;
    lbEl.classList.toggle('is-zoomed',lbState.scale>1.01);
    lbReset.textContent=Math.round(lbState.scale*100)+'%';
    lbZoomOut.disabled=lbState.scale<=1.01;
    lbZoomIn.disabled=lbState.scale>=getMaxScale();
  };
  const fitImage=()=>{
    const nw=lbImg.naturalWidth,nh=lbImg.naturalHeight;
    const vw=lbViewport.clientWidth,vh=lbViewport.clientHeight;
    if(!nw||!nh||!vw||!vh){lbImg.style.width='';lbImg.style.height='';return}
    const fitRatio=Math.min(vw/nw,vh/nh);
    if(fitRatio>1){
      const k=Math.min(fitRatio*.94,1.85);
      lbImg.style.width=Math.round(nw*k)+'px';
      lbImg.style.height='auto';
    }else{
      lbImg.style.width='';
      lbImg.style.height='';
    }
    renderTransform();
  };
  const setScale=(next,cx=null,cy=null)=>{
    const maxS=getMaxScale();
    const clamped=Math.max(1,Math.min(maxS,next));
    const prev=lbState.scale;
    if(clamped<=1.01){
      lbState.scale=1;lbState.tx=0;lbState.ty=0;
      renderTransform();return;
    }
    if(cx!==null&&cy!==null){
      const r=lbViewport.getBoundingClientRect();
      const dx=cx-(r.left+r.width/2),dy=cy-(r.top+r.height/2);
      const ux=(dx-lbState.tx)/prev,uy=(dy-lbState.ty)/prev;
      lbState.scale=clamped;
      lbState.tx=dx-ux*clamped;
      lbState.ty=dy-uy*clamped;
    }else{
      const ratio=clamped/prev;
      lbState.scale=clamped;
      lbState.tx*=ratio;lbState.ty*=ratio;
    }
    renderTransform();
  };

  lbEl._fitImage=fitImage;
  lbEl._setScale=setScale;
  lbEl._getMaxScale=getMaxScale;
  lbEl._render=renderTransform;

  lbImg.addEventListener('load',()=>{if(lbState.open){lbState.scale=1;lbState.tx=0;lbState.ty=0;fitImage()}});
  $('#lightbox-close',lbEl).addEventListener('click',closeLightbox);
  lbZoomIn.addEventListener('click',()=>setScale(lbState.scale*1.4));
  lbZoomOut.addEventListener('click',()=>setScale(lbState.scale/1.4));
  lbReset.addEventListener('click',()=>setScale(1));
  lbPrev.addEventListener('click',()=>stepLightbox(-1));
  lbNext.addEventListener('click',()=>stepLightbox(1));

  lbViewport.addEventListener('click',e=>{
    if(e.target===lbImg){
      if(lbState.suppressClick){lbState.suppressClick=false;return}
      if(lbState.scale<=1.05)setScale(Math.min(getMaxScale(),2.2),e.clientX,e.clientY);
      else setScale(1);
      return;
    }
    closeLightbox();
  });
  lbEl.querySelector('.lightbox-stage').addEventListener('click',e=>{
    if(e.target===e.currentTarget)closeLightbox();
  });

  lbViewport.addEventListener('wheel',e=>{
    if(!lbState.open)return;
    e.preventDefault();
    const factor=Math.max(.78,Math.min(1.28,Math.pow(1.0018,-e.deltaY)));
    setScale(lbState.scale*factor,e.clientX,e.clientY);
  },{passive:false});

  lbImg.addEventListener('pointerdown',e=>{
    if(e.button!==0||lbState.pinching||lbState.scale<=1.01)return;
    e.preventDefault();
    lbState.dragging=true;lbState.moved=false;
    lbState.startX=e.clientX;lbState.startY=e.clientY;
    lbState.startTx=lbState.tx;lbState.startTy=lbState.ty;
  });
  addEventListener('pointermove',e=>{
    if(!lbState.dragging||lbState.pinching)return;
    const dx=e.clientX-lbState.startX,dy=e.clientY-lbState.startY;
    if(!lbState.moved&&Math.hypot(dx,dy)>4){lbState.moved=true;lbEl.classList.add('is-dragging')}
    if(lbState.moved){lbState.tx=lbState.startTx+dx;lbState.ty=lbState.startTy+dy;renderTransform()}
  });
  const endDrag=()=>{
    if(!lbState.dragging)return;
    if(lbState.moved){lbState.suppressClick=true;setTimeout(()=>{lbState.suppressClick=false},40)}
    lbState.dragging=false;lbState.moved=false;lbEl?.classList.remove('is-dragging');
  };
  addEventListener('pointerup',endDrag);
  addEventListener('pointercancel',endDrag);

  lbViewport.addEventListener('touchstart',e=>{
    if(e.touches.length===2){
      lbState.pinching=true;lbState.dragging=false;lbEl.classList.remove('is-dragging');
      const [a,b]=e.touches;
      lbState.pinchDist=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1;
      lbState.pinchScale=lbState.scale;
    }
  },{passive:true});
  lbViewport.addEventListener('touchmove',e=>{
    if(e.touches.length===2&&lbState.pinching){
      e.preventDefault();
      const [a,b]=e.touches;
      const dist=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
      setScale(lbState.pinchScale*(dist/lbState.pinchDist),(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);
    }
  },{passive:false});
  lbViewport.addEventListener('touchend',e=>{
    if(e.touches.length<2)lbState.pinching=false;
  },{passive:true});

  addEventListener('resize',()=>{if(lbState.open)fitImage()},{passive:true});
  return lbEl;
}
function describeImage(img){
  const card=img.closest('.world-art-card');
  const fig=img.closest('figure');
  const h3=card?.querySelector('h3')?.textContent?.trim();
  const cap=fig?.querySelector('figcaption')?.textContent?.trim();
  const alt=img.getAttribute('alt')?.trim();
  return h3||alt||(cap&&!/^ARCHIVE SCAN/i.test(cap)?cap:'')||'';
}
function showLightboxIndex(idx){
  if(!lbState.items.length)return;
  lbState.index=(idx+lbState.items.length)%lbState.items.length;
  const target=lbState.items[lbState.index];
  const src=target.currentSrc||target.getAttribute('src')||target.src;
  lbState.scale=1;lbState.tx=0;lbState.ty=0;
  lbImg.style.width='';lbImg.style.height='';
  lbImg.src=src;
  lbImg.alt=target.getAttribute('alt')||'';
  lbCaption.textContent=describeImage(target);
  const multi=lbState.items.length>1;
  lbCount.hidden=!multi;lbPrev.hidden=!multi;lbNext.hidden=!multi;
  if(multi)lbCount.textContent=`${lbState.index+1} / ${lbState.items.length}`;
  lbEl._render();
  if(lbImg.complete&&lbImg.naturalWidth)lbEl._fitImage();
}
function stepLightbox(delta){if(lbState.open&&lbState.items.length>1)showLightboxIndex(lbState.index+delta)}
function openLightbox(img){
  if($('#content-warning.open'))return;
  ensureLightbox();
  const scope=$('#main')||document;
  const list=$$('.story-image img, .world-bridge img',scope).filter(el=>!el.closest('a')&&!el.closest('.filtered-out')&&!el.closest('[hidden]')&&el.getClientRects().length>0);
  lbState.items=list.length?list:[img];
  const idx=lbState.items.indexOf(img);
  lbState.lastFocus=document.activeElement;
  lbState.open=true;
  lbEl.classList.add('open');
  lbEl.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  showLightboxIndex(idx>=0?idx:0);
  requestAnimationFrame(()=>lbEl._fitImage());
  $('#lightbox-close',lbEl)?.focus({preventScroll:true});
}
function closeLightbox(){
  if(!lbState.open)return false;
  lbState.open=false;lbState.dragging=false;lbState.pinching=false;
  lbEl?.classList.remove('open','is-zoomed','is-dragging');
  lbEl?.setAttribute('aria-hidden','true');
  if(!$('#content-warning.open')&&!drawer?.classList.contains('open'))document.body.style.overflow='';
  lbState.lastFocus?.focus?.({preventScroll:true});
  lbState.lastFocus=null;
  return true;
}
document.addEventListener('click',e=>{
  const img=e.target.closest('.story-image img, .world-bridge img');
  if(!img||img.closest('a'))return;
  e.preventDefault();
  openLightbox(img);
});
addEventListener('keydown',e=>{
  if(!lbState.open||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='ArrowLeft'){e.preventDefault();stepLightbox(-1)}
  else if(e.key==='ArrowRight'){e.preventDefault();stepLightbox(1)}
  else if(e.key==='+'||e.key==='='){e.preventDefault();lbEl._setScale(lbState.scale*1.35)}
  else if(e.key==='-'||e.key==='_'){e.preventDefault();lbEl._setScale(lbState.scale/1.35)}
  else if(e.key==='0'){e.preventDefault();lbEl._setScale(1)}
});

/* ---------- route hydration: bind interactions on load and after soft page swaps ---------- */
let routeObserver=null,tocObserver=null;
function mountPage(){
  stop404Game?.();stop404Game=null;
  if(routeObserver){routeObserver.disconnect();routeObserver=null}
  if(tocObserver){tocObserver.disconnect();tocObserver=null}
  activePostSlug=null;postScrolled=false;
  const main=$('#main');if(!main)return;
  const revealNodes=$$('.post-card,.section-head,.compass-card,.archive-year,.label-tile,.about-card,.story-image,.world-dossier,.world-art-card,.world-teaser,.post-body > p,.post-body > .dialogue,.post-body > blockquote',main);
  if('IntersectionObserver' in window&&!reduced){
    routeObserver=new IntersectionObserver(entries=>entries.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in-view');routeObserver?.unobserve(en.target)}}),{threshold:0,rootMargin:'120px 0px 120px'});
    revealNodes.forEach(el=>{
      const r=el.getBoundingClientRect();
      if(el.offsetHeight>innerHeight*0.72||(r.top<innerHeight+120&&r.bottom>-120)){
        el.classList.add('reveal','in-view');
      }else{
        el.classList.add('reveal');
        routeObserver.observe(el);
      }
    });
  }else{
    revealNodes.forEach(el=>el.classList.add('reveal','in-view'));
  }
  $$('.filter-bar button',main).forEach(btn=>btn.addEventListener('click',()=>{
    $$('.filter-bar button',main).forEach(b=>b.classList.remove('active'));btn.classList.add('active');
    const f=btn.dataset.filter;
    $$('#post-grid .post-card',main).forEach(card=>{
      const show=f==='all'||card.dataset.labels.split(',').includes(f);
      card.classList.toggle('filtered-out',!show);
      if(show){card.style.animation='none';card.offsetHeight;card.style.animation='';}
    });
  }));
  $$('.world-filter button',main).forEach(btn=>btn.addEventListener('click',()=>{
    $$('.world-filter button',main).forEach(b=>b.classList.remove('active'));btn.classList.add('active');
    const f=btn.dataset.worldFilter;
    $$('.world-art-card',main).forEach(card=>card.classList.toggle('filtered-out',f!=='all'&&card.dataset.worldType!==f));
  }));
  ['#random-post','#random-post-2'].forEach(sel=>$(sel,main)?.addEventListener('click',randomPost));
  if(!reduced){
    $$('.magnetic',main).forEach(btn=>{
      if(btn.dataset.magBound==='1')return;btn.dataset.magBound='1';
      btn.addEventListener('pointermove',e=>{const r=btn.getBoundingClientRect();btn.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.12}px,${(e.clientY-r.top-r.height/2)*.18}px)`});
      btn.addEventListener('pointerleave',()=>btn.style.transform='');
    });
  }
  const postBody=$('#post-body',main);
  if(postBody){
    if(!postBody.classList.contains('story')){
      const firstP=postBody.querySelector(':scope > p:first-of-type');
      const txt=firstP?.textContent.trim()||'';
      if(firstP&&(txt.length<45||/^[（(\[「『【■□◆◇★☆•—\-·0-9一二三四五六七八九十序]/.test(txt)))postBody.classList.add('no-dropcap');
    }
    const sizes=[16,17,18,19,20,22,24];let si=sizes.indexOf(store.get('readingSize',19));if(si<0)si=3;
    const apply=()=>{document.documentElement.style.setProperty('--reading-size',sizes[si]+'px');store.set('readingSize',sizes[si])};apply();
    $('#font-increase',main)?.addEventListener('click',()=>{si=Math.min(sizes.length-1,si+1);apply();toast('字号 '+sizes[si]+'px')});
    $('#font-decrease',main)?.addEventListener('click',()=>{si=Math.max(0,si-1);apply();toast('字号 '+sizes[si]+'px')});
    $('#focus-mode',main)?.addEventListener('click',e=>{document.body.classList.toggle('focus-reading');e.currentTarget.classList.toggle('active');toast(document.body.classList.contains('focus-reading')?'专注模式：世界暂时退后':'已回到房间')});
    $('#copy-link',main)?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);toast('链接已复制')}catch(e){toast('复制失败，请手动复制地址栏')}});
    $('#share-post',main)?.addEventListener('click',async()=>{const data={title:document.title,text:$('.post-header-new h1',main)?.textContent||document.title,url:location.href};if(navigator.share){try{await navigator.share(data)}catch(e){}}else{try{await navigator.clipboard.writeText(location.href);toast('链接已复制，去分享吧')}catch(e){}}});
    const slug=$('.post-page',main)?.dataset.slug,like=$('#like-post',main);
    if(like&&slug){const stars=store.get('stars',[]);if(stars.includes(slug)){like.classList.add('liked');like.innerHTML='已留一颗星 <b>★</b>'}like.addEventListener('click',()=>{let a=store.get('stars',[]);if(a.includes(slug)){a=a.filter(x=>x!==slug);like.classList.remove('liked');like.innerHTML='留一颗星 <b>☆</b>';toast('星星收了回去')}else{a.push(slug);like.classList.add('liked');like.innerHTML='已留一颗星 <b>★</b>';toast('一颗星留在了这片梦里 ✦');burst(innerWidth/2,innerHeight/2)}store.set('stars',a)})}
    const tocLinks=$$('.toc a',main);
    if(tocLinks.length&&'IntersectionObserver' in window){
      const heads=tocLinks.map(a=>{const h=a.getAttribute('href')||'';if(!h.startsWith('#'))return null;let id=h.slice(1);try{id=decodeURIComponent(id)}catch(e){}return document.getElementById(id)}).filter(Boolean);
      tocObserver=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)tocLinks.forEach(a=>{const h=a.getAttribute('href')||'';let id=h.slice(1);try{id=decodeURIComponent(id)}catch(e){}a.classList.toggle('active',id===en.target.id)})}),{rootMargin:'-15% 0px -70% 0px'});
      heads.forEach(h=>tocObserver.observe(h));
    }
    if(slug){
      const mem=store.get('reading',{});
      if(mem[slug]&&mem[slug]>600&&!location.hash&&!$('#reading-resume',postBody)){
        const savedPos=mem[slug];
        const bar=document.createElement('div');
        bar.id='reading-resume';bar.className='reading-resume';
        bar.innerHTML='<span>上次已读到后文 · 要回到上次的位置吗？</span><div class="reading-resume-actions"><button type="button" data-resume="go">继续阅读</button><button type="button" data-resume="dismiss">从头开始</button></div>';
        bar.addEventListener('click',e=>{
          const act=e.target.closest('button')?.dataset.resume;if(!act)return;
          if(act==='go')scrollTo({top:savedPos,behavior:reduced?'auto':'smooth'});
          else{const next=store.get('reading',{});delete next[slug];store.set('reading',next)}
          bar.remove();
        });
        postBody.prepend(bar);
      }
      activePostSlug=slug;
    }
  }
  mountComments();mountContentWarning();mountContents();mountArtifactRoom(main);mount404Game(main);
}
mountPage();

/* ---------- search / command palette ---------- */
const palette=$('#command-palette'),pInput=$('#palette-input'),pResults=$('#palette-results'),pInfo=$('#palette-info');
let searchData=null,results=[],selected=0,searchTimer;
async function loadSearch(){
  if(searchData)return searchData;
  try{const r=await fetch('/Zzz/assets/js/search.json');searchData=await r.json()}catch(e){searchData=[]}
  return searchData;
}
function openPalette(){
  palette.classList.add('open');palette.setAttribute('aria-hidden','false');
  setTimeout(()=>pInput.focus(),80);loadSearch().then(()=>doSearch());
}
function closePalette(){palette?.classList.remove('open');palette?.setAttribute('aria-hidden','true')}
$$('.search-trigger').forEach(b=>b.addEventListener('click',openPalette));
$('.palette-backdrop')?.addEventListener('click',closePalette);
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();palette.classList.contains('open')?closePalette():openPalette()}
  if(e.key==='/'&&!palette.classList.contains('open')&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();openPalette()}
  if(!palette?.classList.contains('open'))return;
  if(e.key==='ArrowDown'){e.preventDefault();selected=Math.min(results.length-1,selected+1);renderResults()}
  if(e.key==='ArrowUp'){e.preventDefault();selected=Math.max(0,selected-1);renderResults()}
  if(e.key==='Enter'&&results[selected]){e.preventDefault();navigate(results[selected].url)}
});
pInput?.addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(doSearch,90)});
function highlight(text,q){
  if(!q)return text;
  const i=text.toLowerCase().indexOf(q.toLowerCase());
  if(i<0)return text;
  return text.slice(0,i)+'<mark>'+text.slice(i,i+q.length)+'</mark>'+text.slice(i+q.length);
}
async function doSearch(){
  const q=pInput.value.trim();const data=await loadSearch();
  if(!q){results=data.slice(0,8).map(x=>({...x,score:0}));pInfo.textContent=`输入关键词，穿越 ${data.length} 片梦的碎片；也可搜索标签或年份`}
  else{
    const low=q.toLowerCase();
    results=data.map(x=>{
      let score=0,idx=-1;
      if(x.title.toLowerCase().includes(low))score+=100;
      if(x.labels.join(' ').toLowerCase().includes(low))score+=45;
      if(x.date.includes(low))score+=25;
      idx=x.text.toLowerCase().indexOf(low);if(idx>=0)score+=20;
      return{...x,score,idx};
    }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,12);
    pInfo.textContent=results.length?`找到 ${results.length} 片相关碎片`:'没有找到。换个词，或者去梦里别处看看。 (｡•́︿•̀｡)';
  }
  selected=0;renderResults();
}
function renderResults(){
  pResults.innerHTML=results.map((r,i)=>{
    let snippet=r.excerpt;
    const q=pInput.value.trim();
    if(q&&r.idx>=0)snippet=r.text.slice(Math.max(0,r.idx-35),r.idx+90);
    return `<a class="palette-item ${i===selected?'selected':''}" href="${r.url}" data-link data-i="${i}"><span class="num">${String(i+1).padStart(2,'0')}</span><div><strong>${highlight(r.title,q)}</strong><small>${r.date} · ${r.labels.join(' / ')}</small></div><span>↗</span><p>${highlight(snippet,q)}</p></a>`
  }).join('');
  $$('.palette-item',pResults).forEach(el=>{
    el.addEventListener('mousemove',()=>{selected=+el.dataset.i;$$('.palette-item',pResults).forEach(x=>x.classList.toggle('selected',x===el))});
    el.addEventListener('click',e=>{e.preventDefault();navigate(el.getAttribute('href'))});
  });
  $('.palette-item.selected')?.scrollIntoView({block:'nearest'});
}

/* ---------- BGM player (continuous across pages via sessionStorage) ---------- */
const audio=new Audio();audio.preload='none';
let playlist=[],trackIndex=store.get('trackIndex',0),isPlaying=false,seeking=false,pendingPlayTrack=null;
const disc=$('#player-disc'),trackName=$('#track-name'),trackStatus=$('#track-status'),trackProgress=$('#track-progress'),trackList=$('#track-list');
function fmt(s){if(!isFinite(s))return'0:00';return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')}
function savePlayerState(){
  try{sessionStorage.setItem('lenszzz:player',JSON.stringify({src:audio.src,index:trackIndex,time:audio.currentTime||0,playing:!audio.paused&&!!audio.src,volume:audio.volume}))}catch(e){}
}
function loadTrack(i,autoplay=true){
  if(!playlist.length)return;
  trackIndex=(i+playlist.length)%playlist.length;store.set('trackIndex',trackIndex);
  audio.loop=!!playlist[trackIndex].loop;
  audio.src=playlist[trackIndex].src;audio.load();
  updateTrackUI();
  if(autoplay)audio.play().catch(()=>{});
  savePlayerState();
}
function updateTrackUI(){
  const t=playlist[trackIndex];if(!t)return;
  trackName.textContent=String(trackIndex+1).padStart(2,'0')+' · '+t.title.toUpperCase();
  $$('#track-list li').forEach((li,i)=>li.classList.toggle('active',i===trackIndex));
  document.title=document.title.replace(/^♫ /,'');
}
function togglePlay(){
  if(!audio.src||audio.src===location.href)loadTrack(trackIndex,false);
  if(audio.paused)audio.play().catch(()=>toast('浏览器阻止了自动播放，请再点一次'));else audio.pause();
}
$('#btn-play')?.addEventListener('click',togglePlay);
$('#btn-prev')?.addEventListener('click',()=>loadTrack(trackIndex-1,true));
$('#btn-next')?.addEventListener('click',()=>loadTrack(trackIndex+1,true));
$('#player-disc')?.addEventListener('click',()=>{const open=$('#player').classList.toggle('open');$('#player-disc')?.setAttribute('aria-expanded',String(open))});
$('#btn-list')?.addEventListener('click',()=>{const open=trackList.classList.toggle('open');$('#btn-list')?.setAttribute('aria-expanded',String(open))});
$('#volume')?.addEventListener('input',e=>{audio.volume=+e.target.value;savePlayerState()});
$('.player-timeline')?.addEventListener('click',e=>{
  if(!audio.duration)return;const r=e.currentTarget.getBoundingClientRect();
  audio.currentTime=(e.clientX-r.left)/r.width*audio.duration;
});
audio.addEventListener('play',()=>{isPlaying=true;disc?.classList.add('playing');$('#btn-play').textContent='⏸';trackStatus.textContent='正在播放 · '+fmt(audio.currentTime);savePlayerState()});
audio.addEventListener('pause',()=>{isPlaying=false;disc?.classList.remove('playing');$('#btn-play').textContent='▶';trackStatus.textContent='已暂停 · '+fmt(audio.currentTime);savePlayerState()});
audio.addEventListener('ended',()=>loadTrack(trackIndex+1,true));
audio.addEventListener('timeupdate',()=>{
  if(audio.duration&&!seeking)trackProgress.style.width=(audio.currentTime/audio.duration*100)+'%';
  if(isPlaying)trackStatus.textContent='正在播放 · '+fmt(audio.currentTime)+' / '+fmt(audio.duration);
});
audio.addEventListener('error',()=>{if(audio.src)trackStatus.textContent='音源加载失败，试试下一首'});
setInterval(savePlayerState,4000);
addEventListener('pagehide',savePlayerState);
document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-play-track]');if(!trigger)return;
  const idx=Number(trigger.dataset.playTrack);
  if(!playlist.length){pendingPlayTrack=idx;toast('正在载入深空声景……');return}
  if(!playlist[idx]){toast('这段声景还在信号之外');return}
  $('#player')?.classList.add('open');$('#player-disc')?.setAttribute('aria-expanded','true');loadTrack(idx,true);toast('接入深空声景 · 音乐可随时暂停',3200);
});
fetch('/Zzz/assets/audio/playlist.json').then(r=>r.json()).then(list=>{
  playlist=list;
  trackList.innerHTML=list.map((t,i)=>`<li data-i="${i}"><span>${t.title}</span></li>`).join('');
  $$('#track-list li').forEach(li=>li.addEventListener('click',()=>loadTrack(+li.dataset.i,true)));
  let saved=null;try{saved=JSON.parse(sessionStorage.getItem('lenszzz:player')||'null')}catch(e){}
  if(pendingPlayTrack!==null&&playlist[pendingPlayTrack]){
    const idx=pendingPlayTrack;pendingPlayTrack=null;$('#player')?.classList.add('open');$('#player-disc')?.setAttribute('aria-expanded','true');loadTrack(idx,true);toast('接入深空声景 · 音乐可随时暂停',3200);
  }else if(saved){trackIndex=saved.index||0;audio.volume=saved.volume??.7;$('#volume').value=audio.volume;audio.loop=!!playlist[trackIndex]?.loop;audio.src=saved.src||playlist[trackIndex].src;audio.currentTime=saved.time||0;updateTrackUI();
    if(saved.playing){audio.play().catch(()=>{trackStatus.textContent='点击唱片，继续上次的梦'})}
  }else{audio.volume=.7;updateTrackUI()}
}).catch(()=>{if(trackStatus)trackStatus.textContent='播放列表加载失败'});

/* ---------- terminal easter egg: triple click + commands ---------- */
const eggLines=[
  '<span class="nb-log-tag" style="color:#e94f4f">// WARNING:</span> [已解密] 你相信这个世界是由？组成的吗？',
  '<span class="nb-log-tag" style="color:#e94f4f">// SIGNAL LOST:</span> 雨水倒流回天空，时钟的秒针开始生锈。',
  '<span class="nb-log-tag" style="color:#e94f4f">// WANDERER:</span> 在废墟里，听到了一声叹息。',
  '<span class="nb-log-tag" style="color:#e94f4f">// TIMEOUT:</span> 不要注视深渊太久，会超时哦。',
  '<span class="nb-log-tag" style="color:#e94f4f">// CACHE CLEARED:</span> 有些故事没有记录，一起清空了。',
  '<span class="nb-log-tag" style="color:#e94f4f">// GLITCH:</span> 你点得太快，错位了半秒。'
];
const termTitle=$('#terminal-title'),termBody=$('#terminal-body');
let clickCount=0,clickTimer;
function addLog(html){const p=document.createElement('p');p.className='nb-log-line';p.innerHTML=html;termBody.insertBefore(p,termBody.lastElementChild);termBody.scrollTop=termBody.scrollHeight}
termTitle?.addEventListener('click',()=>{
  clickCount++;clearTimeout(clickTimer);
  if(clickCount===3){addLog(eggLines[Math.floor(Math.random()*eggLines.length)]);clickCount=0;pulseTitle()}
  clickTimer=setTimeout(()=>clickCount=0,1000);
});
function pulseTitle(){termTitle.style.color='var(--danger)';setTimeout(()=>termTitle.style.color='',600)}
const commands={
  help:()=>[
    '// AVAILABLE: help, ls, ls posts, whoami, date, about, music, play, pause, next, theme, search, clear, dream, fish, zzz, compass, worlds, sudo',
    '// TIP: 连点 SYSTEM.LOG 三次；页面里还有一些微小、可点击的东西。'
  ],
  ls:()=>['archive/   labels/   worlds/   compass/   about/   feed.xml   secret/   25-tracks/'],
  'ls posts':()=>D.posts.slice(0,10).map((p,i)=>String(i+1).padStart(2,'0')+'  '+p.date+'  '+p.title).concat(['// …共 '+D.posts.length+' 篇；输入 archive 查看全部']),
  whoami:()=>['guest —— 一名路过的造梦者。','// 你的星星：'+store.get('stars',[]).length+' 颗'],
  date:()=>[new Date().toLocaleString('zh-CN',{hour12:false})+' · 此地时间可能并不存在'],
  about:()=>['Lens Zzz 的小屋。梦的碎片，散落在尘世间。','// HTML 静态重制 · 原博客内容完整迁移'],
  music:()=>['25 TRACKS · MINECRAFT / C418 + DEEP FIELD','// 当前：'+(playlist[trackIndex]?.title||'未加载')+' · 输入 play 播放，next 切歌'], 
  play:()=>{if(!audio.src)loadTrack(trackIndex,true);else audio.play().catch(()=>{});return['// 让梦有声音。']},pause:()=>{audio.pause();return['// 声音退到房间后面。']},next:()=>{loadTrack(trackIndex+1,true);return['// 跳到下一首：'+(playlist[(trackIndex)%Math.max(1,playlist.length)]?.title||'')]},
  theme:()=>{document.querySelector('.theme-toggle')?.click();return['// 光线已经切换。']},search:()=>{openPalette();return['// 搜索面板已打开。']},clear:()=>{$$('.nb-log-line',termBody).forEach(x=>x.remove());return[]},
  dream:()=>['// 正在生成梦境……','// 梦说：它不打算被生成。'],
  fish:()=>{openEgg('fish');return['// 你抬起头。有什么东西正从天花板游过。']},
  zzz:()=>{openEgg('zzz');return['// 嘘——']},
  compass:()=>{navigate(D.site.test);return['// 正在接入本地秘径罗盘。']},
  worlds:()=>{navigate('/Zzz/worlds/');return['// 正在打开《昼之下》设定档案。']},
  sudo:()=>['guest is not in the sudoers file. This incident will be reported.','// ……给梦境管理处。'],
  'rm -rf':()=>['// 不行。这些碎片要留着。'],
  exit:()=>['// 你已经在房间里了。'],
  hello:()=>['// 你好，陌生人。'],hi:()=>['// 你好，陌生人。']
};
$('#terminal-form')?.addEventListener('submit',e=>{
  e.preventDefault();const input=$('#terminal-input');const raw=input.value.trim();if(!raw)return;input.value='';
  addLog('<span class="nb-prompt">guest@blog:~$</span> '+raw.replace(/</g,'&lt;'));
  const key=raw.toLowerCase();
  let fn=commands[key];
  if(!fn&&key.startsWith('search ')){openPalette();pInput.value=raw.slice(7);doSearch();fn=()=>['// 正在搜索：'+raw.slice(7)]}
  if(!fn&&key.startsWith('cat ')){const name=raw.slice(4);const p=D.posts.find(x=>x.title.includes(name));fn=()=>p?['// '+p.title+' · '+p.date,'// '+p.excerpt,'// 输入 open '+p.title+' 前往']:['cat: '+name+': 没有这个文件']}
  if(!fn&&key.startsWith('open ')){const name=raw.slice(5);const p=D.posts.find(x=>x.title.includes(name));if(p){navigate(p.url);fn=()=>['// 正在翻开：'+p.title]}else fn=()=>['// 找不到这片梦。']}
  const lines=fn?fn():['command not found: '+raw+' · 输入 help 看看'];
  lines.forEach((l,i)=>setTimeout(()=>addLog(l),i*70));
});

/* ---------- secret speck & egg overlay ---------- */
$('.secret-trigger')?.addEventListener('click',()=>openEgg('dust'));
let eggOpen=false,eggRAF,eggCleanup=null;
function openEgg(kind){
  const ov=$('#egg-overlay');if(!ov)return;
  const titles={fish:['鱼儿不需要做梦','你抬起了头。这一次，天空并不是空的。','🐟'],zzz:['晚安，造梦者','你找到了小屋里最小的一盏灯。它一直为你亮着。','☾'],dust:['一粒微尘','微尘里也有一整个房间。谢谢你停下来。','·']};
  const [t,x]=titles[kind]||titles.dust;$('#egg-title').textContent=t;$('#egg-text').textContent=x;
  ov.classList.add('open');ov.setAttribute('aria-hidden','false');eggOpen=true;
  startEggScene(kind);toast('发现隐藏碎片 ✦',1800);
}
function closeEgg(){
  if(!eggOpen)return;eggOpen=false;const ov=$('#egg-overlay');ov?.classList.remove('open');ov?.setAttribute('aria-hidden','true');
  if(eggCleanup)eggCleanup();eggCleanup=null;
}
$('#egg-close')?.addEventListener('click',closeEgg);
function startEggScene(kind){
  const cv=$('#egg-canvas');if(!cv)return;const ctx=cv.getContext('2d');let w,h,parts=[],fishes=[],raf;
  function resize(){w=cv.width=innerWidth*devicePixelRatio;h=cv.height=innerHeight*devicePixelRatio;cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px'}
  resize();addEventListener('resize',resize);
  for(let i=0;i<120;i++)parts.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*2*devicePixelRatio+.4,s:Math.random()*.35+.08,o:Math.random()*.6+.15});
  if(kind==='fish')for(let i=0;i<9;i++)fishes.push({x:Math.random()*w,y:h*(.15+Math.random()*.65),v:(.4+Math.random()*.9)*devicePixelRatio,s:(12+Math.random()*24)*devicePixelRatio,p:Math.random()*6.28});
  function draw(){
    ctx.clearRect(0,0,w,h);ctx.fillStyle='rgba(7,8,14,.22)';ctx.fillRect(0,0,w,h);
    parts.forEach(p=>{p.y-=p.s*devicePixelRatio;if(p.y<0)p.y=h;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fillStyle=`rgba(220,190,135,${p.o})`;ctx.fill()});
    fishes.forEach(f=>{
      f.x+=f.v;f.p+=.02;if(f.x>w+80*devicePixelRatio){f.x=-80*devicePixelRatio;f.y=h*(.12+Math.random()*.7)}
      const y=f.y+Math.sin(f.p)*24*devicePixelRatio;
      ctx.save();ctx.translate(f.x,y);ctx.scale(f.v>0?1:-1,1);
      ctx.beginPath();ctx.ellipse(0,0,f.s,f.s*.48,0,0,7);ctx.fillStyle='rgba(12,14,18,.9)';ctx.fill();
      ctx.beginPath();ctx.moveTo(-f.s*.8,0);ctx.lineTo(-f.s*1.5,-f.s*.55);ctx.lineTo(-f.s*1.5,f.s*.55);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.arc(f.s*.45,-f.s*.08,f.s*.07,0,7);ctx.fillStyle='#c9974f';ctx.fill();ctx.restore();
    });
    raf=requestAnimationFrame(draw);
  }
  draw();eggCleanup=()=>{cancelAnimationFrame(raf);removeEventListener('resize',resize);ctx.clearRect(0,0,w,h)};
}

/* ---------- ambient dust + cursor glow ---------- */
if(!reduced){
  const glow=$('.cursor-glow');let gx=innerWidth/2,gy=innerHeight/2,tx=gx,ty=gy,glowRaf=0;
  function moveGlow(){
    if(document.hidden||!glow){glowRaf=0;return}
    gx+=(tx-gx)*.12;gy+=(ty-gy)*.12;
    glow.style.transform=`translate3d(${gx.toFixed(1)}px,${gy.toFixed(1)}px,0) translate(-50%,-50%)`;
    if(Math.abs(tx-gx)>.3||Math.abs(ty-gy)>.3)glowRaf=requestAnimationFrame(moveGlow);
    else glowRaf=0;
  }
  if(glow){
    addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;glow.style.opacity=1;if(!glowRaf&&!document.hidden)glowRaf=requestAnimationFrame(moveGlow)},{passive:true});
  }
  const cv=$('#dream-dust');
  let dustRaf=0,startDust=null;
  if(cv){
    const ctx=cv.getContext('2d',{alpha:true});let w=0,h=0,dots=[],mx=-1000,my=-1000;
    function resize(){const d=Math.min(devicePixelRatio||1,1.5);w=cv.width=Math.floor(innerWidth*d);h=cv.height=Math.floor(innerHeight*d);cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px';ctx.setTransform(d,0,0,d,0,0);w=innerWidth;h=innerHeight;const n=Math.min(88,Math.floor(w/16));dots=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,r:.35+Math.random()*1.25,vx:(Math.random()-.5)*.18,vy:-.035-Math.random()*.16,phase:Math.random()*6.28,o:.1+Math.random()*.35}))}
    resize();addEventListener('resize',resize,{passive:true});addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
    function dust(t){
      ctx.clearRect(0,0,w,h);const theme=document.documentElement.dataset.theme==='light'?'154,103,40':'201,151,79';
      for(let i=0;i<dots.length;i++){
        const p=dots[i];p.phase+=.012;p.x+=p.vx+Math.sin(p.phase)*.035;p.y+=p.vy;
        if(p.y<-8){p.y=h+8;p.x=Math.random()*w}if(p.x<-8)p.x=w+8;if(p.x>w+8)p.x=-8;
        const dx=p.x-mx,dy=p.y-my,dist=Math.hypot(dx,dy);
        if(dist<125&&dist>0){p.x+=dx/dist*.22;p.y+=dy/dist*.22}
        const alpha=p.o*(.65+.35*Math.sin(p.phase));
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=`rgba(${theme},${alpha})`;ctx.fill();
        for(let j=i+1;j<dots.length;j++){
          const q=dots[j],ddx=p.x-q.x,ddy=p.y-q.y,dd=Math.hypot(ddx,ddy);
          if(dd<92){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=`rgba(${theme},${(1-dd/92)*.075})`;ctx.lineWidth=.55;ctx.stroke()}
        }
        if(dist<145){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mx,my);ctx.strokeStyle=`rgba(${theme},${(1-dist/145)*.23})`;ctx.lineWidth=.7;ctx.stroke()}
      }
      if(!document.hidden)dustRaf=requestAnimationFrame(dust);else dustRaf=0;
    }
    startDust=()=>{if(!dustRaf&&!document.hidden)dustRaf=requestAnimationFrame(dust)};
    startDust();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(dustRaf);dustRaf=0;cancelAnimationFrame(glowRaf);glowRaf=0}else{startDust?.();if(glow&&!glowRaf&&(Math.abs(tx-gx)>.3||Math.abs(ty-gy)>.3))glowRaf=requestAnimationFrame(moveGlow)}});
  // A quiet custom cursor: only on fine-pointer devices; touch remains native.
  if(matchMedia('(pointer:fine)').matches){
    const core=document.createElement('i'),ring=document.createElement('i');core.className='cursor-core';ring.className='cursor-ring';document.body.classList.add('has-custom-cursor');document.body.append(core,ring);
    let cx=-100,cy=-100,rx=-100,ry=-100,cRaf=0;
    function cursor(){
      if(document.hidden){cRaf=0;return}
      rx+=(cx-rx)*.22;ry+=(cy-ry)*.22;
      core.style.transform=`translate3d(${cx}px,${cy}px,0) translate(-50%,-50%)`;
      ring.style.transform=`translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0) translate(-50%,-50%)`;
      if(Math.abs(cx-rx)>.25||Math.abs(cy-ry)>.25)cRaf=requestAnimationFrame(cursor);
      else{rx=cx;ry=cy;ring.style.transform=`translate3d(${cx}px,${cy}px,0) translate(-50%,-50%)`;cRaf=0}
    }
    addEventListener('pointermove',e=>{cx=e.clientX;cy=e.clientY;if(rx<-50){rx=cx;ry=cy}core.style.opacity=ring.style.opacity='1';if(!cRaf&&!document.hidden)cRaf=requestAnimationFrame(cursor)},{passive:true});
    document.addEventListener('pointerover',e=>{if(e.target.closest('a,button,input,[role=button]'))ring.classList.add('hover');else ring.classList.remove('hover')});
    document.addEventListener('pointerdown',()=>ring.classList.add('down'));document.addEventListener('pointerup',()=>ring.classList.remove('down'));
    addEventListener('blur',()=>{core.style.opacity=ring.style.opacity='0';cancelAnimationFrame(cRaf);cRaf=0});
  }
  // Fine-grained card perspective, restrained to avoid motion overload.
  document.addEventListener('pointermove',e=>{
    const card=e.target.closest('.post-card');if(!card||!matchMedia('(pointer:fine)').matches)return;
    const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    card.style.setProperty('--tilt-x',(-y*2.3).toFixed(2)+'deg');card.style.setProperty('--tilt-y',(x*2.3).toFixed(2)+'deg');card.style.setProperty('--spot-x',(e.clientX-r.left)+'px');card.style.setProperty('--spot-y',(e.clientY-r.top)+'px');card.classList.add('tilting');
  },{passive:true});
  document.addEventListener('pointerout',e=>{const card=e.target.closest?.('.post-card');if(card&&!card.contains(e.relatedTarget)){card.classList.remove('tilting');card.style.removeProperty('--tilt-x');card.style.removeProperty('--tilt-y')}},{passive:true});
}

/* ---------- star burst ---------- */
function burst(x,y){
  if(reduced)return;
  for(let i=0;i<18;i++){
    const s=document.createElement('i');s.textContent=i%3?'·':'✦';
    s.style.cssText=`position:fixed;left:${x}px;top:${y}px;z-index:2200;pointer-events:none;color:var(--accent);font-style:normal;font-size:${8+Math.random()*14}px`;
    document.body.appendChild(s);
    const a=Math.random()*Math.PI*2,d=60+Math.random()*150;
    s.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(${Math.random()*180}deg)`,opacity:0}],{duration:800+Math.random()*500,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=()=>s.remove();
  }
}
window.burst=burst;

/* ---------- secret key sequence ---------- */
let keys='';
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)||document.activeElement?.isContentEditable)return;
  if(e.target?.closest?.('#lost-signal-canvas'))return;
  keys=(keys+e.key.toLowerCase()).slice(-10);
  if(keys.endsWith('fish'))openEgg('fish');
  if(keys.endsWith('zzz'))openEgg('zzz');
  if(keys.endsWith('404'))toast('// SIGNAL LOST: 这不是 404，只是另一条走廊。');
});

/* ---------- service worker-ish bfcache and online status ---------- */
addEventListener('offline',()=>toast('已离线。已缓存的文章仍可阅读。',4000));
console.log('%cLens Zzz 的小屋','color:#c9974f;font-size:20px;font-weight:bold','\n梦的碎片，散落在尘世间。\n试试在页脚终端输入 help；或者连点 SYSTEM.LOG 三次。');
})();
