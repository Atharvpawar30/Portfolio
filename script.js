(() => {
  'use strict';

  /* =========================================================================
     1. Dark / Light Theme Toggle
     ========================================================================= */
  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('portfolio-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    htmlEl.setAttribute('data-theme', savedTheme);
  }

  themeToggleBtn?.addEventListener('click', () => {
    const current = htmlEl.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    htmlEl.setAttribute('data-theme', next);
    localStorage.setItem('portfolio-theme', next);
  });

  /* =========================================================================
     2. Mobile Navigation Drawer
     ========================================================================= */
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');

  mobileMenuBtn?.addEventListener('click', () => {
    const isOpen = mobileDrawer?.classList.toggle('open');
    mobileMenuBtn.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });

  mobileDrawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
      mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    });
  });

  /* =========================================================================
     3. Intellectual Neural Network Canvas Background
     ========================================================================= */
  const canvas = document.getElementById('neural-canvas');
  if (canvas instanceof HTMLCanvasElement) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      let width = (canvas.width = window.innerWidth);
      let height = (canvas.height = window.innerHeight);
      const isMobile = width < 768;
      const nodeCount = isMobile ? 28 : Math.min(Math.floor((width * height) / 24000), 58);
      const maxDist = isMobile ? 110 : 140;
      const mouse = { x: -9999, y: -9999, active: false };

      const nodes = Array.from({ length: nodeCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 1.1,
      }));

      window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      });

      if (!isMobile) {
        window.addEventListener('mousemove', (e) => {
          mouse.x = e.clientX;
          mouse.y = e.clientY;
          mouse.active = true;
        });
        window.addEventListener('mouseleave', () => {
          mouse.active = false;
        });
      }

      const renderMesh = () => {
        ctx.clearRect(0, 0, width, height);
        const styles = getComputedStyle(htmlEl);
        const lineRgb = styles.getPropertyValue('--canvas-line-rgb').trim() || '56, 189, 248';
        const nodeAlpha = parseFloat(styles.getPropertyValue('--canvas-node-opacity')) || 0.5;

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          if (mouse.active) {
            const dx = mouse.x - n.x;
            const dy = mouse.y - n.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 150 && dist > 8) {
              n.x += (dx / dist) * 0.22;
              n.y += (dy / dist) * 0.22;
            }
          }

          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const dist = Math.hypot(n.x - m.x, n.y - m.y);
            if (dist < maxDist) {
              const alpha = (1 - dist / maxDist) * 0.16;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.strokeStyle = `rgba(${lineRgb}, ${alpha})`;
              ctx.lineWidth = 0.85;
              ctx.stroke();
            }
          }

          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${lineRgb}, ${nodeAlpha})`;
          ctx.fill();
        }

        requestAnimationFrame(renderMesh);
      };

      renderMesh();
    }
  }

  /* =========================================================================
     4. Hero Typing Animation
     ========================================================================= */
  const typingEl = document.getElementById('typing-text');
  const phrases = [
    'B.E. AI & Data Science Student',
    'Python, SQL & ML Developer',
    'End-to-End AI Systems Builder',
  ];

  if (typingEl) {
    let phraseIdx = 0;
    let charIdx = phrases[0].length;
    let isDeleting = true;

    const tick = () => {
      const current = phrases[phraseIdx];
      if (isDeleting) {
        charIdx--;
      } else {
        charIdx++;
      }

      typingEl.textContent = current.slice(0, charIdx);

      let delay = isDeleting ? 40 : 75;
      if (!isDeleting && charIdx === current.length) {
        delay = 1800;
        isDeleting = true;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        delay = 300;
      }

      setTimeout(tick, delay);
    };

    setTimeout(tick, 1800);
  }

  /* =========================================================================
     5. Scroll Reveal & Animated Stats Counters
     ========================================================================= */
  const animateCounter = (el) => {
    const target = parseFloat(el.getAttribute('data-target') || '0');
    const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    const duration = 1100;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = target * eased;
      el.textContent = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toString();
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = decimals > 0 ? target.toFixed(decimals) : target.toString();
      }
    };

    requestAnimationFrame(step);
  };

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('.counter').forEach((counter) => {
          if (!counter.dataset.animated) {
            counter.dataset.animated = 'true';
            animateCounter(counter);
          }
        });
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14 }
  );

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  /* =========================================================================
     6. Project Filter Tabs
     ========================================================================= */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');

      projectCards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  /* =========================================================================
     7. Interactive Project Details Modal
     ========================================================================= */
  const PROJECT_DETAILS = {
    d2d: {
      category: 'AI & LLM',
      title: 'AI-Driven Intelligent Database Construction (D2D)',
      problem:
        'Organizations receive heterogeneous unstructured files (scanned PDFs, images, text) that require manual schema design and ETL scripting before querying.',
      approach:
        'Built an end-to-end pipeline combining PaddleOCR for document extraction, LLM-based structured schema inference, SQLAlchemy validation, and storage across SQLite, PostgreSQL, and ChromaDB.',
      impact:
        'Automates schema generation and database population from raw unstructured inputs without predefined templates.',
      tech: ['PaddleOCR', 'LLM Schema Gen', 'Python', 'SQLAlchemy', 'PostgreSQL', 'SQLite', 'ChromaDB'],
    },
    churn: {
      category: 'Data Science',
      title: 'Customer Churn Prediction & Analytics Platform',
      problem:
        'Business teams need a unified way to upload customer records, score churn probability, and explore retention drivers without writing code.',
      approach:
        'Engineered a FastAPI + Scikit-learn backend with Pandas preprocessing, Supabase user authentication, and an interactive Streamlit analytics dashboard supporting batch CSV scoring.',
      impact:
        'Delivers real-time churn risk scoring and actionable retention insights through a clean self-service interface.',
      tech: ['Python', 'FastAPI', 'Streamlit', 'SQL', 'Pandas', 'Scikit-learn', 'Supabase'],
    },
    curetrack: {
      category: 'Data Science',
      title: 'CureTrack Analysis',
      problem:
        'Hospital administrators lack clear visibility into treatment outcomes and cure-rate trends across departments.',
      approach:
        'Developed a Python-based analytics and machine learning workflow paired with interactive dashboards to track patient treatment metrics and cure rates.',
      impact:
        'Surfaces treatment efficacy patterns and supports data-informed healthcare operations.',
      tech: ['Python', 'Data Analytics', 'Machine Learning', 'Interactive Dashboards'],
    },
    'college-nav': {
      category: 'Web Apps',
      title: 'College Navigator',
      problem:
        'Students appearing for MHT-CET spend hours manually cross-referencing cutoff lists to shortlist engineering colleges.',
      approach:
        'Created a lightweight, responsive web application in HTML, CSS, and Vanilla JavaScript backed by structured JSON college records for instant score-based filtering.',
      impact:
        'Helps prospective engineering students quickly discover matching Maharashtra colleges based on their MHT-CET scores.',
      tech: ['HTML', 'CSS', 'JavaScript', 'JSON'],
    },
  };

  const modal = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalProblem = document.getElementById('modal-problem');
  const modalApproach = document.getElementById('modal-approach');
  const modalImpact = document.getElementById('modal-impact');
  const modalTech = document.getElementById('modal-tech');
  const modalLiveLink = document.getElementById('modal-live-link');
  const modalRepoLink = document.getElementById('modal-repo-link');

  const closeModal = () => {
    modal?.classList.remove('open');
    modal?.setAttribute('aria-hidden', 'true');
  };

  document.querySelectorAll('.view-details-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-project');
      const data = id ? PROJECT_DETAILS[id] : null;
      const card = btn.closest('.project-card');
      if (!data || !modal) return;

      if (modalCategory) modalCategory.textContent = data.category;
      if (modalTitle) modalTitle.textContent = data.title;
      if (modalProblem) modalProblem.textContent = data.problem;
      if (modalApproach) modalApproach.textContent = data.approach;
      if (modalImpact) modalImpact.textContent = data.impact;

      if (modalTech) {
        modalTech.innerHTML = '';
        data.tech.forEach((t) => {
          const span = document.createElement('span');
          span.className = 'pill';
          span.textContent = t;
          modalTech.appendChild(span);
        });
      }

      const cardLinks = card?.querySelectorAll('.project-actions a');
      if (cardLinks && cardLinks.length >= 2) {
        modalLiveLink?.setAttribute('href', cardLinks[0].getAttribute('href') || '#');
        modalRepoLink?.setAttribute('href', cardLinks[1].getAttribute('href') || '#');
      }

      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    });
  });

  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('open')) closeModal();
  });

  /* =========================================================================
     8. Copy Email + Toast Notification
     ========================================================================= */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const toast = document.getElementById('toast');

  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
  };

  copyEmailBtn?.addEventListener('click', async () => {
    const email = 'atharv.pawar.ds@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      showToast('Copied!');
    } catch {
      showToast(email);
    }
  });
})();
