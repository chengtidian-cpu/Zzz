/* 《昼之下 / DAY BELOW》 Continuous MG Opening & Spatial Archive Studio */
(function(){
  'use strict';

  const CATALOG=[
    {id:'e1',code:'ORG-01',type:'emblem',arc:'k7',title:'天工矿业',src:'/Zzz/assets/worlds/zhouzhixia/logos/01_tiangong_mining.webp',desc:'工业星球 K-7 的资源与工务体系；《L-47》中苏宵原本的雇主，也是永夜区生活资源的垄断方。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'阅读《L-47》',links:['p1','p7','w4','e3']},
    {id:'e2',code:'ORG-02',type:'emblem',arc:'k7',title:'米塔深空网络 / MDSN',src:'/Zzz/assets/worlds/zhouzhixia/logos/02_mdsn.webp',desc:'跨深空通信链路；独行者 MV-07 以其锁定航线，亦是将深空波形传回中继节点的干线。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'阅读《L-47》',links:['p2','p8','w2','w3']},
    {id:'e3',code:'ORG-03',type:'emblem',arc:'k7',title:'星尘勘探',src:'/Zzz/assets/worlds/zhouzhixia/logos/03_stardust_exploration.webp',desc:'招募苏宵执行前哨 L-47 单人维护任务的深空承包机构。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'阅读《L-47》',links:['p3','p8','w3','e1']},
    {id:'e4',code:'ORG-04',type:'emblem',arc:'k7',title:'灵韵生物科技',src:'/Zzz/assets/worlds/zhouzhixia/logos/04_lingyun_biotech.webp',desc:'以身体重塑为商业诱饵的生物科技公司，宣传单混杂在 K-7 劳工的配给物资间。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'阅读《L-47》',links:['p4','e5','p9']},
    {id:'e5',code:'ORG-05',type:'emblem',arc:'evernight',title:'第 12 号植物研究所',src:'/Zzz/assets/worlds/zhouzhixia/logos/05_botanical_institute.webp',desc:'林穗曾经任职的研究机构；温室中被编号、封存却最终突破管制的植物异常由此展开。',jump:'/Zzz/posts/2026/06/blog-post_21/',jumpLabel:'阅读《永夜下的花》',links:['p5','p9','w5','e6']},
    {id:'e6',code:'ORG-06',type:'emblem',arc:'evernight',title:'资产优化搜寻队',src:'/Zzz/assets/worlds/zhouzhixia/logos/06_asset_optimization_unit.webp',desc:'在永夜区执行《资产优化临时法案》的清查编制，试图把一切未被登记的生长收回名录。',jump:'/Zzz/posts/2026/06/blog-post_21/',jumpLabel:'阅读《永夜下的花》',links:['p6','w1','p9','e5']},
    {id:'p1',code:'PST-01',type:'poster',arc:'k7',title:'天工矿业 · 工业档案',src:'/Zzz/assets/worlds/zhouzhixia/posters/01_tiangong_mining.webp',desc:'机构海报 · K-7 采掘与工分纪律的视觉规训；赭黄警示色与 45° 斜切压迫着地平线。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'关联篇章：L-47',links:['e1','p7','w4']},
    {id:'p2',code:'PST-02',type:'poster',arc:'k7',title:'米塔深空网络 · 链路档案',src:'/Zzz/assets/worlds/zhouzhixia/posters/02_mdsn.webp',desc:'机构海报 · 深空信号中继与远距加密坐标。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'关联篇章：L-47',links:['e2','w2','p8']},
    {id:'p3',code:'PST-03',type:'poster',arc:'k7',title:'星尘勘探 · 前哨招募',src:'/Zzz/assets/worlds/zhouzhixia/posters/03_stardust_exploration.webp',desc:'机构海报 · 面向高风险单人驻站任务的视觉招贴。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'关联篇章：L-47',links:['e3','p8','w3']},
    {id:'p4',code:'PST-04',type:'poster',arc:'k7',title:'灵韵生物科技 · 重塑广告',src:'/Zzz/assets/worlds/zhouzhixia/posters/04_lingyun_biotech.webp',desc:'机构海报 · 珊瑚粉诱饵下隐藏的银白骨骼改造承诺。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'关联篇章：L-47',links:['e4','p9','w5']},
    {id:'p5',code:'PST-05',type:'poster',arc:'evernight',title:'第 12 号植物研究所 · 标本档案',src:'/Zzz/assets/worlds/zhouzhixia/posters/05_botanical_institute.webp',desc:'机构海报 · 温室标本编号、幽蓝植物脉络与封存的观察记录。',jump:'/Zzz/posts/2026/06/blog-post_21/',jumpLabel:'关联篇章：永夜区',links:['e5','p9','w1']},
    {id:'p6',code:'PST-06',type:'poster',arc:'evernight',title:'资产优化搜寻队 · 清理通告',src:'/Zzz/assets/worlds/zhouzhixia/posters/06_asset_optimization_unit.webp',desc:'机构海报 · 永夜区清理行动，抹除与归档同时发生。',jump:'/Zzz/posts/2026/06/blog-post_21/',jumpLabel:'关联篇章：永夜区',links:['e6','w1','p9']},
    {id:'p7',code:'PST-07',type:'poster',arc:'k7',title:'K-7 岩浆湖倾倒区',src:'/Zzz/assets/worlds/zhouzhixia/posters/07_k7_magma_lake.webp',desc:'场景海报 · K-7 表面裂谷下的高温工业倾倒区，苏宵离开前的热浪底色。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'关联篇章：L-47',links:['w4','e1','p1']},
    {id:'p8',code:'PST-08',type:'poster',arc:'k7',title:'前哨 L-47 与大红斑',src:'/Zzz/assets/worlds/zhouzhixia/posters/08_l47_great_red_spot.webp',desc:'场景海报 · 悬于巨大气旋风暴之上的孤立前哨与通信窗口。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'关联篇章：L-47',links:['w3','e2','e3']},
    {id:'p9',code:'PST-09',type:'poster',arc:'evernight',title:'红星一号拟态花',src:'/Zzz/assets/worlds/zhouzhixia/posters/09_red_star_mimetic_flower.webp',desc:'场景海报 · 永夜区的异常植物——它不遵循资产编号，在高能信号抵达的夜里拟态振翅。',jump:'/Zzz/posts/2026/06/blog-post_21/',jumpLabel:'关联篇章：永夜区',links:['w5','w3','e5','e6']},
    {id:'w1',code:'WND-01',type:'wonder',arc:'evernight',title:'人造天球',src:'/Zzz/assets/worlds/zhouzhixia/wonders/01_artificial_sky_sphere.webp',desc:'永夜区悬于地平线之上的人工天空与集能结构。太阳不再落下，睡眠也成为配给纪律。',jump:'/Zzz/posts/2026/06/blog-post_21/',jumpLabel:'阅读《永夜下的花》',links:['w2','p9','e6']},
    {id:'w2',code:'WND-02',type:'wonder',arc:'bridge',title:'天枢 α-001 中继星门',src:'/Zzz/assets/worlds/zhouzhixia/wonders/02_tianshu_alpha_001_stargate.webp',desc:'断裂圆环在星域之间打开垂直信号缝——L-47 的脉冲正是穿过这座星门抵达永夜区。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'阅读《L-47》',links:['w3','w1','e2']},
    {id:'w3',code:'WND-03',type:'wonder',arc:'bridge',title:'大红斑与 L-47 脐带光束',src:'/Zzz/assets/worlds/zhouzhixia/wonders/03_l47_red_spot_umbilical.webp',desc:'一道极窄的垂直脐带光束，将 L-47 的波形与遥远的人工天球缝合在同一个观测帧里。',jump:'/Zzz/posts/2026/06/blog-post_21/',jumpLabel:'阅读《永夜下的花》',links:['w2','p8','p9']},
    {id:'w4',code:'WND-04',type:'wonder',arc:'k7',title:'K-7 地下岩浆海',src:'/Zzz/assets/worlds/zhouzhixia/wonders/04_k7_magma_chasm.webp',desc:'K-7 工业倾倒区下方的炽热地貌，灰烬与金属在深井底部缓慢沉降。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'阅读《L-47》',links:['p7','e1','p1']},
    {id:'w5',code:'WND-05',type:'wonder',arc:'evernight',title:'近真空幽蓝巨翼',src:'/Zzz/assets/worlds/zhouzhixia/wonders/05_near_vacuum_azure_wings.webp',desc:'红星一号在极高处展开的银白骨架与幽蓝翼面——同源的波形最终脱离地面，升向天球。',jump:'/Zzz/posts/2026/06/blog-post_21/',jumpLabel:'阅读《永夜下的花》',links:['p9','w3','e5']}
  ];

  const byId=new Map(CATALOG.map(x=>[x.id,x]));
  const MG_DURATION=5.4;

  // Hand-tuned asymmetric editorial constellation coordinates inside toroidal span
  const SPAN_X=1620,SPAN_Y=1160;
  const COORDS={
    e1:[180,140],p1:[420,90],p7:[190,410],w4:[460,360],
    e2:[760,120],p2:[1020,160],e3:[730,390],p3:[990,430],
    p8:[1320,130],w3:[1340,420],w2:[820,660],
    e4:[180,720],p4:[450,690],
    e5:[180,960],p5:[460,940],e6:[1350,700],p6:[1080,690],
    w1:[1060,950],p9:[760,940],w5:[1360,940]
  };

  function isReduced(){
    try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}
  }
  function wrapMod(v,span){return ((v%span)+span)%span}
  function $(sel,root=document){return root.querySelector(sel)}
  function $$(sel,root=document){return [...root.querySelectorAll(sel)]}

  /* =====================================================================
   * 1. CONTINUOUS GEOMETRIC MG OPENING ANIMATION (#world-mg-overlay)
   * ===================================================================== */
  let mgOverlay=null,mgRaf=0,mgPlaying=false,mgTime=0,mgLastTick=0;
  let mgLastFocus=null,mgExitTimer=0,mgParticles=[],mgW=0,mgH=0,mgPlayedCold=false;

  function ensureMgOverlay(){
    if(mgOverlay)return mgOverlay;
    mgOverlay=document.createElement('div');
    mgOverlay.id='world-mg-overlay';
    mgOverlay.className='world-mg-overlay';
    mgOverlay.setAttribute('role','dialog');
    mgOverlay.setAttribute('aria-modal','true');
    mgOverlay.setAttribute('aria-label','《昼之下》开场动画');
    mgOverlay.setAttribute('aria-hidden','true');
    if('inert' in mgOverlay)mgOverlay.inert=true;
    mgOverlay.innerHTML=`
      <canvas id="mg-canvas" aria-hidden="true"></canvas>
      <div class="mg-grid-lines" aria-hidden="true"></div>
      <div class="mg-slit-beam" id="mg-slit-beam" aria-hidden="true"></div>
      <div class="mg-corner-marks" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
      <button type="button" class="mg-skip-btn" id="mg-skip-btn">SKIP · ESC</button>
      <div class="mg-stage" aria-hidden="true">
        <svg class="mg-choreo-svg" viewBox="0 0 800 600">
          <defs>
            <clipPath id="mg-core-clip"><circle cx="400" cy="300" r="224"/></clipPath>
          </defs>
          <g clip-path="url(#mg-core-clip)" class="mg-shear-field">
            <line x1="120" y1="540" x2="640" y2="20" stroke="rgba(216,101,53,.26)" stroke-width="18"/>
            <line x1="160" y1="600" x2="700" y2="60" stroke="rgba(225,173,98,.18)" stroke-width="5"/>
            <line x1="80" y1="450" x2="560" y2="-30" stroke="rgba(127,210,226,.14)" stroke-width="3"/>
          </g>
          <circle class="mg-dial" cx="400" cy="300" r="252"/>
          <circle class="mg-ring r1" cx="400" cy="300" r="224"/>
          <circle class="mg-ring r2" cx="400" cy="300" r="190"/>
          <circle class="mg-ring r3" cx="400" cy="300" r="154"/>
          <circle class="mg-ring r4" cx="400" cy="300" r="112"/>
          <g class="mg-calipers">
            <path d="M132 140 L132 96 L176 96" fill="none" stroke="#e1ad62" stroke-width="2"/>
            <path d="M624 96 L668 96 L668 140" fill="none" stroke="#7fd2e2" stroke-width="2"/>
            <path d="M132 460 L132 504 L176 504" fill="none" stroke="#7fd2e2" stroke-width="2"/>
            <path d="M624 504 L668 504 L668 460" fill="none" stroke="#e1ad62" stroke-width="2"/>
          </g>
          <g class="mg-wings">
            <path d="M396 292 C310 180, 210 156, 178 238 C216 286, 304 316, 396 322 Z" fill="rgba(127,210,226,.11)" stroke="rgba(127,210,226,.62)" stroke-width="1.4"/>
            <path d="M404 292 C490 180, 590 156, 622 238 C584 286, 496 316, 404 322 Z" fill="rgba(127,210,226,.11)" stroke="rgba(127,210,226,.62)" stroke-width="1.4"/>
            <line x1="396" y1="296" x2="218" y2="214" stroke="rgba(236,231,217,.45)" stroke-width="1"/>
            <line x1="404" y1="296" x2="582" y2="214" stroke="rgba(236,231,217,.45)" stroke-width="1"/>
          </g>
          <g class="mg-mandala" transform="translate(400 300)">
            <path d="M0,-128 Q30,-64 0,0 Q-30,-64 0,-128 Z" fill="none" stroke="rgba(127,210,226,.48)" stroke-width="1.2"/>
            <path d="M0,128 Q30,64 0,0 Q-30,64 0,128 Z" fill="none" stroke="rgba(127,210,226,.48)" stroke-width="1.2"/>
            <path d="M-128,0 Q-64,-30 0,0 Q-64,30 -128,0 Z" fill="none" stroke="rgba(225,173,98,.46)" stroke-width="1.2"/>
            <path d="M128,0 Q64,-30 0,0 Q64,30 128,0 Z" fill="none" stroke="rgba(225,173,98,.46)" stroke-width="1.2"/>
            <g transform="rotate(45)">
              <path d="M0,-106 Q22,-52 0,0 Q-22,-52 0,-106 Z" fill="none" stroke="rgba(236,231,217,.36)" stroke-width="1"/>
              <path d="M0,106 Q22,52 0,0 Q-22,52 0,106 Z" fill="none" stroke="rgba(236,231,217,.36)" stroke-width="1"/>
              <path d="M-106,0 Q-52,-22 0,0 Q-52,22 -106,0 Z" fill="none" stroke="rgba(236,231,217,.36)" stroke-width="1"/>
              <path d="M106,0 Q52,-22 0,0 Q52,22 106,0 Z" fill="none" stroke="rgba(236,231,217,.36)" stroke-width="1"/>
            </g>
          </g>
          <line x1="400" y1="22" x2="400" y2="578" stroke="#7fd2e2" stroke-width="1.8" stroke-dasharray="6 5"/>
          <line x1="60" y1="300" x2="740" y2="300" stroke="rgba(225,173,98,.28)" stroke-width="1"/>
          <polygon class="mg-diamond-outer" points="400,222 478,300 400,378 322,300"/>
          <polygon class="mg-diamond-inner" points="400,256 444,300 400,344 356,300"/>
          <circle class="mg-orbit-beacon b1" cx="400" cy="76" r="4"/>
          <circle class="mg-orbit-beacon b2" cx="590" cy="300" r="4"/>
          <circle class="mg-orbit-beacon b3" cx="400" cy="454" r="3.5"/>
        </svg>
        <div class="mg-title-lockup">
          <span class="mg-tag">DAY BELOW</span>
          <h2 class="mg-title">《昼之下》</h2>
        </div>
      </div>
    `;
    document.body.appendChild(mgOverlay);

    mgParticles=Array.from({length:54},(_,i)=>({x:((i*73)%100)/100,y:((i*37)%100)/100,s:.7+(i%4)*.55,v:.22+(i%5)*.11}));

    $('#mg-skip-btn',mgOverlay).addEventListener('click',e=>{e.stopPropagation();window.LensSFX?.play?.('close');closeMG()});
    mgOverlay.addEventListener('click',()=>{window.LensSFX?.play?.('close');closeMG()});
    return mgOverlay;
  }

  function drawMgCanvas(tRatio){
    const cv=$('#mg-canvas',mgOverlay);
    if(!cv)return;
    const ctx=cv.getContext('2d');if(!ctx)return;
    const nw=Math.max(320,innerWidth||960),nh=Math.max(320,innerHeight||640);
    if(mgW!==nw||mgH!==nh){mgW=cv.width=nw;mgH=cv.height=nh}
    const w=mgW,h=mgH,cx=w/2,cy=h/2,minDim=Math.min(w,h);
    ctx.clearRect(0,0,w,h);

    const easeOut=1-Math.pow(1-tRatio,3);
    const phase=tRatio*Math.PI*2;

    // 1. Expanding radial blueprint spokes & drifting geometric particles
    ctx.fillStyle='rgba(225,173,98,.42)';
    for(const p of mgParticles){
      const py=((p.y-(tRatio*p.v*2.8))%1+1)%1;
      ctx.fillRect(p.x*w,py*h,p.s,p.s);
    }

    // 2. Corner drafting hairlines
    ctx.strokeStyle='rgba(127,210,226,.16)';ctx.lineWidth=1;
    const pad=Math.max(20,minDim*.05);
    for(const [rx,ry] of [[pad,pad*2],[w-pad,pad*2],[pad,h-pad*2],[w-pad,h-pad*2]]){
      ctx.beginPath();ctx.moveTo(rx-8,ry);ctx.lineTo(rx+8,ry);ctx.moveTo(rx,ry-8);ctx.lineTo(rx,ry+8);ctx.stroke();
    }

    // 3. Sweeping 45° ochre industrial shear stripes peaking mid-sequence
    const shearAlpha=(Math.sin(tRatio*Math.PI)*0.18).toFixed(3);
    ctx.strokeStyle=`rgba(216,101,53,${shearAlpha})`;ctx.lineWidth=1.6;
    ctx.beginPath();
    for(let i=-2;i<7;i++){
      const off=((tRatio*420+i*165)%(w+h))-h;
      ctx.moveTo(off,0);ctx.lineTo(off+h,h);
    }
    ctx.stroke();

    // 4. Dual harmonic oscilloscope waves tightening toward completion
    const waveEnv=Math.sin(Math.min(1,tRatio*1.15)*Math.PI);
    for(let wave=0;wave<2;wave++){
      ctx.strokeStyle=wave===0?'rgba(127,210,226,.28)':'rgba(225,173,98,.2)';
      ctx.lineWidth=wave===0?1.35:0.95;
      ctx.beginPath();
      const baseY=wave===0?h*0.83:h*0.17;
      const amp=(8+22*waveEnv)*(wave===0?1:.7);
      for(let x=0;x<=w;x+=16){
        const k=(x/w)*Math.PI*6;
        const y=baseY+Math.sin(k+phase*(wave===0?3.2:-2.4))*amp*Math.cos(k*.5-phase);
        if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }

    // 5. Concentric counter-rotating orbital arcs + 20 spiraling artifact nodes
    for(let ring=0;ring<3;ring++){
      const r=minDim*(0.24+ring*0.085)*(0.85+0.15*easeOut);
      const dir=ring%2===0?1:-1;
      ctx.strokeStyle=ring===1?'rgba(127,210,226,.28)':'rgba(225,173,98,.22)';
      ctx.lineWidth=1.2;
      ctx.beginPath();
      ctx.arc(cx,cy,r,phase*2.5*dir+ring,phase*2.5*dir+ring+Math.PI*1.35*easeOut);
      ctx.stroke();
    }

    const orbR=minDim*(0.42-0.09*easeOut);
    for(let i=0;i<20;i++){
      const a=(i/20)*Math.PI*2+phase*1.15;
      const px=cx+Math.cos(a)*orbR,py=cy+Math.sin(a)*orbR;
      ctx.fillStyle=i>=15?'rgba(127,210,226,.65)':'rgba(225,173,98,.52)';
      ctx.fillRect(px-2,py-2,4,4);
    }

    // 6. Ignition & finale shockwave ring
    if(tRatio<0.28||tRatio>0.82){
      const local=tRatio<0.28?tRatio/0.28:(tRatio-0.82)/0.18;
      ctx.strokeStyle=`rgba(236,231,217,${((1-local)*0.36).toFixed(3)})`;
      ctx.lineWidth=1.4;
      ctx.beginPath();
      ctx.arc(cx,cy,minDim*(0.06+local*0.48),0,Math.PI*2);
      ctx.stroke();
    }
  }

  function renderMgFrame(dt){
    if(!mgOverlay?.classList.contains('open'))return;
    if(mgPlaying){
      mgTime+=dt;
      if(mgTime>=MG_DURATION){
        mgTime=MG_DURATION;
        mgPlaying=false;
        closeMG();
        return;
      }
    }
    const p=Math.max(0,Math.min(1,mgTime/MG_DURATION));
    const slit=$('#mg-slit-beam',mgOverlay);
    if(slit){
      const s=p<0.18?p/0.18:p>0.86?Math.max(0.15,1-(p-0.86)/0.14):0.85+Math.sin(mgTime*3.2)*0.12;
      slit.style.setProperty('--slit-scale',s.toFixed(3));
    }
    drawMgCanvas(p);
  }

  function tickMG(now){
    if(!mgOverlay?.classList.contains('open')){mgRaf=0;return}
    const dt=mgLastTick?Math.min(.08,Math.max(0,(now-mgLastTick)/1000)):0;
    mgLastTick=now;
    renderMgFrame(dt);
    if(mgPlaying)mgRaf=requestAnimationFrame(tickMG);
  }

  function openMG(){
    ensureMgOverlay();
    window.LensSFX?.play?.('chime');
    try{sessionStorage.setItem('lenszzz:world_mg_seen','1')}catch(e){}
    if(!mgOverlay.classList.contains('open'))mgLastFocus=document.activeElement;
    clearTimeout(mgExitTimer);
    mgOverlay.classList.remove('open','is-exiting');
    void mgOverlay.offsetWidth;
    mgTime=0;mgLastTick=0;mgPlaying=true;
    mgOverlay.classList.add('open');
    mgOverlay.setAttribute('aria-hidden','false');
    if('inert' in mgOverlay)mgOverlay.inert=false;
    document.body.style.overflow='hidden';
    renderMgFrame(0);
    cancelAnimationFrame(mgRaf);
    mgRaf=requestAnimationFrame(tickMG);
    $('#mg-skip-btn',mgOverlay)?.focus?.({preventScroll:true});
  }

  function closeMG(immediate=false){
    if(!mgOverlay?.classList.contains('open'))return false;
    clearTimeout(mgExitTimer);
    mgPlaying=false;
    cancelAnimationFrame(mgRaf);mgRaf=0;
    const finalize=()=>{
      mgOverlay.classList.remove('open','is-exiting');
      mgOverlay.setAttribute('aria-hidden','true');
      if('inert' in mgOverlay)mgOverlay.inert=true;
      if(window.LensSyncBodyLock)window.LensSyncBodyLock();
      else if(!$('#world-specimen-modal.open'))document.body.style.overflow='';
      if(mgLastFocus&&document.contains(mgLastFocus)&&mgOverlay.contains(document.activeElement))mgLastFocus.focus?.({preventScroll:true});
      mgLastFocus=null;
    };
    if(immediate||isReduced()){
      finalize();
    }else{
      mgOverlay.classList.add('is-exiting');
      mgExitTimer=setTimeout(finalize,420);
    }
    return true;
  }

  /* =====================================================================
   * 2. SPECIMEN MICROSCOPE & RISOGRAPH SPLIT-PLATE INSPECTOR
   * ===================================================================== */
  let specModal=null,specLastFocus=null,specCurrentIndex=0,specZoom=1,specPanX=0,specPanY=0;

  function applySpecTransform(box){
    if(!box)return;
    box.style.transform=`translate3d(${specPanX.toFixed(1)}px,${specPanY.toFixed(1)}px,0) scale(${specZoom})`;
  }

  function ensureSpecimenModal(){
    if(specModal)return specModal;
    specModal=document.createElement('div');
    specModal.id='world-specimen-modal';
    specModal.className='world-specimen-modal';
    specModal.setAttribute('role','dialog');
    specModal.setAttribute('aria-modal','true');
    specModal.setAttribute('aria-labelledby','spec-title');
    specModal.setAttribute('aria-hidden','true');
    if('inert' in specModal)specModal.inert=true;
    specModal.innerHTML=`
      <div class="specimen-dialog">
        <div class="specimen-viewport" id="spec-viewport">
          <div class="specimen-stage-clip" id="spec-stage-clip">
            <div class="specimen-plate-box" id="spec-plate-box" data-plate="canon">
              <img id="spec-img-main" alt="" draggable="false">
              <img class="specimen-plate-ghost is-ochre" id="spec-img-ochre" alt="" aria-hidden="true" draggable="false">
              <img class="specimen-plate-ghost is-cyan" id="spec-img-cyan" alt="" aria-hidden="true" draggable="false">
            </div>
          </div>
          <div class="specimen-lens-bar" role="group" aria-label="印刷分色检视模式">
            <button type="button" class="active" data-plate-mode="canon">原版 PLATE</button>
            <button type="button" data-plate-mode="riso">套印偏移 RISO</button>
            <button type="button" data-plate-mode="etch">铜版蚀刻 ETCH</button>
            <button type="button" data-plate-mode="slit">信号狭缝 SLIT</button>
            <button type="button" id="spec-zoom-btn">放大 1.0×</button>
          </div>
        </div>
        <div class="specimen-dossier">
          <div class="specimen-head">
            <small id="spec-code">ARCHIVE SPECIMEN</small>
            <button type="button" class="specimen-close" id="spec-close" aria-label="关闭检视面板">✕</button>
          </div>
          <h2 id="spec-title"></h2>
          <p class="specimen-desc" id="spec-desc"></p>
          <div class="specimen-links-group">
            <span>同源信号关联节点 · SIGNAL NODES</span>
            <div class="specimen-chips" id="spec-related"></div>
          </div>
          <div class="specimen-links-group">
            <span>档案来源 · SOURCE TEXT</span>
            <div class="specimen-chips"><a class="specimen-chip" id="spec-jump" data-link href="/Zzz/posts/2026/01/l-47/">阅读原文 ↗</a></div>
          </div>
          <div class="specimen-foot">
            <button type="button" class="world-studio-btn" id="spec-prev">← 上一件</button>
            <span id="spec-counter" style="font:10px/1 var(--font-mono);color:var(--ink-dim)">01 / 20</span>
            <button type="button" class="world-studio-btn" id="spec-next">下一件 →</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(specModal);
    specModal.addEventListener('click',e=>{if(e.target===specModal)closeSpecimen(false)});
    $('#spec-close',specModal).addEventListener('click',()=>closeSpecimen(false));
    $('#spec-prev',specModal).addEventListener('click',()=>{window.LensSFX?.play?.('shutter');showSpecimenIndex(specCurrentIndex-1)});
    $('#spec-next',specModal).addEventListener('click',()=>{window.LensSFX?.play?.('shutter');showSpecimenIndex(specCurrentIndex+1)});
    $$('[data-plate-mode]',specModal).forEach(btn=>btn.addEventListener('click',()=>{
      window.LensSFX?.play?.('tick');
      $$('[data-plate-mode]',specModal).forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      $('#spec-plate-box',specModal).dataset.plate=btn.dataset.plateMode;
    }));
    const stageClip=$('#spec-stage-clip',specModal);
    $('#spec-zoom-btn',specModal).addEventListener('click',()=>{
      window.LensSFX?.play?.('zoom');
      specZoom=specZoom>=2.2?1:Number((specZoom+0.6).toFixed(1));
      if(specZoom<=1){specPanX=0;specPanY=0;}
      stageClip?.classList.toggle('is-zoomed',specZoom>1);
      applySpecTransform($('#spec-plate-box',specModal));
      $('#spec-zoom-btn',specModal).textContent=`放大 ${specZoom.toFixed(1)}×`;
    });
    let panDown=false,panStartX=0,panStartY=0,panBaseX=0,panBaseY=0;
    stageClip?.addEventListener('pointerdown',e=>{
      if(specZoom<=1||e.button!==0)return;
      panDown=true;panStartX=e.clientX;panStartY=e.clientY;panBaseX=specPanX;panBaseY=specPanY;
      stageClip.classList.add('is-panning');
      stageClip.setPointerCapture?.(e.pointerId);
    });
    stageClip?.addEventListener('pointermove',e=>{
      const box=$('#spec-plate-box',specModal);
      if(panDown&&specZoom>1){
        const maxPan=160*(specZoom-1);
        specPanX=Math.max(-maxPan,Math.min(maxPan,panBaseX+(e.clientX-panStartX)));
        specPanY=Math.max(-maxPan,Math.min(maxPan,panBaseY+(e.clientY-panStartY)));
        applySpecTransform(box);
        return;
      }
      if(!box||box.dataset.plate!=='riso'||(e.pointerType&&e.pointerType!=='mouse'))return;
      const r=e.currentTarget.getBoundingClientRect();
      if(!r.width||!r.height)return;
      const rx=((e.clientX-r.left)/r.width-.5)*14;
      const ry=((e.clientY-r.top)/r.height-.5)*10;
      box.style.setProperty('--riso-x',rx.toFixed(1)+'px');
      box.style.setProperty('--riso-y',ry.toFixed(1)+'px');
    });
    window.LensSensors?.subscribe?.(tilt=>{
      if(!specModal?.classList?.contains('open')||panDown||!tilt?.live)return;
      const box=$('#spec-plate-box',specModal);
      if(box&&box.dataset.plate==='riso'){
        box.style.setProperty('--riso-x',(tilt.x*11).toFixed(1)+'px');
        box.style.setProperty('--riso-y',(tilt.y*8).toFixed(1)+'px');
      }
    });
    const endPan=()=>{panDown=false;stageClip?.classList.remove('is-panning');};
    stageClip?.addEventListener('pointerup',endPan);
    stageClip?.addEventListener('pointercancel',endPan);
    return specModal;
  }

  function showSpecimenIndex(idx){
    const item=CATALOG[(idx+CATALOG.length)%CATALOG.length];
    specCurrentIndex=CATALOG.indexOf(item);
    specZoom=1;specPanX=0;specPanY=0;
    const stageClip=$('#spec-stage-clip',specModal);
    stageClip?.classList.remove('is-zoomed','is-panning');
    const box=$('#spec-plate-box',specModal);
    if(box){
      applySpecTransform(box);
      box.dataset.plate='canon';
      box.dataset.itemType=item.type;
      box.style.removeProperty('--riso-x');
      box.style.removeProperty('--riso-y');
    }
    $$('[data-plate-mode]',specModal).forEach((b,i)=>b.classList.toggle('active',i===0));
    $('#spec-zoom-btn',specModal).textContent='放大 1.0×';
    $('#spec-img-main',specModal).src=item.src;
    $('#spec-img-main',specModal).alt=item.title;
    $('#spec-img-ochre',specModal).src=item.src;
    $('#spec-img-cyan',specModal).src=item.src;
    $('#spec-code',specModal).textContent=`${item.code} // ${item.type.toUpperCase()} · ${item.arc.toUpperCase()}`;
    $('#spec-title',specModal).textContent=item.title;
    $('#spec-desc',specModal).textContent=item.desc;
    const jump=$('#spec-jump',specModal);
    jump.setAttribute('href',item.jump);
    jump.textContent=`${item.jumpLabel} ↗`;
    $('#spec-counter',specModal).textContent=`${String(specCurrentIndex+1).padStart(2,'0')} / ${CATALOG.length}`;
    const relHost=$('#spec-related',specModal);
    relHost.innerHTML=item.links.map(id=>{
      const t=byId.get(id);
      return t?`<button type="button" class="specimen-chip" data-jump-spec="${t.id}">${t.code} · ${t.title}</button>`:'';
    }).join('');
    $$('[data-jump-spec]',relHost).forEach(btn=>btn.addEventListener('click',()=>{
      window.LensSFX?.play?.('page');
      const ni=CATALOG.findIndex(x=>x.id===btn.dataset.jumpSpec);
      if(ni>=0)showSpecimenIndex(ni);
    }));
  }

  function openSpecimenByIdOrSrc(idOrSrc){
    ensureSpecimenModal();
    window.LensSFX?.play?.('shutter');
    let idx=CATALOG.findIndex(x=>x.id===idOrSrc||x.src===idOrSrc);
    if(idx<0)idx=0;
    if(!specModal.classList.contains('open'))specLastFocus=document.activeElement;
    specModal.classList.add('open');
    specModal.setAttribute('aria-hidden','false');
    if('inert' in specModal)specModal.inert=false;
    document.body.style.overflow='hidden';
    showSpecimenIndex(idx);
    $('#spec-close',specModal)?.focus?.({preventScroll:true});
  }

  function closeSpecimen(silent=false){
    if(!specModal?.classList.contains('open'))return false;
    if(!silent)window.LensSFX?.play?.('close');
    specModal.classList.remove('open');
    specModal.setAttribute('aria-hidden','true');
    if('inert' in specModal)specModal.inert=true;
    if(window.LensSyncBodyLock)window.LensSyncBodyLock();
    else if(!mgOverlay?.classList.contains('open')&&!$('#world-infinite-stage.is-fullscreen'))document.body.style.overflow='';
    if(specLastFocus&&document.contains(specLastFocus)&&specModal.contains(document.activeElement))specLastFocus.focus?.({preventScroll:true});
    specLastFocus=null;
    return true;
  }

  /* =====================================================================
   * 3. INFINITE TOROIDAL SPATIAL ARCHIVE + 3D ORBITAL BROKEN RING
   * ===================================================================== */
  let galleryRaf=0,galleryCleanupFns=[];
  function stopGalleryLoop(){
    cancelAnimationFrame(galleryRaf);galleryRaf=0;
    while(galleryCleanupFns.length){
      try{galleryCleanupFns.pop()()}catch(e){}
    }
  }
  function closeFullscreen(silent=false){
    const fs=$('#world-infinite-stage.is-fullscreen');
    if(!fs)return false;
    if(!silent)window.LensSFX?.play?.('close');
    fs.classList.remove('is-fullscreen');
    $('#world-fs-btn')?.classList.remove('active');
    window.LensSyncBodyLock?.();
    return true;
  }
  function unmount(){
    closeMG(true);
    closeSpecimen(true);
    closeFullscreen(true);
    stopGalleryLoop();
  }

  function mountSpatialGallery(root){
    stopGalleryLoop();
    const section=$('.world-gallery-all',root);
    if(!section||$('#world-studio-bar',section))return;
    const grid=$('.world-art-grid',section);
    if(!grid)return;

    const startMode=isReduced()?'grid':'infinite';
    section.dataset.viewMode=startMode;

    const studioBar=document.createElement('div');
    studioBar.id='world-studio-bar';
    studioBar.className='world-studio-bar';
    studioBar.innerHTML=`
      <div class="world-mode-tabs" role="group" aria-label="展厅排布方式">
        <button type="button" class="world-studio-btn ${startMode==='infinite'?'active':''}" data-view="infinite">🌌 无限漫游画布</button>
        <button type="button" class="world-studio-btn ${startMode==='orbital'?'active':''}" data-view="orbital">🪐 断裂星环透视</button>
        <button type="button" class="world-studio-btn ${startMode==='grid'?'active':''}" data-view="grid">📋 编年目录</button>
      </div>
      <div class="world-arc-chips" role="group" aria-label="故事线高亮">
        <button type="button" class="world-studio-btn active" data-arc="all">全线坐标</button>
        <button type="button" class="world-studio-btn" data-arc="k7">K-7 → L-47</button>
        <button type="button" class="world-studio-btn" data-arc="evernight">永夜区</button>
      </div>
      <div class="world-stage-tools">
        <button type="button" class="world-studio-btn active" id="world-drift-btn">✦ 缓流</button>
        <button type="button" class="world-studio-btn" id="world-fs-btn">⛶ 全屏漫游</button>
      </div>
    `;
    section.insertBefore(studioBar,grid);

    // Infinite Stage DOM
    const infStage=document.createElement('div');
    infStage.id='world-infinite-stage';
    infStage.className='world-infinite-stage';
    infStage.setAttribute('tabindex','0');
    infStage.setAttribute('aria-label','可无限拖拽漫游的《昼之下》二维空间画布');
    infStage.innerHTML=`
      <div class="inf-grid-bg" id="inf-grid-bg"></div>
      <svg class="inf-links-svg" id="inf-links-svg" aria-hidden="true"></svg>
      <div class="inf-plane" id="inf-plane"></div>
      <div class="inf-hud-top">
        <div class="inf-hud-badge" id="inf-coords">COORD // X <b id="inf-cx">0000</b> · Y <b id="inf-cy">0000</b> · ZOOM <b id="inf-cz">100%</b></div>
        <div class="inf-hud-badge">拖拽无限漫游 · 点击标本检视分色</div>
        <button type="button" class="world-studio-btn inf-exit-fs" id="inf-exit-fs">✕ 退出全屏</button>
      </div>
      <div class="inf-hud-bottom">
        <div class="inf-zoom-dock">
          <button type="button" id="inf-zoom-out" aria-label="缩小画布">−</button>
          <button type="button" id="inf-zoom-reset">100%</button>
          <button type="button" id="inf-zoom-in" aria-label="放大画布">＋</button>
          <button type="button" id="inf-center-btn">⌖ 归位</button>
        </div>
        <div class="inf-minimap" id="inf-minimap" title="点击雷达快速跃迁坐标">
          <div class="inf-minimap-view" id="inf-minimap-view"></div>
        </div>
      </div>
    `;
    section.insertBefore(infStage,grid);

    // Orbital 3D Ring DOM
    const orbStage=document.createElement('div');
    orbStage.id='world-orbital-stage';
    orbStage.className='world-orbital-stage';
    orbStage.setAttribute('tabindex','0');
    orbStage.setAttribute('aria-label','3D 断裂星环透视展厅：左右方向键或拖拽旋转，回车检视当前标本');
    orbStage.innerHTML=`
      <div class="orbital-ring-track" id="orbital-ring-track"></div>
      <div class="orbital-hud">
        <div class="orbital-hud-title"><strong id="orb-title">${CATALOG[0].title}</strong><small id="orb-code">${CATALOG[0].code} · DRAG OR CLICK TO INSPECT</small></div>
        <div class="world-stage-tools">
          <button type="button" class="world-studio-btn" id="orb-prev">◀ 上一枚</button>
          <button type="button" class="world-studio-btn" id="orb-open">检视标本 ↗</button>
          <button type="button" class="world-studio-btn" id="orb-next">下一枚 ▶</button>
        </div>
      </div>
    `;
    section.insertBefore(orbStage,grid);

    // Populate Infinite Tiles + Minimap dots + Link paths
    const plane=$('#inf-plane',infStage);
    const svg=$('#inf-links-svg',infStage);
    const minimap=$('#inf-minimap',infStage);
    const miniView=$('#inf-minimap-view',infStage);
    const gridBg=$('#inf-grid-bg',infStage);
    const coordX=$('#inf-cx',infStage),coordY=$('#inf-cy',infStage),coordZ=$('#inf-cz',infStage);

    const tileState=CATALOG.map(item=>{
      const [bx,by]=COORDS[item.id]||[400,400];
      const el=document.createElement('article');
      el.className='inf-tile';
      el.dataset.id=item.id;
      el.dataset.type=item.type;
      el.dataset.arc=item.arc;
      el.setAttribute('tabindex','0');
      el.innerHTML=`<img src="${item.src}" alt="${item.title}" decoding="async"><div class="inf-tile-meta"><strong>${item.title}</strong><small>${item.code}</small></div>`;
      plane.appendChild(el);

      const dot=document.createElement('i');
      dot.className=`inf-minimap-dot ${item.type==='wonder'?'is-wonder':''}`;
      dot.style.left=(bx/SPAN_X*100).toFixed(1)+'%';
      dot.style.top=(by/SPAN_Y*100).toFixed(1)+'%';
      minimap.appendChild(dot);

      const defW=item.type==='emblem'?98:118;
      const defH=item.type==='emblem'?124:174;
      return {item,bx,by,el,hw:defW,hh:defH,sx:0,sy:0};
    });

    // Unique undirected edges for SVG lines
    const edges=[];
    const edgeSeen=new Set();
    CATALOG.forEach(item=>{
      item.links.forEach(targetId=>{
        const key=[item.id,targetId].sort().join(':');
        if(edgeSeen.has(key)||!byId.has(targetId))return;
        edgeSeen.add(key);
        const pathEl=document.createElementNS('http://www.w3.org/2000/svg','path');
        pathEl.setAttribute('class','inf-link-line');
        svg.appendChild(pathEl);
        edges.push({a:item.id,b:targetId,el:pathEl});
      });
    });

    // State
    let camX=120,camY=60,vx=0,vy=0,zoom=1,targetZoom=1;
    let driftEnabled=!isReduced()&&document.documentElement?.dataset?.perf!=='low'&&document.documentElement?.dataset?.perf!=='reduced';
    let activeType=$('.world-filter button.active',root)?.dataset?.worldFilter||'all',activeArc='all',hoveredId=null;
    $('#world-drift-btn',studioBar)?.classList.toggle('active',driftEnabled);
    let dragging=false,lastPX=0,lastPY=0,movedDist=0,downTile=null,stageW=960,stageH=620;

    function measureStage(){
      const r=infStage.getBoundingClientRect();
      if(r.width>80)stageW=r.width;
      if(r.height>80)stageH=r.height;
      const mobileTile=stageW<=860||(typeof innerWidth==='number'&&innerWidth<=860);
      for(const t of tileState){
        const ow=t.el.offsetWidth,oh=t.el.offsetHeight;
        if(ow>0&&oh>0){
          t.hw=ow/2;t.hh=oh/2;
        }else{
          t.hw=t.item.type==='emblem'?(mobileTile?76:98):(mobileTile?88:118);
          t.hh=t.item.type==='emblem'?(mobileTile?98:124):(mobileTile?132:174);
        }
      }
    }
    measureStage();
    if(stageW<640){zoom=targetZoom=0.72}
    if(typeof ResizeObserver==='function'){
      try{const infRo=new ResizeObserver(measureStage);infRo.observe(infStage);galleryCleanupFns.push(()=>infRo.disconnect())}catch(e){}
    }

    const orbTrack=$('#orbital-ring-track',orbStage);
    let orbAngle=0,orbIdx=0,orbDragging=false,orbLastX=0,orbMoved=0,orbDownCard=null;
    const orbStep=360/CATALOG.length;
    const getOrbRadius=()=>((orbStage.clientWidth||innerWidth)<620?560:680);
    let orbRadius=getOrbRadius();
    const orbCards=CATALOG.map((item,i)=>{
      const card=document.createElement('div');
      card.className='orbital-card'+(i===0?' is-front':'');
      card.dataset.id=item.id;
      card.dataset.type=item.type;
      card.dataset.arc=item.arc;
      card.innerHTML=`<img src="${item.src}" alt="${item.title}" decoding="async"><span>${item.code} · ${item.title}</span>`;
      card.style.transform=`rotateY(${(i*orbStep).toFixed(2)}deg) translateZ(${orbRadius}px)`;
      card.addEventListener('click',()=>{
        if(orbMoved>7)return;
        if(i===orbIdx)openSpecimenByIdOrSrc(item.id);
        else rotateOrbitalTo(i);
      });
      orbTrack.appendChild(card);
      return card;
    });
    function layoutOrbitalRing(){
      orbRadius=getOrbRadius();
      orbCards.forEach((card,i)=>{
        card.style.transform=`rotateY(${(i*orbStep).toFixed(2)}deg) translateZ(${orbRadius}px)`;
      });
      orbTrack.style.transform=`translateZ(-${orbRadius}px) rotateY(${orbAngle.toFixed(2)}deg)`;
    }
    function rotateOrbitalTo(i,silent=false){
      const prevIdx=orbIdx;
      orbIdx=((i%CATALOG.length)+CATALOG.length)%CATALOG.length;
      if(!silent&&orbIdx!==prevIdx)window.LensSFX?.play?.('tick');
      let delta=orbIdx-prevIdx;
      if(delta>CATALOG.length/2)delta-=CATALOG.length;
      if(delta<-CATALOG.length/2)delta+=CATALOG.length;
      orbAngle-=delta*orbStep;
      orbTrack.style.transform=`translateZ(-${orbRadius}px) rotateY(${orbAngle.toFixed(2)}deg)`;
      orbCards.forEach((c,ci)=>c.classList.toggle('is-front',ci===orbIdx));
      $('#orb-title',orbStage).textContent=CATALOG[orbIdx].title;
      $('#orb-code',orbStage).textContent=`${CATALOG[orbIdx].code} · ${CATALOG[orbIdx].arc.toUpperCase()} · CLICK CENTER CARD TO INSPECT`;
    }
    rotateOrbitalTo(0,true);

    function applyFilterMasks(){
      tileState.forEach(t=>{
        const typeOk=activeType==='all'||t.item.type===activeType;
        const arcOk=activeArc==='all'||t.item.arc===activeArc||t.item.arc==='bridge';
        const match=typeOk&&arcOk;
        t.el.classList.toggle('is-dimmed',!match);
        const linked=hoveredId&&(hoveredId===t.item.id||byId.get(hoveredId)?.links.includes(t.item.id));
        t.el.classList.toggle('is-linked',!!linked);
      });
      edges.forEach(ed=>{
        const hot=hoveredId&&(ed.a===hoveredId||ed.b===hoveredId);
        ed.el.classList.toggle('is-hot',!!hot);
      });
      orbCards.forEach((card,i)=>{
        const item=CATALOG[i];
        const typeOk=activeType==='all'||item.type===activeType;
        const arcOk=activeArc==='all'||item.arc===activeArc||item.arc==='bridge';
        card.classList.toggle('is-dimmed',!(typeOk&&arcOk));
      });
      $$('.world-art-card',grid).forEach(card=>{
        const src=card.querySelector('img')?.getAttribute('src');
        const item=CATALOG.find(x=>x.src===src);
        const arcOk=!item||activeArc==='all'||item.arc===activeArc||item.arc==='bridge';
        card.classList.toggle('is-arc-dimmed',!arcOk);
      });
    }

    tileState.forEach(t=>{
      t.el.addEventListener('pointerenter',e=>{if(e.pointerType&&e.pointerType!=='mouse')return;hoveredId=t.item.id;applyFilterMasks()});
      t.el.addEventListener('pointerleave',()=>{hoveredId=null;applyFilterMasks()});
      t.el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openSpecimenByIdOrSrc(t.item.id)}});
    });

    infStage.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'&&e.button!==0)return;
      if(e.target.closest('.inf-hud-top,.inf-hud-bottom'))return;
      downTile=e.target.closest?.('.inf-tile')||null;
      dragging=true;movedDist=0;lastPX=e.clientX;lastPY=e.clientY;
      vx=0;vy=0;
      infStage.classList.add('is-dragging');
      infStage.setPointerCapture?.(e.pointerId);
    });
    infStage.addEventListener('pointermove',e=>{
      if(!dragging)return;
      const dx=e.clientX-lastPX,dy=e.clientY-lastPY;
      lastPX=e.clientX;lastPY=e.clientY;
      movedDist+=Math.abs(dx)+Math.abs(dy);
      camX-=dx/zoom;camY-=dy/zoom;
      vx=(-dx/zoom)*0.85;vy=(-dy/zoom)*0.85;
    });
    const endDrag=e=>{
      if(!dragging)return;
      dragging=false;
      infStage.classList.remove('is-dragging');
      if(e.pointerId!==undefined&&infStage.hasPointerCapture?.(e.pointerId)){
        try{infStage.releasePointerCapture(e.pointerId)}catch(err){}
      }
      const targetTile=downTile||e.target.closest?.('.inf-tile');
      downTile=null;
      if(movedDist<8&&targetTile){
        openSpecimenByIdOrSrc(targetTile.dataset.id);
      }
    };
    infStage.addEventListener('pointerup',endDrag);
    infStage.addEventListener('pointercancel',()=>{dragging=false;downTile=null;infStage.classList.remove('is-dragging')});

    infStage.addEventListener('wheel',e=>{
      const fs=infStage.classList.contains('is-fullscreen');
      if(e.ctrlKey||e.metaKey||fs){
        e.preventDefault();
        if(e.ctrlKey||e.metaKey){
          targetZoom=Math.max(.55,Math.min(1.6,targetZoom-e.deltaY*0.0018));
        }else{
          camX+=e.deltaX/zoom;camY+=e.deltaY/zoom;
        }
      }else if(Math.abs(e.deltaX)>Math.abs(e.deltaY)*1.2){
        e.preventDefault();
        camX+=e.deltaX/zoom;
      }
    },{passive:false});

    infStage.addEventListener('keydown',e=>{
      if(e.key==='ArrowRight'){e.preventDefault();vx=14}
      else if(e.key==='ArrowLeft'){e.preventDefault();vx=-14}
      else if(e.key==='ArrowDown'){e.preventDefault();vy=14}
      else if(e.key==='ArrowUp'){e.preventDefault();vy=-14}
      else if(e.key==='+'||e.key==='='){targetZoom=Math.min(1.6,targetZoom+0.15)}
      else if(e.key==='-'){targetZoom=Math.max(0.55,targetZoom-0.15)}
    });

    minimap.addEventListener('click',e=>{
      window.LensSFX?.play?.('page');
      const r=minimap.getBoundingClientRect();
      if(!r.width||!r.height)return;
      camX=((e.clientX-r.left)/r.width)*SPAN_X;
      camY=((e.clientY-r.top)/r.height)*SPAN_Y;
      vx=0;vy=0;
    });

    $('#inf-zoom-out',infStage).addEventListener('click',()=>{window.LensSFX?.play?.('zoom');targetZoom=Math.max(.55,targetZoom-.18)});
    $('#inf-zoom-in',infStage).addEventListener('click',()=>{window.LensSFX?.play?.('zoom');targetZoom=Math.min(1.6,targetZoom+.18)});
    $('#inf-zoom-reset',infStage).addEventListener('click',()=>{window.LensSFX?.play?.('zoom');targetZoom=1});
    $('#inf-center-btn',infStage).addEventListener('click',()=>{window.LensSFX?.play?.('lock');camX=120;camY=60;vx=0;vy=0;targetZoom=stageW<640?0.72:1});

    const syncOrbitalToFilters=()=>{
      const matchIdx=CATALOG.findIndex(item=>{
        const typeOk=activeType==='all'||item.type===activeType;
        const arcOk=activeArc==='all'||item.arc===activeArc||item.arc==='bridge';
        return typeOk&&arcOk;
      });
      if(matchIdx>=0)rotateOrbitalTo(matchIdx,true);
    };

    // Sync with existing page filter buttons (.world-filter)
    $$('.world-filter button',root).forEach(btn=>btn.addEventListener('click',()=>{
      activeType=btn.dataset.worldFilter||'all';
      applyFilterMasks();
      const first=tileState.find(t=>(activeType==='all'||t.item.type===activeType)&&(activeArc==='all'||t.item.arc===activeArc||t.item.arc==='bridge'));
      if(first){camX=first.bx;camY=first.by;vx=0;vy=0}
      syncOrbitalToFilters();
    }));
    $$('[data-arc]',studioBar).forEach(btn=>btn.addEventListener('click',()=>{
      window.LensSFX?.play?.('tick');
      $$('[data-arc]',studioBar).forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      activeArc=btn.dataset.arc;
      applyFilterMasks();
      const first=tileState.find(t=>(activeType==='all'||t.item.type===activeType)&&(activeArc==='all'||t.item.arc===activeArc||t.item.arc==='bridge'));
      if(first){camX=first.bx;camY=first.by;vx=0;vy=0}
      syncOrbitalToFilters();
    }));

    $('#world-drift-btn',studioBar).addEventListener('click',e=>{
      window.LensSFX?.play?.('tick');
      driftEnabled=!driftEnabled;
      e.currentTarget.classList.toggle('active',driftEnabled);
    });
    const setFullscreen=(on)=>{
      window.LensSFX?.play?.(on?'page':'close');
      infStage.classList.toggle('is-fullscreen',on);
      $('#world-fs-btn',studioBar)?.classList.toggle('active',on);
      window.LensSyncBodyLock?.();
      measureStage();
    };
    $('#world-fs-btn',studioBar).addEventListener('click',()=>{
      setFullscreen(!infStage.classList.contains('is-fullscreen'));
    });
    $('#inf-exit-fs',infStage)?.addEventListener('click',e=>{
      e.stopPropagation();
      setFullscreen(false);
    });

    $('#orb-prev',orbStage).addEventListener('click',()=>rotateOrbitalTo(orbIdx-1));
    $('#orb-next',orbStage).addEventListener('click',()=>rotateOrbitalTo(orbIdx+1));
    $('#orb-open',orbStage).addEventListener('click',()=>openSpecimenByIdOrSrc(CATALOG[orbIdx].id));
    orbStage.addEventListener('keydown',e=>{
      if(e.target.closest('button'))return;
      if(e.key==='ArrowLeft'){e.preventDefault();rotateOrbitalTo(orbIdx-1)}
      else if(e.key==='ArrowRight'){e.preventDefault();rotateOrbitalTo(orbIdx+1)}
      else if(e.key==='Enter'||e.key===' '){e.preventDefault();openSpecimenByIdOrSrc(CATALOG[orbIdx].id)}
    });
    orbStage.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'&&e.button!==0)return;
      if(e.target.closest('.orbital-hud'))return;
      orbDownCard=e.target.closest?.('.orbital-card')||null;
      orbDragging=true;orbMoved=0;orbLastX=e.clientX;
    });
    orbStage.addEventListener('pointermove',e=>{
      if(!orbDragging)return;
      const dx=e.clientX-orbLastX;orbLastX=e.clientX;orbMoved+=Math.abs(dx);
      if(Math.abs(dx)>18){
        rotateOrbitalTo(orbIdx+(dx<0?1:-1));
        orbLastX=e.clientX;
      }
    });
    const endOrbDrag=()=>{orbDragging=false;orbDownCard=null};
    addEventListener('pointerup',endOrbDrag,{passive:true});
    addEventListener('pointercancel',endOrbDrag,{passive:true});
    galleryCleanupFns.push(()=>{
      removeEventListener('pointerup',endOrbDrag);
      removeEventListener('pointercancel',endOrbDrag);
    });
    if(typeof ResizeObserver==='function'){
      try{const orbRo=new ResizeObserver(layoutOrbitalRing);orbRo.observe(orbStage);galleryCleanupFns.push(()=>orbRo.disconnect())}catch(e){}
    }

    if(activeType!=='all')applyFilterMasks();

    // Mode switching
    $$('[data-view]',studioBar).forEach(btn=>btn.addEventListener('click',()=>{
      window.LensSFX?.play?.('tick');
      const mode=btn.dataset.view;
      section.dataset.viewMode=mode;
      $$('[data-view]',studioBar).forEach(b=>b.classList.toggle('active',b===btn));
      orbStage.classList.toggle('active',mode==='orbital');
      if(mode==='infinite')measureStage();
      else if(mode==='orbital')layoutOrbitalRing();
      else if(mode==='grid')window.LensRevealVisible?.();
    }));

    // Render loop for infinite stage
    const tileCenterMap=new Map();
    let lastHudText='';
    function tickGallery(){
      if(!document.contains(infStage)){stopGalleryLoop();return}
      if(section.dataset.viewMode==='infinite'&&!document.hidden&&!mgOverlay?.classList.contains('open')&&!specModal?.classList.contains('open')){
        if(!dragging){
          camX+=vx;camY+=vy;
          vx*=0.92;vy*=0.92;
          if(Math.abs(vx)<0.02)vx=0;
          if(Math.abs(vy)<0.02)vy=0;
          const tilt=window.LensSensors?.getTilt?.();
          if(tilt?.live&&!hoveredId){camX+=tilt.x*1.1;camY+=tilt.y*0.85}
          if(driftEnabled&&!hoveredId){camX+=0.26;camY+=0.11}
        }
        zoom+=(targetZoom-zoom)*0.16;
        const cx=wrapMod(camX,SPAN_X),cy=wrapMod(camY,SPAN_Y);
        const halfW=stageW/2,halfH=stageH/2;
        if(gridBg){
          gridBg.style.transform=`translate3d(${(-wrapMod(cx*zoom,36)).toFixed(1)}px,${(-wrapMod(cy*zoom,36)).toFixed(1)}px,0)`;
        }
        for(const t of tileState){
          let dx=t.bx-cx;
          if(dx>SPAN_X/2)dx-=SPAN_X;else if(dx<-SPAN_X/2)dx+=SPAN_X;
          let dy=t.by-cy;
          if(dy>SPAN_Y/2)dy-=SPAN_Y;else if(dy<-SPAN_Y/2)dy+=SPAN_Y;
          const sx=halfW+dx*zoom-t.hw*zoom;
          const sy=halfH+dy*zoom-t.hh*zoom;
          t.sx=sx+t.hw*zoom;
          t.sy=sy+t.hh*zoom;
          t.el.style.transform=`translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) scale(${zoom.toFixed(3)})`;
          tileCenterMap.set(t.item.id,t);
        }
        for(const ed of edges){
          const a=tileCenterMap.get(ed.a),b=tileCenterMap.get(ed.b);
          if(!a||!b)continue;
          const distX=Math.abs(a.sx-b.sx),distY=Math.abs(a.sy-b.sy);
          if(distX>SPAN_X*0.44*zoom||distY>SPAN_Y*0.44*zoom){
            ed.el.style.display='none';
          }else{
            const mx=(a.sx+b.sx)/2,my=(a.sy+b.sy)/2-24*zoom;
            ed.el.style.display='';
            ed.el.setAttribute('d',`M ${a.sx.toFixed(1)} ${a.sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.sx.toFixed(1)} ${b.sy.toFixed(1)}`);
          }
        }
        if(miniView){
          const vw=(stageW/zoom)/SPAN_X*100,vh=(stageH/zoom)/SPAN_Y*100;
          miniView.style.left=wrapMod((cx/SPAN_X)*100-vw/2,100).toFixed(1)+'%';
          miniView.style.top=wrapMod((cy/SPAN_Y)*100-vh/2,100).toFixed(1)+'%';
          miniView.style.width=Math.min(100,vw).toFixed(1)+'%';
          miniView.style.height=Math.min(100,vh).toFixed(1)+'%';
        }
        const rcx=String(Math.round(cx)).padStart(4,'0'),rcy=String(Math.round(cy)).padStart(4,'0'),rcz=Math.round(zoom*100)+'%';
        const hudStr=rcx+':'+rcy+':'+rcz;
        if(hudStr!==lastHudText){
          lastHudText=hudStr;
          if(coordX)coordX.textContent=rcx;
          if(coordY)coordY.textContent=rcy;
          if(coordZ)coordZ.textContent=rcz;
        }
      }
      galleryRaf=requestAnimationFrame(tickGallery);
    }
    galleryRaf=requestAnimationFrame(tickGallery);
  }

  /* =====================================================================
   * 4. GLOBAL MOUNT HOOK (CALLED ON COLD LOAD & EVERY SPA SOFT NAV)
   * ===================================================================== */
  function mount(root=document){
    const isWorldPage=document.body?.classList.contains('world-view');
    if(!isWorldPage){stopGalleryLoop();return}

    // Enhance existing .world-art-card clicks & keyboard activation (Grid mode + subpages)
    $$('.world-art-card',root).forEach(card=>{
      if(card.dataset.specBound==='1')return;
      card.dataset.specBound='1';
      card.addEventListener('click',e=>{
        if(e.target.closest('a,button'))return;
        const img=$('img',card);
        if(!img)return;
        e.stopImmediatePropagation();
        e.preventDefault();
        openSpecimenByIdOrSrc(img.getAttribute('src'));
      },true);
      const frame=$('.world-art-frame',card);
      if(frame){
        frame.setAttribute('tabindex','0');
        frame.setAttribute('role','button');
        frame.setAttribute('aria-label',`检视标本：${$('h3',card)?.textContent||$('img',frame)?.getAttribute('alt')||'档案图像'}`);
        frame.addEventListener('keydown',e=>{
          if(e.key==='Enter'||e.key===' '){
            e.preventDefault();
            const img=$('img',frame);
            if(img)openSpecimenByIdOrSrc(img.getAttribute('src'));
          }
        });
      }
    });

    mountSpatialGallery(root);

    // Auto-play continuous geometric MG opening on cold load / first visit to /Zzz/worlds/
    if(location.pathname==='/Zzz/worlds/'&&!isReduced()){
      let navType='';
      try{navType=performance?.getEntriesByType?.('navigation')?.[0]?.type||''}catch(e){}
      let seen=false;
      try{seen=!!sessionStorage.getItem('lenszzz:world_mg_seen')}catch(e){}
      if(!seen||(!mgPlayedCold&&navType==='reload')){
        mgPlayedCold=true;
        openMG();
      }
      mgPlayedCold=true;
    }
  }

  function randomSpecimen(){
    if(!CATALOG.length)return null;
    const pick=CATALOG[Math.floor(Math.random()*CATALOG.length)];
    openSpecimenByIdOrSrc(pick.id);
    return pick;
  }

  addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(closeMG()){window.LensSFX?.play?.('close');e.stopPropagation();return}
      if(closeSpecimen(false)){e.stopPropagation();return}
      if(closeFullscreen(false)){e.stopPropagation();return}
    }
    if(specModal?.classList.contains('open')){
      if(e.key==='ArrowLeft'){e.preventDefault();window.LensSFX?.play?.('shutter');showSpecimenIndex(specCurrentIndex-1)}
      else if(e.key==='ArrowRight'){e.preventDefault();window.LensSFX?.play?.('shutter');showSpecimenIndex(specCurrentIndex+1)}
    }
  });

  const getCatalogUrls=()=>CATALOG.map(item=>item.src);

  window.LensWorlds={mount,unmount,openMG,closeMG,openSpecimen:openSpecimenByIdOrSrc,closeSpecimen,closeFullscreen,randomSpecimen,getCatalogUrls,CATALOG};
})();
