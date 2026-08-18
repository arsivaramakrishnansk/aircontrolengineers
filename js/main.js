/* ==========================================================
   AIR CONTROL ENGINEERS — Site Interactions
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Preloader-esque fade in ---------- */
  document.body.classList.add('ready');

  /* ---------- Header scroll state ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    if(!header) return;
    if(window.scrollY > 30) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, {passive:true});

  /* ---------- Mobile nav ---------- */
  const toggle = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  if(toggle && mobileNav){
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('open');
      mobileNav.classList.toggle('open');
      document.body.classList.toggle('no-scroll');
    });
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      toggle.classList.remove('open');
      mobileNav.classList.remove('open');
      document.body.classList.remove('no-scroll');
    }));
  }

  /* ---------- Active nav link by page ---------- */
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.main-nav a, .mobile-nav a').forEach(a => {
    const href = a.getAttribute('href');
    if(href === path || (path === '' && href === 'index.html')){
      a.classList.add('active');
    }
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-scale');
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(entry.isIntersecting){
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, {threshold:.14, rootMargin:'0px 0px -60px 0px'});
    revealEls.forEach(el => io.observe(el));

    // staggered children
    document.querySelectorAll('.stagger').forEach(group => {
      [...group.children].forEach((child, i) => child.style.setProperty('--i', i));
    });
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const animateCount = (el) => {
    const target = parseFloat(el.getAttribute('data-count'));
    const suffix = el.getAttribute('data-suffix') || '';
    const decimals = el.getAttribute('data-decimals') ? parseInt(el.getAttribute('data-decimals')) : 0;
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = (decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString()) + suffix;
      if(p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if(counters.length){
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(entry.isIntersecting){
          animateCount(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, {threshold:.5});
    counters.forEach(c => cio.observe(c));
  }

  /* ---------- Hero heading line-split animation ---------- */
  document.querySelectorAll('.hero h1 .line span, .page-hero h1 .line span').forEach((span, i) => {
    span.style.transitionDelay = (i * 90) + 'ms';
  });
  requestAnimationFrame(() => {
    setTimeout(() => {
      document.querySelectorAll('.hero h1, .page-hero h1').forEach(h => h.classList.add('play'));
    }, 120);
  });

  /* ---------- Services accordion ---------- */
  document.querySelectorAll('.service-head').forEach(head => {
    head.addEventListener('click', () => {
      const block = head.closest('.service-block');
      const body = block.querySelector('.service-body');
      const isActive = block.classList.contains('active');

      document.querySelectorAll('.service-block.active').forEach(b => {
        if(b !== block){
          b.classList.remove('active');
          b.querySelector('.service-body').style.maxHeight = null;
        }
      });

      if(isActive){
        block.classList.remove('active');
        body.style.maxHeight = null;
      } else {
        block.classList.add('active');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });
  // open first service by default
  const firstService = document.querySelector('.service-block');
  if(firstService){
    firstService.classList.add('active');
    const body = firstService.querySelector('.service-body');
    if(body) body.style.maxHeight = body.scrollHeight + 'px';
  }

  /* ---------- Project filter ---------- */
  const filterChips = document.querySelectorAll('.filter-chip');
  const projectCards = document.querySelectorAll('.project-card');
  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const filter = chip.getAttribute('data-filter');
      projectCards.forEach(card => {
        const cat = card.getAttribute('data-cat');
        const show = filter === 'all' || filter === cat;
        card.style.display = show ? '' : 'none';
      });
    });
  });

  /* ---------- Contact form (front-end only) ---------- */
  const form = document.querySelector('.enquiry-form');
  if(form){
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const toast = document.querySelector('.form-toast');
      if(toast){
        toast.classList.add('show');
        toast.scrollIntoView({behavior:'smooth', block:'center'});
      }
      form.reset();
      setTimeout(() => toast && toast.classList.remove('show'), 6000);
    });
  }

  /* ---------- Hero canvas: airflow particle system ---------- */
  const canvas = document.getElementById('heroCanvas');
  if(canvas && canvas.getContext){
    const ctx = canvas.getContext('2d');
    let w, h, dpr;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize(){
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    resize();
    window.addEventListener('resize', resize);

    const COUNT = 46;
    const particles = Array.from({length:COUNT}, () => spawn());
    function spawn(x){
      return {
        x: x !== undefined ? x : Math.random()*w,
        y: Math.random()*h,
        r: 0.6 + Math.random()*1.8,
        speed: 0.35 + Math.random()*0.9,
        drift: (Math.random()-0.5)*0.4,
        alpha: 0.15 + Math.random()*0.5,
        curve: Math.random()*Math.PI*2,
        curveSpeed: 0.002 + Math.random()*0.006
      };
    }

    // duct/flow lines (static, subtle)
    const lines = Array.from({length:6}, (_, i) => ({
      y: (h/7) * (i+1) + (Math.random()*30-15),
      amp: 14 + Math.random()*18,
      freq: 0.0025 + Math.random()*0.002,
      phase: Math.random()*Math.PI*2,
      speed: 0.15 + Math.random()*0.2
    }));

    let t = 0;
    function draw(){
      t += reduceMotion ? 0 : 1;
      ctx.clearRect(0,0,w,h);

      // flow lines
      ctx.lineWidth = 1;
      lines.forEach((ln, idx) => {
        ctx.beginPath();
        for(let x=0; x<=w; x+=8){
          const y = ln.y + Math.sin(x*ln.freq + t*0.004*ln.speed + ln.phase) * ln.amp;
          if(x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        ctx.strokeStyle = `rgba(194,58,106,${0.05 + (idx%2)*0.02})`;
        ctx.stroke();
      });

      // particles
      particles.forEach(p => {
        p.x += p.speed + p.drift*0.3;
        p.curve += p.curveSpeed;
        p.y += Math.sin(p.curve) * 0.4;
        if(p.x > w + 10){ Object.assign(p, spawn(-10)); }
        if(p.y < -10) p.y = h + 10;
        if(p.y > h + 10) p.y = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fillStyle = `rgba(232,163,90,${p.alpha})`;
        ctx.fill();
      });

      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- Tilt effect on cards ---------- */
  document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${x*5}deg) rotateX(${-y*5}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

});
