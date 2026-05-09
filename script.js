
    // Custom cursor
    const cursor = document.getElementById('cursor');
    document.addEventListener('mousemove', e => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top  = e.clientY + 'px';
    });

    // Floating bubbles
    const colors = ['#ff6eb4','#ffe55c','#5ce1ff','#6dffb3','#c77dff','#ff9f43'];
    const container = document.getElementById('bubbles');
    for (let i = 0; i < 18; i++) {
      const b = document.createElement('div');
      b.className = 'bubble';
      const size = Math.random() * 120 + 40;
      b.style.cssText = `
        width:${size}px; height:${size}px;
        background:${colors[Math.floor(Math.random()*colors.length)]};
        left:${Math.random()*100}%;
        animation-duration:${Math.random()*12+8}s;
        animation-delay:${Math.random()*10}s;
      `;
      container.appendChild(b);
    }

    // ===== BUTTERFLY ANIMATION =====
    const canvas = document.getElementById('butterflyCanvas');
    const ctx = canvas.getContext('2d');

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const btColors = [
      ['#ff6eb4','#ffb3d9'],
      ['#c77dff','#e8b4ff'],
      ['#5ce1ff','#a8f0ff'],
      ['#6dffb3','#b3ffe0'],
      ['#ffe55c','#fff4a8'],
      ['#ff9f43','#ffcf96'],
    ];

    // Mouse tracking
    let mouse = { x: -999, y: -999 };
    let isClicking = false;
    document.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
    canvas.style.pointerEvents = 'none';
    // Show pointer when hovering a butterfly
    document.addEventListener('mousemove', e => {
      const hover = butterflies && butterflies.some(b => {
        const dx = b.x - e.clientX, dy = b.y - e.clientY;
        return Math.sqrt(dx*dx+dy*dy) < b.size * 3.5;
      });
      cursor.style.transform = hover ? 'translate(-50%,-50%) scale(2)' : 'translate(-50%,-50%) scale(1)';
      cursor.style.background = hover ? '#ffe55c' : '#ff6eb4';
    });
    document.addEventListener('mousedown', () => { isClicking = true; });
    document.addEventListener('mouseup',   () => { isClicking = false; });

    // Touch support
    document.addEventListener('touchstart', e => {
      isClicking = true;
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
    });
    document.addEventListener('touchmove', e => {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
    });
    document.addEventListener('touchend', () => { isClicking = false; });

    class Butterfly {
      constructor() { this.reset(true); this.following = false; }
      reset(init = false) {
        this.x = Math.random() * canvas.width;
        this.y = init ? Math.random() * canvas.height : canvas.height + 60;
        this.size = Math.random() * 18 + 10;
        this.speed = Math.random() * 0.6 + 0.3;
        this.drift = (Math.random() - 0.5) * 0.8;
        this.flapSpeed = Math.random() * 0.08 + 0.04;
        this.flapAngle = Math.random() * Math.PI * 2;
        this.opacity = Math.random() * 0.5 + 0.3;
        this.colorPair = btColors[Math.floor(Math.random() * btColors.length)];
        this.angle = (Math.random() - 0.5) * 0.4;
        this.wobble = 0;
        this.wobbleSpeed = (Math.random() - 0.5) * 0.03;
        this.following = false;
      }

      isNearMouse() {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        return Math.sqrt(dx*dx + dy*dy) < this.size * 3.5;
      }

      update() {
        // Start following on click near butterfly
        if (isClicking && this.isNearMouse()) {
          this.following = true;
          this.opacity = Math.min(this.opacity + 0.02, 0.95);
          this.flapSpeed = 0.18;
          this.size = Math.min(this.size + 0.05, 30);
        }

        if (this.following) {
          // Smoothly chase cursor with slight lag
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          const chaseSpeed = Math.min(dist * 0.07, 8);
          if (dist > 5) {
            this.x += (dx / dist) * chaseSpeed;
            this.y += (dy / dist) * chaseSpeed;
            // Face direction of travel
            this.angle = Math.atan2(dy, dx) + Math.PI / 2;
          }
          this.flapAngle += this.flapSpeed;
          this.wobble += 0.05;
          // Release if click ends and mouse moves far away
          if (!isClicking && dist > 120) {
            this.following = false;
            this.flapSpeed = Math.random() * 0.08 + 0.04;
          }
        } else {
          // Normal floating behaviour
          this.flapAngle += this.flapSpeed;
          this.wobble += this.wobbleSpeed;
          this.x += this.drift + Math.sin(this.wobble) * 0.5;
          this.y -= this.speed;
          // Gradually restore angle
          this.angle *= 0.95;
          if (this.y < -80) this.reset();
        }
      }

      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle + (this.following ? 0 : Math.sin(this.wobble) * 0.15));
        ctx.globalAlpha = this.opacity;

        // Glow when following
        if (this.following) {
          ctx.shadowColor = this.colorPair[0];
          ctx.shadowBlur = 24;
        }

        const flapScale = Math.abs(Math.cos(this.flapAngle));
        const [c1, c2] = this.colorPair;
        const s = this.size;

        // Draw butterfly wings using bezier curves
        // Left top wing
        ctx.save();
        ctx.scale(-flapScale, 1);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-s*1.8, -s*1.2, -s*2.2, s*0.3, -s*0.3, s*0.5);
        ctx.closePath();
        const lgTop = ctx.createLinearGradient(-s*2, -s, 0, s*0.5);
        lgTop.addColorStop(0, c1);
        lgTop.addColorStop(1, c2 + 'aa');
        ctx.fillStyle = lgTop;
        ctx.fill();

        // Left bottom wing
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-s*1.2, s*0.5, -s*1.5, s*1.5, -s*0.2, s*0.8);
        ctx.closePath();
        const lgBot = ctx.createLinearGradient(-s*1.5, s*0.5, 0, s*1.5);
        lgBot.addColorStop(0, c2);
        lgBot.addColorStop(1, c1 + '88');
        ctx.fillStyle = lgBot;
        ctx.fill();
        ctx.restore();

        // Right top wing
        ctx.save();
        ctx.scale(flapScale, 1);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(s*1.8, -s*1.2, s*2.2, s*0.3, s*0.3, s*0.5);
        ctx.closePath();
        const rgTop = ctx.createLinearGradient(s*2, -s, 0, s*0.5);
        rgTop.addColorStop(0, c1);
        rgTop.addColorStop(1, c2 + 'aa');
        ctx.fillStyle = rgTop;
        ctx.fill();

        // Right bottom wing
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(s*1.2, s*0.5, s*1.5, s*1.5, s*0.2, s*0.8);
        ctx.closePath();
        const rgBot = ctx.createLinearGradient(s*1.5, s*0.5, 0, s*1.5);
        rgBot.addColorStop(0, c2);
        rgBot.addColorStop(1, c1 + '88');
        ctx.fillStyle = rgBot;
        ctx.fill();
        ctx.restore();

        // Body
        ctx.beginPath();
        ctx.ellipse(0, s*0.3, s*0.12, s*0.55, 0, 0, Math.PI*2);
        ctx.fillStyle = '#fff';
        ctx.globalAlpha = this.opacity * 0.9;
        ctx.fill();

        // Antennae
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.globalAlpha = this.opacity * 0.6;
        ctx.beginPath();
        ctx.moveTo(0, -s*0.1);
        ctx.quadraticCurveTo(-s*0.5, -s*1.0, -s*0.7, -s*1.3);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -s*0.1);
        ctx.quadraticCurveTo(s*0.5, -s*1.0, s*0.7, -s*1.3);
        ctx.stroke();

        // Antennae tips
        ctx.beginPath();
        ctx.arc(-s*0.7, -s*1.3, s*0.1, 0, Math.PI*2);
        ctx.fillStyle = c1;
        ctx.globalAlpha = this.opacity;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(s*0.7, -s*1.3, s*0.1, 0, Math.PI*2);
        ctx.fill();

        ctx.restore();
      }
    }

    const butterflies = Array.from({ length: 14 }, () => new Butterfly());

    function animateButterflies() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      butterflies.forEach(b => { b.update(); b.draw(); });
      requestAnimationFrame(animateButterflies);
    }
    animateButterflies();

    // IntersectionObserver for fade-in on scroll
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.style.animationPlayState = 'running';
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });

    document.querySelectorAll('.about-card, .social-card').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      obs.observe(el);
    });

    const scrollObserver = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.style.opacity = '1';
          e.target.style.transform = 'translateY(0)';
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.about-card, .social-card').forEach(el => scrollObserver.observe(el));

//scrollY < 100 → នៅ top → បង្ហាញ ↓ scroll down ↓ → click ចុះ
//scrollY >= 100 → scroll ហើយ → បង្ហាញ ↑ scroll up ↑ → click ឡើង

  function handleScrollHint(el) {
    const atTop = window.scrollY < 100;
    window.scrollBy({
      top: atTop ? window.innerHeight : -window.innerHeight,
      behavior: 'smooth'
    });
  }
  window.addEventListener('scroll', () => {
    const hints = document.querySelectorAll('scroll-toggle');
    hints.forEach(hint => {
      if (window.scrollY < 100) {
      hint.textContent = '↓ scroll down ↓';
    } else {
      hint.textContent = '↑ scroll up ↑';
    }
    });
    
  });
  