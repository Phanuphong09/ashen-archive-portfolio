(() => {
  'use strict';
  const data = window.PORTFOLIO_DATA || {};
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let motionOff = prefersReduced;
  let lastFocus = null;
  let activeProject = null;

  function setTextBindings() {
    const p = data.profile || {};
    $$('[data-bind]').forEach(el => {
      const key = el.dataset.bind;
      if (p[key] !== undefined) el.textContent = p[key];
    });
    $('#emailText').textContent = p.email || '[อีเมล]';
    $('#githubLink').href = p.github || '#';
    const linkedin = $('#linkedinLink');
    if (p.linkedin && !p.linkedin.startsWith('[')) linkedin.href = p.linkedin;
    else { linkedin.href = '#'; linkedin.addEventListener('click', e => {e.preventDefault(); toast('กรุณาเพิ่มลิงก์ LinkedIn ใน data.js');}); }
  }

  const glyphs = ['⌘','✧','⚙','⌬','◇','▤','⌁','◈','✦','❖','✺','◉','⌖','✣'];
  function renderSkills(filter='all') {
    const grid = $('#skillGrid');
    grid.innerHTML = '';
    const list = (data.skills || []).filter(s => filter === 'all' || s.category === filter);
    list.forEach((skill, index) => {
      const btn = document.createElement('button');
      btn.className = 'skill-item';
      btn.type = 'button';
      btn.innerHTML = `<span class="skill-glyph">${glyphs[(data.skills.indexOf(skill)) % glyphs.length]}</span><strong></strong><small></small>`;
      $('strong',btn).textContent = skill.name;
      $('small',btn).textContent = String(skill.category || '').toUpperCase();
      btn.addEventListener('click', () => selectSkill(skill, btn));
      grid.appendChild(btn);
      if (!motionOff && window.gsap) gsap.fromTo(btn,{rotateY:90,opacity:0},{rotateY:0,opacity:1,duration:.35,delay:index*.035,ease:'power2.out'});
    });
    if (!list.length) grid.textContent = 'ไม่พบรายการในหมวดนี้';
  }
  function selectSkill(skill, btn) {
    $$('.skill-item').forEach(el => el.classList.remove('selected'));
    btn.classList.add('selected');
    $('.item-detail h3').textContent = skill.name;
    $('.item-detail .muted').textContent = skill.desc || 'ยังไม่มีคำอธิบายเพิ่มเติม';
    $('.detail-level').textContent = `LEVEL · ${skill.level || '[ยังไม่ระบุ]'}`;
    const related = $('#skillProjects'); related.innerHTML = '';
    (skill.projects || []).forEach(id => {
      const project = (data.projects || []).find(p => p.id === id);
      if (!project) return;
      const b = document.createElement('button'); b.type='button'; b.textContent = project.name;
      b.addEventListener('click', () => openProject(project)); related.appendChild(b);
    });
    if (!related.children.length) related.textContent = 'ยังไม่มีโปรเจกต์ที่ระบุว่าใช้ทักษะนี้';
  }

  function renderProjects() {
    const list = $('#questList'); list.innerHTML = '';
    (data.projects || []).forEach((p, i) => {
      const card = document.createElement('article');
      card.className = 'quest-card'; card.tabIndex = 0; card.setAttribute('role','button');
      card.setAttribute('aria-label',`เปิดรายละเอียด ${p.name}`);
      const progressKnown = p.progress !== null && p.progress !== undefined && p.progress !== '';
      const progress = progressKnown ? Math.max(0, Math.min(100, Number(p.progress) || 0)) : 0;
      card.innerHTML = `<div class="quest-emblem">${String(i+1).padStart(2,'0')}</div><div class="quest-info"><p class="eyebrow">BOUNTY ${String(i+1).padStart(3,'0')} · ${p.category || 'QUEST'}</p><h3></h3><p></p><div class="quest-progress"><div><span>QUEST PROGRESS</span><span>${progressKnown ? progress + '%' : '[ยังไม่ระบุ]'}</span></div><div class="boss-track"><i style="--progress:${progress}%"></i></div></div></div><span class="quest-open">VIEW QUEST ↗</span>`;
      $('h3',card).textContent = p.name; $('.quest-info>p:not(.eyebrow)',card).textContent = p.solution;
      card.addEventListener('click', () => openProject(p));
      card.addEventListener('keydown', e => {if(e.key==='Enter'||e.key===' '){e.preventDefault();openProject(p);}});
      list.appendChild(card);
    });
  }
  function openProject(p) {
    activeProject = p; lastFocus = document.activeElement;
    $('#modalTitle').textContent = p.name;
    $('#modalSubtitle').textContent = p.subtitle || '';
    $('#modalProblem').textContent = p.problem || '[เพิ่มรายละเอียดปัญหา]';
    $('#modalSolution').textContent = p.solution || '[เพิ่มรายละเอียดวิธีแก้]';
    $('#modalRole').textContent = p.role || '[เพิ่มบทบาทของฉัน]';
    $('#modalTech').innerHTML = '';
    (p.tech || []).forEach(t => {const span=document.createElement('span');span.textContent=t;$('#modalTech').appendChild(span);});
    const progressKnown = p.progress !== null && p.progress !== undefined && p.progress !== '';
    const progress = progressKnown ? Math.max(0,Math.min(100,Number(p.progress)||0)) : 0;
    $('#bossPercent').textContent = progressKnown ? progress + '%' : 'ยังไม่ระบุ';
    $('#bossFill').style.width = progress + '%';
    $('#questState').textContent = !progressKnown ? 'สถานะยังไม่ระบุ' : (progress >= 100 ? 'QUEST CLEARED' : 'กำลังต่อสู้');
    $('#modalGithub').href = p.github || '#';
    $('#modalGithub').hidden = !p.github;
    const demo = $('#modalDemo'); demo.hidden = !p.demo; if(p.demo) demo.href=p.demo;
    const modal = $('#projectModal'); modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden';
    $('#modalClose').focus();
  }
  function closeModal() {
    const modal = $('#projectModal'); if (!modal.classList.contains('open')) return;
    modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); document.body.style.overflow='';
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function renderJourney() {
    const root = $('#journeyStops'); root.innerHTML='';
    (data.journey || []).forEach((item,i) => {
      const node = document.createElement('article'); node.className='journey-stop';
      node.innerHTML = `<div class="bonfire-node ${item.done?'lit':''}" aria-hidden="true">✦</div><h3></h3><h4></h4><p></p><span class="current">${item.done?'CHECKPOINT REACHED':'DESTINATION AHEAD'}</span>`;
      $('h3',node).textContent=item.year; $('h4',node).textContent=item.title; $('p',node).textContent=item.desc;
      root.appendChild(node);
    });
  }
  function toast(message) {
    const el=$('#toast'); el.textContent=message; el.classList.add('show');
    clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove('show'),2600);
  }
  async function copyEmail() {
    const email=data.profile.email || '';
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(email);
      else {const input=document.createElement('textarea');input.value=email;input.style.position='fixed';input.style.opacity='0';document.body.appendChild(input);input.select();document.execCommand('copy');input.remove();}
      $('#copyStatus').textContent='ส่งสารสำเร็จ: คัดลอกอีเมลแล้ว'; toast('ส่งสารสำเร็จ: คัดลอกอีเมลแล้ว');
    } catch { $('#copyStatus').textContent='คัดลอกไม่สำเร็จ กรุณาคัดลอกอีเมลด้วยตนเอง'; }
  }
  function closeMobileNav() { $('#mainNav').classList.remove('open'); $('#menuToggle').setAttribute('aria-expanded','false'); }
  function navigateTo(id, link) {
    closeMobileNav();
    $$('.nav-link').forEach(a=>a.classList.toggle('active',a===link));
    const target=document.getElementById(id); if(!target)return;
    const sweep=$('#transitionSweep');
    if(!motionOff){sweep.classList.remove('active'); void sweep.offsetWidth; sweep.classList.add('active');}
    target.scrollIntoView({behavior:motionOff?'auto':'smooth',block:'start'});
  }
  function initNavigation() {
    $$('.nav-link').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();navigateTo(link.getAttribute('href').slice(1),link);}));
    $('#menuToggle').addEventListener('click',()=>{const open=$('#mainNav').classList.toggle('open');$('#menuToggle').setAttribute('aria-expanded',String(open));});
    const sections=$$('main section[id]');
    if ('IntersectionObserver' in window) {
      const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
        if(entry.isIntersecting){const link=$(`.nav-link[href="#${entry.target.id}"]`);if(link){ $$('.nav-link').forEach(a=>a.classList.remove('active'));link.classList.add('active');}}
      }),{rootMargin:'-35% 0px -55% 0px'});
      sections.forEach(s=>observer.observe(s));
    }
  }
  function syncSceneMotion() {
    const video = $('#heroVideo');
    if (!video) return;
    if (motionOff || document.hidden) video.pause();
    else {
      const playAttempt = video.play();
      if (playAttempt && typeof playAttempt.catch === 'function') playAttempt.catch(() => {});
    }
  }

  function initAmbientEffects() {
    const canvas = $('#emberCanvas');
    const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    const progress = $('#readingProgress span');
    let width = 0, height = 0, dpr = 1, particles = [], raf = 0, scrollRaf = 0;
    const pointerFine = window.matchMedia('(pointer:fine)').matches;

    function resize() {
      if (!canvas || !ctx) return;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(54, Math.max(20, Math.round(width / 25)));
      particles = Array.from({length:count}, () => makeParticle(true));
    }
    function makeParticle(randomY=false) {
      return {x:Math.random()*width,y:randomY?Math.random()*height:height+10,r:.5+Math.random()*1.8,
        vy:.18+Math.random()*.55,vx:(Math.random()-.5)*.28,life:.45+Math.random()*.55,phase:Math.random()*6.28};
    }
    function draw() {
      raf = 0;
      if (!ctx || motionOff || document.hidden) return;
      ctx.clearRect(0,0,width,height);
      for (const p of particles) {
        p.y -= p.vy; p.x += p.vx + Math.sin(p.phase += .012)*.12;
        if (p.y < -8 || p.x < -10 || p.x > width+10) Object.assign(p,makeParticle());
        const alpha = Math.max(0,Math.min(1,(1-p.y/height)*.25+.18))*p.life;
        ctx.beginPath(); ctx.fillStyle = `rgba(242,166,86,${alpha})`;
        ctx.shadowColor = 'rgba(226,112,45,.55)'; ctx.shadowBlur = 9;
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
      }
      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(draw);
    }
    function updateProgress() {
      scrollRaf = 0;
      if (!progress) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const amount = max > 0 ? window.scrollY / max : 0;
      progress.style.transform = `scaleX(${Math.max(0,Math.min(1,amount))})`;
    }
    function scheduleProgress() { if (!scrollRaf) scrollRaf=requestAnimationFrame(updateProgress); }
    function start() { if (!motionOff && !document.hidden && ctx && !raf) raf=requestAnimationFrame(draw); }
    function stop() { if (raf) cancelAnimationFrame(raf); raf=0; if(ctx)ctx.clearRect(0,0,width,height); }
    resize(); start(); updateProgress();
    window.addEventListener('resize',resize,{passive:true});
    window.addEventListener('resize',scheduleProgress,{passive:true});
    window.addEventListener('scroll',scheduleProgress,{passive:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start();syncSceneMotion();});
    if (pointerFine) {
      const hero = $('.hero');
      hero?.addEventListener('pointermove',e=>{
        if(motionOff || !window.gsap)return;
        const x=(e.clientX/window.innerWidth-.5)*7;
        const y=(e.clientY/window.innerHeight-.5)*5;
        gsap.to('.hero-video',{x,y,duration:1.1,ease:'power2.out',overwrite:true});
      },{passive:true});
      hero?.addEventListener('pointerleave',()=>{if(window.gsap)gsap.to('.hero-video',{x:0,y:0,duration:1.4,ease:'power2.out'});});
      $$('.panel,.quest-card,.skill-item').forEach(card=>{
        card.addEventListener('pointermove',e=>{
          if(motionOff)return;
          const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
          card.style.setProperty('--pointer-x',`${(x+.5)*100}%`);
          card.style.setProperty('--pointer-y',`${(y+.5)*100}%`);
          if(card.classList.contains('quest-card')||card.classList.contains('skill-item')) return;
          card.style.transform=`perspective(1100px) rotateX(${-y*1.7}deg) rotateY(${x*1.7}deg) translateY(-2px)`;
        },{passive:true});
        card.addEventListener('pointerleave',()=>{card.style.transform='';});
      });
    }
    return {start,stop};
  }

  function initMotion() {
    const btn=$('#motionToggle');
    const ambient=initAmbientEffects();
    btn.setAttribute('aria-pressed',String(motionOff));
    btn.title=motionOff?'เปิดแอนิเมชัน':'ปิดแอนิเมชัน';
    btn.setAttribute('aria-label',btn.title);
    btn.addEventListener('click',()=>{
      motionOff=!motionOff; document.body.classList.toggle('reduce-motion',motionOff);
      btn.setAttribute('aria-pressed',String(motionOff));btn.title=motionOff?'เปิดแอนิเมชัน':'ปิดแอนิเมชัน';btn.setAttribute('aria-label',btn.title);
      if(motionOff){if(window.gsap)gsap.globalTimeline.pause();ambient.stop();}
      else {if(window.gsap)gsap.globalTimeline.resume();ambient.start();}
      syncSceneMotion();
      toast(motionOff?'ปิดแอนิเมชันแล้ว':'เปิดแอนิเมชันแล้ว');
    });
    if(motionOff)document.body.classList.add('reduce-motion');
    syncSceneMotion();
    if(window.gsap && window.ScrollTrigger && !motionOff){
      gsap.registerPlugin(ScrollTrigger);
      gsap.utils.toArray('.reveal').forEach((el,i)=>gsap.fromTo(el,{y:26,opacity:0,filter:'blur(5px)'},{y:0,opacity:1,filter:'blur(0px)',duration:.8,delay:Math.min(i%3,2)*.06,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}}));
      gsap.utils.toArray('.section-heading').forEach(el=>ScrollTrigger.create({trigger:el,start:'top 80%',once:true,onEnter:()=>el.classList.add('in-view')}));
      gsap.fromTo('.path-progress',{scaleX:0},{scaleX:1,ease:'none',scrollTrigger:{trigger:'.journey-map',start:'top 75%',end:'bottom 55%',scrub:1}});
      gsap.fromTo('.radar-fill',{scale:0,transformOrigin:'50% 50%'},{scale:1,duration:1.1,ease:'back.out(1.4)',scrollTrigger:{trigger:'.radar',start:'top 80%',once:true}});
      gsap.fromTo('.hero-content .eyebrow',{letterSpacing:'5px',opacity:0},{letterSpacing:'2px',opacity:1,duration:1.1,ease:'power2.out',delay:.25});
      gsap.to('.hero-video',{scale:1.075,duration:18,repeat:-1,yoyo:true,ease:'sine.inOut'});
      gsap.utils.toArray('.quest-card').forEach((el,i)=>gsap.fromTo(el,{x:i%2?24:-24,opacity:0},{x:0,opacity:1,duration:.7,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 90%',once:true}}));
      gsap.to('.hero-bg',{yPercent:7,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}});
    } else {
      $$('.reveal').forEach(el=>{el.style.opacity=1;el.style.transform='none';el.style.filter='none';});
    }
  }
  function initLoader() {
    const loader=$('#loader');
    const dismiss=()=>{loader.classList.add('done');document.body.style.overflow='';};
    document.body.style.overflow='hidden';
    $('#beginJourney').addEventListener('click',dismiss);$('#skipLoader').addEventListener('click',dismiss);
    setTimeout(()=>{if(!loader.classList.contains('done'))dismiss();},7000);
  }
  function initModal() {
    $('#modalClose').addEventListener('click',closeModal);
    $$('[data-close-modal]').forEach(el=>el.addEventListener('click',closeModal));
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape')closeModal();
      if(e.key==='Tab' && $('#projectModal').classList.contains('open')){
        const focusables=$$('button:not([hidden]),a[href]:not([hidden])', $('#projectModal')).filter(el=>el.offsetParent!==null);
        if(!focusables.length)return;
        const first=focusables[0],last=focusables[focusables.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
      }
    });
  }

  function initPortraitCard() {
    const card = $('#portraitFlip');
    if (!card) return;
    const inner = $('.portrait-flip-inner', card);
    const setFlipped = flipped => {
      card.classList.toggle('is-flipped', flipped);
      if (inner) inner.classList.toggle('is-flipped', flipped);
      card.setAttribute('aria-pressed', String(flipped));
      card.setAttribute('aria-label', flipped
        ? 'พลิกกลับเพื่อดูรูปโปรไฟล์จริง'
        : 'พลิกการ์ดโปรไฟล์เพื่อดูตัวละครนักผจญภัย');
    };
    card.addEventListener('click', event => {
      event.preventDefault();
      setFlipped(card.getAttribute('aria-pressed') !== 'true');
    });
    card.addEventListener('pointermove', event => {
      if (motionOff || event.pointerType !== 'mouse' || card.classList.contains('is-flipped')) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.setProperty('--tilt-x', `${-y * 9}deg`);
      card.style.setProperty('--tilt-y', `${x * 11}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && card.getAttribute('aria-pressed') === 'true') {
        setFlipped(false);
      }
    });
  }
  function init() {
    // Bind the portrait interaction first so unrelated page initialization cannot prevent it.
    initPortraitCard();
    setTextBindings();renderSkills();renderProjects();renderJourney();initNavigation();initMotion();initLoader();initModal();
    $$('.filter-btn').forEach(btn=>btn.addEventListener('click',()=>{
      $$('.filter-btn').forEach(b=>b.classList.toggle('selected',b===btn));renderSkills(btn.dataset.filter);
    }));
    $('#copyEmail').addEventListener('click',copyEmail);
  }
  document.addEventListener('DOMContentLoaded',init);
})();