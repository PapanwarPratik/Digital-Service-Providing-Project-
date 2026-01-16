// Main JS for interactions, animation, particles, and Formspree integration demo
(function(){
  // Smooth scroll from hero Explore to services
  document.getElementById('exploreBtn').addEventListener('click', function(){
    document.querySelector('#services').scrollIntoView({behavior:'smooth'});
  });

  // IntersectionObserver for animate items with stagger
  const items = document.querySelectorAll('.animate-item');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  },{threshold:0.15});
  items.forEach((el,i)=>{ el.style.setProperty('--delay', (i*80)+'ms'); io.observe(el); });

  // PARTICLES: lightweight canvas floating particles (gold dots)
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  let particles = [];
  function resizeCanvas(){ if(!canvas) return; canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; }
  function initParticles(){
    particles = [];
    if(!ctx) return;
    const count = Math.max(30, Math.floor((canvas.width*canvas.height)/90000));
    for(let i=0;i<count;i++){
      particles.push({
        x: Math.random()*canvas.width,
        y: Math.random()*canvas.height,
        r: 0.6+Math.random()*2.2,
        vx: (Math.random()-0.5)*0.2,
        vy: -0.1 - Math.random()*0.4,
        alpha: 0.2 + Math.random()*0.6
      });
    }
  }
  function draw(){
    if(!ctx) return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    // soft radial glow in center
    const grd = ctx.createLinearGradient(0,0,canvas.width,canvas.height);
    grd.addColorStop(0,'rgba(124,58,237,0.03)');
    grd.addColorStop(1,'rgba(214,156,67,0.02)');
    ctx.fillStyle = grd;
    ctx.fillRect(0,0,canvas.width,canvas.height);

    for(let p of particles){
      ctx.beginPath();
      ctx.fillStyle = 'rgba(214,156,67,'+p.alpha+')';
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fill();
      p.x += p.vx; p.y += p.vy;
      if(p.y < -10){ p.y = canvas.height + 10; p.x = Math.random()*canvas.width; }
      if(p.x < -20) p.x = canvas.width + 20;
      if(p.x > canvas.width + 20) p.x = -20;
    }
    requestAnimationFrame(draw);
  }
  window.addEventListener('resize', ()=>{ resizeCanvas(); initParticles(); });
  resizeCanvas(); initParticles(); draw();

  // ORDERS: Formspree integration + local backup
  const form = document.getElementById('orderForm');
  const statusEl = document.getElementById('orderStatus');
  const CLEAR_BTN = document.getElementById('o_clear');

  // Replace with your Formspree endpoint (you'll get it after creating a form on formspree.io)
  const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xzzawvwn';

  function loadOrders(){ try{ const raw = localStorage.getItem('jysan_orders'); return raw? JSON.parse(raw):[] }catch(e){ return [] } }
  function saveOrders(arr){ localStorage.setItem('jysan_orders', JSON.stringify(arr)); }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    const order = {
      id: 'ORD-'+Date.now(),
      name: document.getElementById('o_name').value.trim(),
      contact: document.getElementById('o_contact').value.trim(),
      service: document.getElementById('o_service').value,
      message: document.getElementById('o_message').value.trim(),
      date: new Date().toISOString()
    };
    // Save locally
    const arr = loadOrders(); arr.unshift(order); saveOrders(arr);

    // Send to Formspree if endpoint is configured
    if(FORMSPREE_ENDPOINT && FORMSPREE_ENDPOINT.indexOf('your_form_id_here') === -1){
      fetch(FORMSPREE_ENDPOINT, {
        method:'POST',
        headers:{'Accept':'application/json','Content-Type':'application/json'},
        body: JSON.stringify(order)
      }).then(resp=>{
        if(resp.ok){ statusEl.style.display='block'; statusEl.textContent = 'Order sent — check your email.'; form.reset(); }
        else { statusEl.style.display='block'; statusEl.textContent = 'Order saved locally. (Formspree error)'; form.reset(); }
        setTimeout(()=>statusEl.style.display='none',4500);
      }).catch(()=>{ statusEl.style.display='block'; statusEl.textContent = 'Order saved locally. (Network error)'; setTimeout(()=>statusEl.style.display='none',4500); form.reset(); });
    } else {
      // No endpoint: show local saved message and instructions
      statusEl.style.display='block'; statusEl.textContent = 'Order saved locally. Configure Formspree to email orders.';
      setTimeout(()=>statusEl.style.display='none',4500);
      form.reset();
    }
  });

  CLEAR_BTN.addEventListener('click', ()=>{ if(confirm('Clear this form?')) form.reset(); });

  // accessibility: focus on form if #contact in hash
  if(location.hash === '#contact') document.getElementById('o_name').focus();
})();