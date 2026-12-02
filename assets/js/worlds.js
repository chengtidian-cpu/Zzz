/* 《昼之下 / DAY BELOW》 Animated PV Theater & Spatial Archive Studio */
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
    {id:'p2',code:'PST-02',type:'poster',arc:'k7',title:'米塔深空网络 · 链路档案',src:'/Zzz/assets/worlds/zhouzhixia/posters/02_mdsn.webp',desc:'机构海报 · 深空信号中继与不可读的协议坐标。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'关联篇章：L-47',links:['e2','w2','p8']},
    {id:'p3',code:'PST-03',type:'poster',arc:'k7',title:'星尘勘探 · 前哨招募',src:'/Zzz/assets/worlds/zhouzhixia/posters/03_stardust_exploration.webp',desc:'机构海报 · 面向高风险单人驻站任务的视觉招贴。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'关联篇章：L-47',links:['e3','p8','w3']},
    {id:'p4',code:'PST-04',type:'poster',arc:'k7',title:'灵韵生物科技 · 重塑广告',src:'/Zzz/assets/worlds/zhouzhixia/posters/04_lingyun_biotech.webp',desc:'机构海报 · 珊瑚粉诱饵下隐藏的银白骨骼改造承诺。',jump:'/Zzz/posts/2026/01/l-47/',jumpLabel:'关联篇章：L-47',links:['e4','p9','w5']},
    {id:'p5',code:'PST-05',type:'poster',arc:'evernight',title:'第 12 号植物研究所 · 标本档案',src:'/Zzz/assets/worlds/zhouzhixia/posters/05_botanical_institute.webp',desc:'机构海报 · 温室标本编号、电光群青脉络与不可读的观察记录。',jump:'/Zzz/posts/2026/06/blog-post_21/',jumpLabel:'关联篇章：永夜区',links:['e5','p9','w1']},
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
  const PV_DURATION=18.5;
  const ACTS=[
    {num:1,t:0,end:3.6,label:'01 校准 CALIBRATION'},
    {num:2,t:3.6,end:7.6,label:'02 灰烬与脐带 K-7→L-47'},
    {num:3,t:7.6,end:11.4,label:'03 星门与六徽 RELAY'},
    {num:4,t:11.4,end:15.2,label:'04 永夜拟态 EVERNIGHT'},
    {num:5,t:15.2,end:18.5,label:'05 二十馆藏 ARCHIVE'}
  ];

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
   * 1. PURE-GRAPHIC KINETIC PV THEATER (#world-pv-overlay)
   * ===================================================================== */
  let pvOverlay=null,pvRaf=0,pvPlaying=false,pvTime=0,pvLastTick=0,pvLastAct=0;
  let pvAudioOn=false,pvLastFocus=null,pvAutoCloseTimer=0,pvParticles=[],pvW=0,pvH=0;

  function ensurePvOverlay(){
    if(pvOverlay)return pvOverlay;
    pvOverlay=document.createElement('div');
    pvOverlay.id='world-pv-overlay';
    pvOverlay.className='world-pv-overlay';
    pvOverlay.setAttribute('role','dialog');
    pvOverlay.setAttribute('aria-modal','true');
    pvOverlay.setAttribute('aria-label','《昼之下》设定集纯图形开场动画 PV');
    pvOverlay.setAttribute('aria-hidden','true');
    if('inert' in pvOverlay)pvOverlay.inert=true;
    pvOverlay.innerHTML=`
      <canvas id="pv-canvas" aria-hidden="true"></canvas>
      <div class="pv-grid-lines" aria-hidden="true"></div>
      <div class="pv-slit-beam" id="pv-slit-beam" aria-hidden="true"></div>
      <div class="pv-corner-marks" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
      <header class="pv-top-bar">
        <div class="pv-brand-code"><i></i><span>DAY BELOW // KINETIC GEOMETRY OPENING PV · 05 ACTS</span></div>
        <div class="pv-top-actions">
          <button type="button" class="pv-ctrl-btn" id="pv-audio-btn">🔇 开启深空声景</button>
          <button type="button" class="pv-ctrl-btn" id="pv-play-btn">⏸ 暂停</button>
          <button type="button" class="pv-ctrl-btn pv-skip-btn" id="pv-skip-btn">跳过序幕 ESC ✕</button>
        </div>
      </header>
      <div class="pv-stage">
        <section class="pv-act" data-pv-act="1">
          <div class="pv-act1-wrap">
            <svg class="pv-astro-svg" viewBox="0 0 380 380" aria-hidden="true">
              <circle class="pv-astro-dial" cx="190" cy="190" r="172"/>
              <circle class="pv-astro-ring" cx="190" cy="190" r="146"/>
              <circle class="pv-astro-arc" cx="190" cy="190" r="118"/>
              <circle class="pv-astro-core-ring" cx="190" cy="190" r="76"/>
              <g class="pv-astro-diamond">
                <polygon points="190,118 262,190 190,262 118,190"/>
                <polygon points="190,146 234,190 190,234 146,190"/>
              </g>
              <line x1="190" y1="8" x2="190" y2="372" stroke="rgba(225,173,98,.62)" stroke-width="1.2" stroke-dasharray="4 6"/>
              <line x1="12" y1="190" x2="368" y2="190" stroke="rgba(127,210,226,.35)" stroke-width=".9"/>
              <line x1="68" y1="68" x2="312" y2="312" stroke="rgba(232,226,211,.14)" stroke-width=".8"/>
              <line x1="312" y1="68" x2="68" y2="312" stroke="rgba(232,226,211,.14)" stroke-width=".8"/>
              <circle class="pv-astro-node" cx="190" cy="44" r="3.5"/>
              <circle class="pv-astro-node is-cyan" cx="308" cy="190" r="3.5"/>
              <circle class="pv-astro-node" cx="190" cy="336" r="3.5"/>
            </svg>
            <h2 class="pv-redact-title">《昼之下》</h2>
            <p class="pv-sub-tag">DAY BELOW · WHEN THE SUN STOPS SETTING · GEOMETRIC SIGNAL</p>
          </div>
        </section>
        <section class="pv-act" data-pv-act="2">
          <div class="pv-act2-grid">
            <div class="pv-frame-pair">
              <div class="pv-plate pv-geo-plate">
                <svg class="pv-geo-svg" viewBox="0 0 300 400" aria-hidden="true">
                  <defs>
                    <clipPath id="pv-k7-clip"><rect x="16" y="16" width="268" height="368"/></clipPath>
                  </defs>
                  <rect x="16" y="16" width="268" height="368" fill="#120f0d" stroke="rgba(216,101,53,.45)" stroke-width="1"/>
                  <g clip-path="url(#pv-k7-clip)" class="pv-shear-group">
                    <line x1="-80" y1="220" x2="260" y2="-120" stroke="rgba(216,101,53,.32)" stroke-width="14"/>
                    <line x1="-60" y1="300" x2="320" y2="-80" stroke="rgba(225,173,98,.22)" stroke-width="6"/>
                    <line x1="-40" y1="390" x2="350" y2="0" stroke="rgba(216,101,53,.28)" stroke-width="22"/>
                    <line x1="20" y1="450" x2="390" y2="80" stroke="rgba(225,173,98,.18)" stroke-width="3"/>
                  </g>
                  <path class="pv-caldera-step" d="M36 286 L92 286 L112 316 L188 316 L208 286 L264 286" fill="none" stroke="#e1ad62" stroke-width="1.6"/>
                  <path class="pv-caldera-step" d="M52 308 L102 308 L120 334 L180 334 L198 308 L248 308" fill="none" stroke="#d86535" stroke-width="1.5"/>
                  <ellipse class="pv-magma-pool" cx="150" cy="346" rx="58" ry="12" fill="rgba(216,101,53,.28)" stroke="#d86535" stroke-width="1.4"/>
                  <line x1="150" y1="28" x2="150" y2="346" stroke="#e1ad62" stroke-width="1.2" stroke-dasharray="5 4"/>
                  <g class="pv-hoist-rig">
                    <rect x="134" y="132" width="32" height="44" fill="rgba(18,15,13,.9)" stroke="#e1ad62" stroke-width="1.4"/>
                    <polygon points="150,140 160,154 150,168 140,154" fill="#d86535"/>
                  </g>
                  <g fill="rgba(232,226,211,.28)">
                    <rect x="28" y="32" width="44" height="5"/><rect x="28" y="42" width="26" height="5"/><rect x="228" y="32" width="44" height="5"/>
                  </g>
                </svg>
                <span>CASE 01 // K-7 MAGMA CHASM</span>
              </div>
              <div class="pv-plate pv-geo-plate">
                <svg class="pv-geo-svg" viewBox="0 0 300 400" aria-hidden="true">
                  <rect x="16" y="16" width="268" height="368" fill="#0d1115" stroke="rgba(127,210,226,.38)" stroke-width="1"/>
                  <g class="pv-vortex-group">
                    <ellipse cx="150" cy="215" rx="112" ry="70" fill="none" stroke="rgba(216,101,53,.35)" stroke-width="1.4" stroke-dasharray="14 8"/>
                    <ellipse cx="150" cy="215" rx="84" ry="50" fill="none" stroke="rgba(225,173,98,.52)" stroke-width="1.3" stroke-dasharray="32 10"/>
                    <ellipse cx="150" cy="215" rx="54" ry="30" fill="rgba(216,101,53,.14)" stroke="#d86535" stroke-width="1.5"/>
                    <ellipse cx="150" cy="215" rx="22" ry="11" fill="rgba(225,173,98,.42)"/>
                  </g>
                  <circle class="pv-l47-orbit" cx="150" cy="126" r="64" fill="none" stroke="rgba(127,210,226,.38)" stroke-width="1.1" stroke-dasharray="6 6"/>
                  <line class="pv-umbilical-beam" x1="150" y1="20" x2="150" y2="380" stroke="#7fd2e2" stroke-width="2.4"/>
                  <line x1="145" y1="20" x2="145" y2="380" stroke="rgba(225,173,98,.45)" stroke-width=".9"/>
                  <line x1="155" y1="20" x2="155" y2="380" stroke="rgba(225,173,98,.45)" stroke-width=".9"/>
                  <g class="pv-mv07-probe">
                    <polygon points="150,74 166,94 150,114 134,94" fill="#0d1115" stroke="#7fd2e2" stroke-width="1.6"/>
                    <circle cx="150" cy="94" r="3.5" fill="#e1ad62"/>
                  </g>
                </svg>
                <span>SIGNAL // L-47 UMBILICAL BEAM</span>
              </div>
            </div>
            <div class="pv-telemetry-copy">
              <small>ACT II · 灰烬与孤立前哨 / K-7 → L-47</small>
              <h2>在岩浆湖与气旋之上</h2>
              <p>苏宵与独行者 MV-07 越过天工矿业的灰烬井口，沿着米塔深空链路停在 L-47——那道垂直信号缝即将穿过整个星区。</p>
            </div>
          </div>
        </section>
        <section class="pv-act" data-pv-act="3">
          <div class="pv-act3-stage">
            <div class="pv-stargate-core">
              <svg class="pv-stargate-svg" viewBox="0 0 340 340" aria-hidden="true">
                <circle class="pv-gate-ring r1" cx="170" cy="170" r="154"/>
                <circle class="pv-gate-ring r2" cx="170" cy="170" r="132"/>
                <circle class="pv-gate-ring r3" cx="170" cy="170" r="108"/>
                <circle class="pv-gate-ring r4" cx="170" cy="170" r="82"/>
                <circle class="pv-gate-pulse" cx="170" cy="170" r="56"/>
                <line x1="170" y1="6" x2="170" y2="334" stroke="#7fd2e2" stroke-width="2"/>
                <line x1="164" y1="18" x2="164" y2="322" stroke="rgba(225,173,98,.55)" stroke-width=".9"/>
                <line x1="176" y1="18" x2="176" y2="322" stroke="rgba(225,173,98,.55)" stroke-width=".9"/>
                <polygon class="pv-gate-core-diamond" points="170,126 214,170 170,214 126,170"/>
                <circle cx="170" cy="170" r="6" fill="#ece7d9"/>
              </svg>
            </div>
            <div class="pv-emblem-strip">
              <div class="pv-emblem-chip">
                <svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,12 86,32 86,68 50,88 14,68 14,32" fill="none" stroke="#1b1a17" stroke-width="4"/><line x1="20" y1="72" x2="80" y2="28" stroke="#c85328" stroke-width="6"/><rect x="38" y="38" width="24" height="24" fill="#1b1a17"/></svg>
                <b>天工矿业</b>
              </div>
              <div class="pv-emblem-chip">
                <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="34" fill="none" stroke="#1b1a17" stroke-width="3" stroke-dasharray="58 18"/><ellipse cx="50" cy="50" rx="40" ry="15" transform="rotate(-28 50 50)" fill="none" stroke="#2d5ca8" stroke-width="3.5"/><circle cx="50" cy="50" r="6" fill="#1b1a17"/><circle cx="77" cy="34" r="4" fill="#2d5ca8"/></svg>
                <b>MDSN</b>
              </div>
              <div class="pv-emblem-chip">
                <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="30" fill="none" stroke="#1b1a17" stroke-width="3" stroke-dasharray="130 24"/><polygon points="50,10 58,42 90,50 58,58 50,90 42,58 10,50 42,42" fill="#1b1a17"/><circle cx="50" cy="50" r="5" fill="#d4d0c6"/></svg>
                <b>星尘勘探</b>
              </div>
              <div class="pv-emblem-chip">
                <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M28 20 C68 35, 32 65, 72 80" fill="none" stroke="#1b1a17" stroke-width="4"/><path d="M72 20 C32 35, 68 65, 28 80" fill="none" stroke="#c96b6b" stroke-width="3.5"/><circle cx="50" cy="50" r="8" fill="#1b1a17"/></svg>
                <b>灵韵生科</b>
              </div>
              <div class="pv-emblem-chip">
                <svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,14 82,34 82,66 50,86 18,66 18,34" fill="none" stroke="#1b1a17" stroke-width="2.5"/><path d="M50 22 Q68 50 50 78 Q32 50 50 22 Z" fill="none" stroke="#1a7f9c" stroke-width="3.5"/><path d="M24 50 Q50 32 76 50 Q50 68 24 50 Z" fill="none" stroke="#1b1a17" stroke-width="2.5"/><line x1="50" y1="14" x2="50" y2="86" stroke="#1a7f9c" stroke-width="2"/></svg>
                <b>12号植物所</b>
              </div>
              <div class="pv-emblem-chip">
                <svg viewBox="0 0 100 100" aria-hidden="true"><rect x="18" y="18" width="64" height="64" fill="none" stroke="#1b1a17" stroke-width="3.5" stroke-dasharray="22 8"/><polygon points="50,24 76,50 50,76 24,50" fill="none" stroke="#1b1a17" stroke-width="3"/><line x1="18" y1="82" x2="82" y2="18" stroke="#b33f28" stroke-width="4.5"/></svg>
                <b>资产优化队</b>
              </div>
            </div>
          </div>
        </section>
        <section class="pv-act" data-pv-act="4">
          <div class="pv-triptych">
            <div class="pv-slit-card">
              <svg class="pv-geo-svg" viewBox="0 0 300 400" aria-hidden="true">
                <rect x="14" y="14" width="272" height="372" fill="#091116" stroke="rgba(127,210,226,.35)" stroke-width="1"/>
                <g class="pv-sky-sphere">
                  <circle cx="150" cy="158" r="88" fill="rgba(47,107,255,.12)" stroke="#7fd2e2" stroke-width="1.6"/>
                  <ellipse cx="150" cy="158" rx="88" ry="28" fill="none" stroke="rgba(127,210,226,.5)" stroke-width="1.1"/>
                  <ellipse cx="150" cy="158" rx="34" ry="88" fill="none" stroke="rgba(225,173,98,.48)" stroke-width="1.1"/>
                  <circle cx="150" cy="158" r="108" fill="none" stroke="rgba(232,226,211,.24)" stroke-width="1.5" stroke-dasharray="2 12"/>
                </g>
                <line x1="150" y1="20" x2="150" y2="380" stroke="rgba(127,210,226,.72)" stroke-width="1.5"/>
                <line x1="28" y1="304" x2="272" y2="304" stroke="#e1ad62" stroke-width="1.4"/>
                <line x1="48" y1="326" x2="252" y2="326" stroke="rgba(232,226,211,.35)" stroke-width="1"/>
                <line x1="78" y1="346" x2="222" y2="346" stroke="rgba(127,210,226,.3)" stroke-width="1"/>
              </svg>
              <span>01 / ARTIFICIAL SKY SPHERE · 永昼纪律</span>
            </div>
            <div class="pv-slit-card">
              <svg class="pv-geo-svg" viewBox="0 0 300 400" aria-hidden="true">
                <rect x="14" y="14" width="272" height="372" fill="#091116" stroke="rgba(127,210,226,.35)" stroke-width="1"/>
                <g stroke="rgba(232,226,211,.12)" fill="none" stroke-width=".9">
                  <rect x="34" y="34" width="52" height="24"/><rect x="96" y="34" width="52" height="24"/><rect x="158" y="34" width="52" height="24"/><rect x="220" y="34" width="46" height="24"/>
                  <rect x="34" y="342" width="70" height="22"/><rect x="114" y="342" width="72" height="22"/><rect x="196" y="342" width="70" height="22"/>
                </g>
                <g class="pv-flower-core" transform="translate(150 200)">
                  <circle r="86" fill="none" stroke="rgba(127,210,226,.28)" stroke-width="1" stroke-dasharray="6 8"/>
                  <path d="M0,-92 Q32,-46 0,0 Q-32,-46 0,-92 Z" fill="rgba(127,210,226,.22)" stroke="#7fd2e2" stroke-width="1.4"/>
                  <path d="M0,92 Q32,46 0,0 Q-32,46 0,92 Z" fill="rgba(127,210,226,.22)" stroke="#7fd2e2" stroke-width="1.4"/>
                  <path d="M-92,0 Q-46,-32 0,0 Q-46,32 -92,0 Z" fill="rgba(47,107,255,.22)" stroke="#ece7d9" stroke-width="1.2"/>
                  <path d="M92,0 Q46,-32 0,0 Q46,32 92,0 Z" fill="rgba(47,107,255,.22)" stroke="#ece7d9" stroke-width="1.2"/>
                  <g transform="rotate(45)">
                    <path d="M0,-76 Q22,-38 0,0 Q-22,-38 0,-76 Z" fill="none" stroke="#e1ad62" stroke-width="1.2"/>
                    <path d="M0,76 Q22,38 0,0 Q-22,38 0,76 Z" fill="none" stroke="#e1ad62" stroke-width="1.2"/>
                    <path d="M-76,0 Q-38,-22 0,0 Q-38,22 -76,0 Z" fill="none" stroke="#7fd2e2" stroke-width="1.2"/>
                    <path d="M76,0 Q38,-22 0,0 Q38,22 76,0 Z" fill="none" stroke="#7fd2e2" stroke-width="1.2"/>
                  </g>
                  <circle r="11" fill="#091116" stroke="#ece7d9" stroke-width="1.6"/>
                  <circle r="4" fill="#7fd2e2"/>
                </g>
              </svg>
              <span>02 / RED STAR #1 · 逃离资产编号的花</span>
            </div>
            <div class="pv-slit-card">
              <svg class="pv-geo-svg" viewBox="0 0 300 400" aria-hidden="true">
                <rect x="14" y="14" width="272" height="372" fill="#091116" stroke="rgba(127,210,226,.35)" stroke-width="1"/>
                <line x1="150" y1="22" x2="150" y2="378" stroke="#7fd2e2" stroke-width="1.8"/>
                <g class="pv-wing-left">
                  <path d="M148 190 C96 108, 36 86, 26 146 C44 176, 94 204, 148 216 Z" fill="rgba(127,210,226,.16)" stroke="#7fd2e2" stroke-width="1.5"/>
                  <path d="M148 214 C96 206, 52 240, 44 282 C78 278, 118 252, 148 232 Z" fill="rgba(47,107,255,.16)" stroke="#ece7d9" stroke-width="1.2"/>
                  <line x1="148" y1="194" x2="46" y2="132" stroke="#ece7d9" stroke-width="1"/>
                  <line x1="148" y1="206" x2="54" y2="176" stroke="rgba(127,210,226,.65)" stroke-width="1"/>
                </g>
                <g class="pv-wing-right">
                  <path d="M152 190 C204 108, 264 86, 274 146 C256 176, 206 204, 152 216 Z" fill="rgba(127,210,226,.16)" stroke="#7fd2e2" stroke-width="1.5"/>
                  <path d="M152 214 C204 206, 248 240, 256 282 C222 278, 182 252, 152 232 Z" fill="rgba(47,107,255,.16)" stroke="#ece7d9" stroke-width="1.2"/>
                  <line x1="152" y1="194" x2="254" y2="132" stroke="#ece7d9" stroke-width="1"/>
                  <line x1="152" y1="206" x2="246" y2="176" stroke="rgba(127,210,226,.65)" stroke-width="1"/>
                </g>
                <polygon points="150,152 158,200 150,248 142,200" fill="#ece7d9"/>
              </svg>
              <span>03 / AZURE WINGS · 近真空振翅</span>
            </div>
          </div>
        </section>
        <section class="pv-act" data-pv-act="5">
          <div class="pv-finale">
            <div class="pv-finale-seal" aria-hidden="true">
              <svg viewBox="0 0 520 140">
                <line x1="20" y1="70" x2="500" y2="70" stroke="rgba(232,226,211,.18)" stroke-width="1"/>
                <circle class="pv-finale-ring" cx="260" cy="70" r="54" fill="none" stroke="#e1ad62" stroke-width="1.3" stroke-dasharray="140 28"/>
                <circle class="pv-finale-ring-inner" cx="260" cy="70" r="36" fill="none" stroke="#7fd2e2" stroke-width="1.2" stroke-dasharray="90 22"/>
                <line x1="260" y1="6" x2="260" y2="134" stroke="#7fd2e2" stroke-width="1.8"/>
                <polygon points="260,46 284,70 260,94 236,70" fill="none" stroke="#ece7d9" stroke-width="1.4"/>
                <path d="M28,70 Q144,24 260,70 T492,70" fill="none" stroke="rgba(225,173,98,.5)" stroke-width="1.2"/>
                <g class="pv-finale-nodes">
                  ${Array.from({length:20},(_,i)=>{const x=34+i*23.8;const y=70-Math.sin((i/19)*Math.PI*2)*22;return i>=15?`<polygon points="${x},${y-5} ${x+5},${y} ${x},${y+5} ${x-5},${y}" fill="#7fd2e2"/>`:i<6?`<rect x="${x-3.5}" y="${y-3.5}" width="7" height="7" fill="#e1ad62"/>`:`<circle cx="${x}" cy="${y}" r="3.2" fill="#ece7d9"/>`}).join('')}
                </g>
              </svg>
            </div>
            <h2>昼之下 · ARCHIVE</h2>
            <p>六枚机构标识 · 九张档案海报 · 五座奇观。纯几何序幕校准完成。</p>
            <div class="pv-finale-actions">
              <button type="button" class="world-pv-play-btn" id="pv-enter-btn">进入无限展厅 ↗</button>
              <button type="button" class="world-pv-jump-btn" id="pv-replay-btn">重播 PV ↻</button>
            </div>
          </div>
        </section>
      </div>
      <footer class="pv-bottom-bar">
        <div class="pv-act-pills">
          ${ACTS.map(a=>`<button type="button" class="pv-act-pill" data-jump-act="${a.num}">${a.label}</button>`).join('')}
        </div>
        <div class="pv-scrubber-row">
          <div class="pv-scrubber-track" id="pv-scrubber" role="slider" aria-label="PV 播放进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
            <div class="pv-scrubber-fill" id="pv-scrubber-fill"></div>
          </div>
          <span class="pv-timecode" id="pv-timecode">00.0 / 18.5s</span>
        </div>
      </footer>
    `;
    document.body.appendChild(pvOverlay);

    // Build deterministic-capable ambient particles for PV geometric canvas
    pvParticles=Array.from({length:56},(_,i)=>({x:((i*73)%100)/100,y:((i*37)%100)/100,s:.7+(i%4)*.55,v:.18+(i%5)*.08}));

    $('#pv-skip-btn',pvOverlay).addEventListener('click',()=>closePV());
    $('#pv-enter-btn',pvOverlay).addEventListener('click',()=>closePV());
    $('#pv-replay-btn',pvOverlay).addEventListener('click',()=>{
      clearTimeout(pvAutoCloseTimer);pvTime=0;pvPlaying=true;syncPvPlayBtn();
    });
    $('#pv-play-btn',pvOverlay).addEventListener('click',()=>{
      pvPlaying=!pvPlaying;syncPvPlayBtn();
    });
    $('#pv-audio-btn',pvOverlay).addEventListener('click',togglePvAudio);
    $$('.pv-act-pill',pvOverlay).forEach(btn=>btn.addEventListener('click',()=>{
      clearTimeout(pvAutoCloseTimer);
      const act=ACTS.find(a=>a.num===Number(btn.dataset.jumpAct));
      if(act){pvTime=act.t+.05;renderPvFrame(0)}
    }));
    const scrub=$('#pv-scrubber',pvOverlay);
    const scrubFromPointer=e=>{
      clearTimeout(pvAutoCloseTimer);
      const r=scrub.getBoundingClientRect();
      if(!r.width)return;
      const ratio=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
      pvTime=ratio*PV_DURATION;
      renderPvFrame(0);
    };
    let scrubbing=false;
    scrub.addEventListener('pointerdown',e=>{scrubbing=true;scrub.setPointerCapture?.(e.pointerId);scrubFromPointer(e)});
    scrub.addEventListener('pointermove',e=>{if(scrubbing)scrubFromPointer(e)});
    scrub.addEventListener('pointerup',()=>{scrubbing=false});
    scrub.addEventListener('pointercancel',()=>{scrubbing=false});
    return pvOverlay;
  }

  function syncPvPlayBtn(){
    const b=$('#pv-play-btn',pvOverlay);
    if(b)b.textContent=pvPlaying?'⏸ 暂停':'▶ 继续';
  }
  function togglePvAudio(){
    pvAudioOn=!pvAudioOn;
    const btn=$('#pv-audio-btn',pvOverlay);
    if(btn){
      btn.classList.toggle('is-on',pvAudioOn);
      btn.textContent=pvAudioOn?'🔊 深空声景 ON':'🔇 开启深空声景';
    }
    if(pvAudioOn){
      if(window.LensAudio?.playTrack){
        window.LensAudio.playTrack(24);
      }else{
        const proxy=document.querySelector('[data-play-track="24"]');
        if(proxy)proxy.click();
      }
    }else{
      window.LensAudio?.pause?.();
    }
  }
  function drawPvCanvas(actNum,tRatio){
    const cv=$('#pv-canvas',pvOverlay);
    if(!cv)return;
    const ctx=cv.getContext('2d');if(!ctx)return;
    const nw=Math.max(320,innerWidth||960),nh=Math.max(320,innerHeight||640);
    if(pvW!==nw||pvH!==nh){pvW=cv.width=nw;pvH=cv.height=nh}
    const w=pvW,h=pvH,cx=w/2,cy=h/2,minDim=Math.min(w,h);
    ctx.clearRect(0,0,w,h);

    const rgb=actNum===2?'216,101,53':actNum===3?'95,155,220':actNum>=4?'105,205,225':'225,173,98';
    const phase=tRatio*Math.PI*2;

    // 1. Deterministic drifting geometric ink/signal motes
    ctx.fillStyle=`rgba(${rgb},.44)`;
    for(const p of pvParticles){
      const py=((p.y-(tRatio*p.v*3.2))%1+1)%1;
      ctx.fillRect(p.x*w,py*h,p.s,p.s);
    }

    // 2. Peripheral drafting crosshair reticles & harmonic horizon waves
    ctx.strokeStyle=`rgba(${rgb},.16)`;
    ctx.lineWidth=1;
    const margin=Math.max(18,minDim*.04);
    for(const [rx,ry] of [[margin,margin*2.6],[w-margin,margin*2.6],[margin,h-margin*2.6],[w-margin,h-margin*2.6]]){
      ctx.beginPath();
      ctx.moveTo(rx-7,ry);ctx.lineTo(rx+7,ry);
      ctx.moveTo(rx,ry-7);ctx.lineTo(rx,ry+7);
      ctx.stroke();
    }

    // Dual harmonic telemetry waveforms
    for(let wave=0;wave<2;wave++){
      ctx.strokeStyle=wave===0?`rgba(${rgb},.24)`:'rgba(232,226,211,.1)';
      ctx.lineWidth=wave===0?1.3:0.9;
      ctx.beginPath();
      const baseY=wave===0?h*0.81:h*0.19;
      const amp=(actNum===5?6:14+actNum*3)*(wave===0?1:.65);
      for(let x=0;x<=w;x+=18){
        const k=(x/w)*Math.PI*(4+actNum);
        const y=baseY+Math.sin(k+phase*(wave===0?3:-2))*amp*Math.cos(k*.5-phase);
        if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }

    // 3. Act-specific procedural geometric constructions
    if(actNum===1){
      for(let i=0;i<3;i++){
        const r=minDim*(0.18+((tRatio*2.8+i*.33)%1)*0.34);
        ctx.strokeStyle=`rgba(225,173,98,${(0.28*(1-((r/minDim)-.18)/.34)).toFixed(3)})`;
        ctx.lineWidth=1.1;
        ctx.beginPath();
        ctx.arc(cx,cy,r,phase*2+i,phase*2+i+Math.PI*1.35);
        ctx.stroke();
      }
    }else if(actNum===2){
      ctx.strokeStyle='rgba(216,101,53,.15)';ctx.lineWidth=1.5;
      ctx.beginPath();
      for(let i=-2;i<7;i++){
        const off=((tRatio*340+i*155)%(w+h))-h;
        ctx.moveTo(off,0);ctx.lineTo(off+h,h);
      }
      ctx.stroke();
      ctx.strokeStyle='rgba(127,210,226,.18)';ctx.lineWidth=1.1;
      ctx.beginPath();
      ctx.ellipse(w*.32,h*.54,minDim*.26,minDim*.12,-.2,phase,phase+Math.PI*1.4);
      ctx.stroke();
    }else if(actNum===3){
      for(let ring=0;ring<3;ring++){
        const rad=minDim*(0.24+ring*0.09);
        const dir=ring%2===0?1:-1;
        ctx.strokeStyle=ring===1?'rgba(127,210,226,.22)':'rgba(225,173,98,.18)';
        ctx.lineWidth=1.3;
        ctx.beginPath();
        ctx.arc(cx,cy,rad,phase*3*dir+ring,phase*3*dir+ring+Math.PI*1.45);
        ctx.stroke();
      }
    }else if(actNum===4){
      ctx.strokeStyle='rgba(127,210,226,.16)';ctx.lineWidth=1.1;
      for(let k=0;k<6;k++){
        const ang=phase*1.2+(k*Math.PI)/3;
        ctx.beginPath();
        ctx.ellipse(cx+Math.cos(ang)*minDim*.08,cy+Math.sin(ang)*minDim*.08,minDim*.22,minDim*.07,ang,0,Math.PI*2);
        ctx.stroke();
      }
    }else if(actNum===5){
      const rRing=minDim*0.34;
      ctx.strokeStyle='rgba(225,173,98,.2)';ctx.lineWidth=1;
      ctx.beginPath();
      ctx.arc(cx,cy,rRing,phase,phase+Math.PI*1.65);
      ctx.stroke();
      for(let i=0;i<20;i++){
        const a=(i/20)*Math.PI*2+phase*.8;
        const px=cx+Math.cos(a)*rRing,py=cy+Math.sin(a)*rRing;
        ctx.fillStyle=i>=15?'rgba(127,210,226,.55)':'rgba(225,173,98,.48)';
        ctx.fillRect(px-2,py-2,4,4);
      }
    }
  }
  function renderPvFrame(dt){
    if(!pvOverlay?.classList.contains('open'))return;
    if(pvPlaying){
      pvTime+=dt;
      if(pvTime>=PV_DURATION){
        pvTime=PV_DURATION;
        pvPlaying=false;
        syncPvPlayBtn();
        clearTimeout(pvAutoCloseTimer);
        pvAutoCloseTimer=setTimeout(()=>{
          if(pvOverlay?.classList.contains('open'))closePV();
        },2600);
      }
    }
    const act=ACTS.find(a=>pvTime>=a.t&&pvTime<a.end)||ACTS[ACTS.length-1];
    if(act.num!==pvLastAct){
      pvLastAct=act.num;
      $$('.pv-act',pvOverlay).forEach(el=>el.classList.toggle('active',Number(el.dataset.pvAct)===act.num));
      $$('.pv-act-pill',pvOverlay).forEach(el=>el.classList.toggle('active',Number(el.dataset.jumpAct)===act.num));
    }
    const p=Math.max(0,Math.min(1,pvTime/PV_DURATION));
    const fill=$('#pv-scrubber-fill',pvOverlay);
    if(fill)fill.style.transform=`scaleX(${p.toFixed(4)})`;
    const scrub=$('#pv-scrubber',pvOverlay);
    if(scrub)scrub.setAttribute('aria-valuenow',String(Math.round(p*100)));
    const tc=$('#pv-timecode',pvOverlay);
    if(tc)tc.textContent=`${pvTime.toFixed(1).padStart(4,'0')} / ${PV_DURATION.toFixed(1)}s`;
    const slit=$('#pv-slit-beam',pvOverlay);
    if(slit){
      const s=act.num===1?Math.min(1,pvTime/1.8):act.num===5?0.22:0.78+Math.sin(pvTime*2.4)*0.16;
      slit.style.setProperty('--slit-scale',s.toFixed(3));
    }
    drawPvCanvas(act.num,p);
  }
  function tickPV(now){
    if(!pvOverlay?.classList.contains('open')){pvRaf=0;return}
    const dt=pvLastTick?Math.min(.08,Math.max(0,(now-pvLastTick)/1000)):0;
    pvLastTick=now;
    renderPvFrame(dt);
    pvRaf=requestAnimationFrame(tickPV);
  }
  function openPV(){
    ensurePvOverlay();
    try{sessionStorage.setItem('lenszzz:world_pv_seen','1')}catch(e){}
    if(!pvOverlay.classList.contains('open'))pvLastFocus=document.activeElement;
    clearTimeout(pvAutoCloseTimer);
    pvTime=0;pvLastAct=0;pvLastTick=0;pvPlaying=true;syncPvPlayBtn();
    pvOverlay.classList.add('open');
    pvOverlay.setAttribute('aria-hidden','false');
    if('inert' in pvOverlay)pvOverlay.inert=false;
    document.body.style.overflow='hidden';
    renderPvFrame(0);
    cancelAnimationFrame(pvRaf);
    pvRaf=requestAnimationFrame(tickPV);
    $('#pv-skip-btn',pvOverlay)?.focus?.({preventScroll:true});
  }
  function closePV(){
    if(!pvOverlay?.classList.contains('open'))return false;
    clearTimeout(pvAutoCloseTimer);
    pvPlaying=false;
    cancelAnimationFrame(pvRaf);pvRaf=0;
    pvOverlay.classList.remove('open');
    pvOverlay.setAttribute('aria-hidden','true');
    if('inert' in pvOverlay)pvOverlay.inert=true;
    if(window.LensSyncBodyLock)window.LensSyncBodyLock();
    else if(!$('#world-specimen-modal.open'))document.body.style.overflow='';
    if(pvLastFocus&&document.contains(pvLastFocus)&&pvOverlay.contains(document.activeElement))pvLastFocus.focus?.({preventScroll:true});
    pvLastFocus=null;
    return true;
  }

  /* =====================================================================
   * 2. SPECIMEN MICROSCOPE & RISOGRAPH SPLIT-PLATE INSPECTOR
   * ===================================================================== */
  let specModal=null,specLastFocus=null,specCurrentIndex=0,specZoom=1;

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
          <div class="specimen-plate-box" id="spec-plate-box" data-plate="canon">
            <img id="spec-img-main" alt="">
            <img class="specimen-plate-ghost is-ochre" id="spec-img-ochre" alt="" aria-hidden="true">
            <img class="specimen-plate-ghost is-cyan" id="spec-img-cyan" alt="" aria-hidden="true">
          </div>
          <div class="specimen-lens-bar" role="group" aria-label="印刷分色检视模式">
            <button type="button" class="active" data-plate-mode="canon">原貌 CANON</button>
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
    specModal.addEventListener('click',e=>{if(e.target===specModal)closeSpecimen()});
    $('#spec-close',specModal).addEventListener('click',closeSpecimen);
    $('#spec-prev',specModal).addEventListener('click',()=>showSpecimenIndex(specCurrentIndex-1));
    $('#spec-next',specModal).addEventListener('click',()=>showSpecimenIndex(specCurrentIndex+1));
    $$('[data-plate-mode]',specModal).forEach(btn=>btn.addEventListener('click',()=>{
      $$('[data-plate-mode]',specModal).forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      $('#spec-plate-box',specModal).dataset.plate=btn.dataset.plateMode;
    }));
    $('#spec-zoom-btn',specModal).addEventListener('click',()=>{
      specZoom=specZoom>=2.2?1:Number((specZoom+0.6).toFixed(1));
      $('#spec-plate-box',specModal).style.transform=`scale(${specZoom})`;
      $('#spec-zoom-btn',specModal).textContent=`放大 ${specZoom.toFixed(1)}×`;
    });
    $('#spec-viewport',specModal).addEventListener('pointermove',e=>{
      const box=$('#spec-plate-box',specModal);
      if(!box||box.dataset.plate!=='riso'||(e.pointerType&&e.pointerType!=='mouse'))return;
      const r=e.currentTarget.getBoundingClientRect();
      if(!r.width||!r.height)return;
      const rx=((e.clientX-r.left)/r.width-.5)*18;
      const ry=((e.clientY-r.top)/r.height-.5)*12;
      box.style.setProperty('--riso-x',rx.toFixed(1)+'px');
      box.style.setProperty('--riso-y',ry.toFixed(1)+'px');
    },{passive:true});
    return specModal;
  }

  function showSpecimenIndex(idx){
    const item=CATALOG[(idx+CATALOG.length)%CATALOG.length];
    specCurrentIndex=CATALOG.indexOf(item);
    specZoom=1;
    const box=$('#spec-plate-box',specModal);
    if(box){
      box.style.transform='scale(1)';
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
      const ni=CATALOG.findIndex(x=>x.id===btn.dataset.jumpSpec);
      if(ni>=0)showSpecimenIndex(ni);
    }));
  }

  function openSpecimenByIdOrSrc(idOrSrc){
    ensureSpecimenModal();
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

  function closeSpecimen(){
    if(!specModal?.classList.contains('open'))return false;
    specModal.classList.remove('open');
    specModal.setAttribute('aria-hidden','true');
    if('inert' in specModal)specModal.inert=true;
    if(window.LensSyncBodyLock)window.LensSyncBodyLock();
    else if(!pvOverlay?.classList.contains('open'))document.body.style.overflow='';
    if(specLastFocus&&document.contains(specLastFocus)&&specModal.contains(document.activeElement))specLastFocus.focus?.({preventScroll:true});
    specLastFocus=null;
    return true;
  }

  /* =====================================================================
   * 3. INFINITE TOROIDAL SPATIAL ARCHIVE + 3D ORBITAL BROKEN RING
   * ===================================================================== */
  let galleryRaf=0;
  function stopGalleryLoop(){cancelAnimationFrame(galleryRaf);galleryRaf=0}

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
        <button type="button" class="world-studio-btn" id="world-pv-replay">▶ 重映 PV</button>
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

      return {item,bx,by,el,sx:0,sy:0};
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
    let activeType='all',activeArc='all',hoveredId=null;
    $('#world-drift-btn',studioBar)?.classList.toggle('active',driftEnabled);
    let dragging=false,lastPX=0,lastPY=0,movedDist=0,downTile=null,stageW=960,stageH=620;

    function measureStage(){
      const r=infStage.getBoundingClientRect();
      if(r.width>80)stageW=r.width;
      if(r.height>80)stageH=r.height;
    }
    measureStage();
    if(stageW<640){zoom=targetZoom=0.72}
    if(typeof ResizeObserver==='function'){
      try{new ResizeObserver(measureStage).observe(infStage)}catch(e){}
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
    function rotateOrbitalTo(i){
      orbIdx=((i%CATALOG.length)+CATALOG.length)%CATALOG.length;
      orbAngle=-orbIdx*orbStep;
      orbTrack.style.transform=`translateZ(-${orbRadius}px) rotateY(${orbAngle.toFixed(2)}deg)`;
      orbCards.forEach((c,ci)=>c.classList.toggle('is-front',ci===orbIdx));
      $('#orb-title',orbStage).textContent=CATALOG[orbIdx].title;
      $('#orb-code',orbStage).textContent=`${CATALOG[orbIdx].code} · ${CATALOG[orbIdx].arc.toUpperCase()} · CLICK CENTER CARD TO INSPECT`;
    }
    rotateOrbitalTo(0);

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
      const r=minimap.getBoundingClientRect();
      if(!r.width||!r.height)return;
      camX=((e.clientX-r.left)/r.width)*SPAN_X;
      camY=((e.clientY-r.top)/r.height)*SPAN_Y;
      vx=0;vy=0;
    });

    $('#inf-zoom-out',infStage).addEventListener('click',()=>{targetZoom=Math.max(.55,targetZoom-.18)});
    $('#inf-zoom-in',infStage).addEventListener('click',()=>{targetZoom=Math.min(1.6,targetZoom+.18)});
    $('#inf-zoom-reset',infStage).addEventListener('click',()=>{targetZoom=1});
    $('#inf-center-btn',infStage).addEventListener('click',()=>{camX=120;camY=60;vx=0;vy=0;targetZoom=stageW<640?0.72:1});

    const syncOrbitalToFilters=()=>{
      const matchIdx=CATALOG.findIndex(item=>{
        const typeOk=activeType==='all'||item.type===activeType;
        const arcOk=activeArc==='all'||item.arc===activeArc||item.arc==='bridge';
        return typeOk&&arcOk;
      });
      if(matchIdx>=0)rotateOrbitalTo(matchIdx);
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
      $$('[data-arc]',studioBar).forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      activeArc=btn.dataset.arc;
      applyFilterMasks();
      const first=tileState.find(t=>(activeType==='all'||t.item.type===activeType)&&(activeArc==='all'||t.item.arc===activeArc||t.item.arc==='bridge'));
      if(first){camX=first.bx;camY=first.by;vx=0;vy=0}
      syncOrbitalToFilters();
    }));

    $('#world-drift-btn',studioBar).addEventListener('click',e=>{
      driftEnabled=!driftEnabled;
      e.currentTarget.classList.toggle('active',driftEnabled);
    });
    $('#world-fs-btn',studioBar).addEventListener('click',e=>{
      const on=infStage.classList.toggle('is-fullscreen');
      e.currentTarget.classList.toggle('active',on);
      measureStage();
    });
    $('#world-pv-replay',studioBar).addEventListener('click',openPV);

    $('#orb-prev',orbStage).addEventListener('click',()=>rotateOrbitalTo(orbIdx-1));
    $('#orb-next',orbStage).addEventListener('click',()=>rotateOrbitalTo(orbIdx+1));
    $('#orb-open',orbStage).addEventListener('click',()=>openSpecimenByIdOrSrc(CATALOG[orbIdx].id));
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
    if(typeof ResizeObserver==='function'){
      try{new ResizeObserver(layoutOrbitalRing).observe(orbStage)}catch(e){}
    }

    // Mode switching
    $$('[data-view]',studioBar).forEach(btn=>btn.addEventListener('click',()=>{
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
      if(!document.contains(infStage)){galleryRaf=0;return}
      if(section.dataset.viewMode==='infinite'&&!document.hidden&&!pvOverlay?.classList.contains('open')&&!specModal?.classList.contains('open')){
        if(!dragging){
          camX+=vx;camY+=vy;
          vx*=0.92;vy*=0.92;
          if(Math.abs(vx)<0.02)vx=0;
          if(Math.abs(vy)<0.02)vy=0;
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
          const sx=halfW+dx*zoom-(t.item.type==='emblem'?98:118)*zoom;
          const sy=halfH+dy*zoom-140*zoom;
          t.sx=sx+(t.item.type==='emblem'?98:118)*zoom;
          t.sy=sy+140*zoom;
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

    // Mount PV Replay Banner right above .world-overview-block or .world-art-section
    const hero=$('.world-page-hero',root);
    if(hero&&!$('#world-pv-banner',root)){
      const hasGallery=!!$('.world-gallery-all',root);
      const jumpLabel=hasGallery?'跃迁至展厅 ↓':'跃迁至馆藏 ↓';
      const banner=document.createElement('section');
      banner.id='world-pv-banner';
      banner.className='world-pv-banner';
      banner.innerHTML=`
        <div class="world-pv-banner-info">
          <span class="world-pv-pulse" aria-hidden="true"></span>
          <div>
            <small>DAY BELOW // KINETIC GEOMETRY PV · 00:18.5</small>
            <strong>《昼之下》设定集纯图形动态序幕 PV · 五幕几何显影</strong>
          </div>
        </div>
        <div class="world-pv-banner-actions">
          <button type="button" class="world-pv-play-btn" id="world-launch-pv">▶ 放映开场 PV</button>
          <a class="world-pv-jump-btn" href="${hasGallery?'#world-studio-bar':'#world-art-target'}">${jumpLabel}</a>
          ${hasGallery?'':'<a class="world-pv-jump-btn" href="/Zzz/worlds/" data-link>返回无限展厅 ↗</a>'}
        </div>
      `;
      hero.parentNode?.insertBefore(banner,hero.nextSibling);
      $('#world-launch-pv',banner).addEventListener('click',openPV);
      $('a[href^="#"]',banner)?.addEventListener('click',e=>{
        e.preventDefault();
        const target=hasGallery?$('#world-studio-bar',root):$('.world-art-section',root);
        target?.scrollIntoView({behavior:isReduced()?'auto':'smooth'});
      });
    }

    // Enhance existing .world-art-card clicks (works in Grid mode and subpages k7-l47 / evernight!)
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
    });

    mountSpatialGallery(root);

    // Auto-launch Animated PV on ?pv=1 OR first visit to /Zzz/worlds/ (when reduced-motion is off)
    let wantPV=false;
    try{
      const q=new URLSearchParams(location.search);
      if(q.get('pv')==='1')wantPV=true;
      else if(location.pathname==='/Zzz/worlds/'&&!isReduced()&&!sessionStorage.getItem('lenszzz:world_pv_seen'))wantPV=true;
    }catch(e){}
    if(wantPV)openPV();
  }

  addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(closePV()){e.stopPropagation();return}
      if(closeSpecimen()){e.stopPropagation();return}
      const fs=$('#world-infinite-stage.is-fullscreen');
      if(fs){
        fs.classList.remove('is-fullscreen');
        $('#world-fs-btn')?.classList.remove('active');
        e.stopPropagation();
      }
    }
    if(pvOverlay?.classList.contains('open')&&e.key===' '){
      const tag=document.activeElement?.tagName;
      if(!['BUTTON','A','INPUT','SELECT','TEXTAREA'].includes(tag)||document.activeElement?.id==='pv-play-btn'){
        e.preventDefault();pvPlaying=!pvPlaying;syncPvPlayBtn();
      }
    }
    if(specModal?.classList.contains('open')){
      if(e.key==='ArrowLeft'){e.preventDefault();showSpecimenIndex(specCurrentIndex-1)}
      else if(e.key==='ArrowRight'){e.preventDefault();showSpecimenIndex(specCurrentIndex+1)}
    }
  });

  window.LensWorlds={mount,openPV,closePV,openSpecimen:openSpecimenByIdOrSrc,closeSpecimen,CATALOG};
})();
