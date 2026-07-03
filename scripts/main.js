document.addEventListener('DOMContentLoaded', () => {

  // 1. INITIALIZE LUCIDE ICONS
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // 2. SMOOTH SCROLLING (LENIS)
  let lenis;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      smoothTouch: false
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // 2b. Coordinate navigation link clicks (Lenis + fallback smooth scrolling)
  document.querySelectorAll('.nav-link, .dropdown-item, .scroll-down-indicator, .btn-nav-cta, a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      if (this.getAttribute('target') === '_blank') {
        return;
      }
      const href = this.getAttribute('href');
      if (href && href.startsWith('#') && href !== '#') {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          if (typeof lenis !== 'undefined' && lenis) {
            lenis.scrollTo(target, { offset: -80 });
          } else {
            // Fallback standard smooth scroll
            const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({
              top: targetPosition,
              behavior: 'smooth'
            });
          }
          
          // Close mobile menu if open
          const navMenu = document.getElementById('nav-menu');
          if (navMenu && navMenu.classList.contains('open')) {
            navMenu.classList.remove('open');
            const icon = document.querySelector('#menu-toggle i');
            if (icon && typeof lucide !== 'undefined') {
              icon.setAttribute('data-lucide', 'menu');
              lucide.createIcons();
            }
          }
        }
      }
    });
  });

  // 3. HEADER SCROLL EFFECT & PROGRESS BAR
  const header = document.getElementById('site-header');
  const scrollProgress = document.getElementById('scroll-progress');
  
  window.addEventListener('scroll', () => {
    // Header shadow & background transition
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Scroll progress bar width calculation
    const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (windowHeight > 0) {
      const scrollPercent = (window.scrollY / windowHeight) * 100;
      scrollProgress.style.width = scrollPercent + '%';
    }
  });

  // 4. MOBILE MENU TOGGLE
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      const isOpen = navMenu.classList.contains('open');
      menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      const icon = menuToggle.querySelector('i');
      if (icon) {
        icon.setAttribute('data-lucide', isOpen ? 'x' : 'menu');
        if (typeof lucide !== 'undefined') {
          lucide.createIcons();
        }
      }
    });
  }

  // 4b. NAV DROPDOWN TOGGLE (FOR MOBILE)
  const dropdownToggle = document.querySelector('.dropdown-toggle');
  if (dropdownToggle) {
    dropdownToggle.addEventListener('click', (e) => {
      e.preventDefault();
      if (window.innerWidth <= 1024) {
        const parent = dropdownToggle.closest('.nav-dropdown');
        if (parent) {
          parent.classList.toggle('active');
        }
      }
    });
  }

  // 5. HERO SLIDER CAROUSEL
  const slides = document.querySelectorAll('#hero-slider .slide');
  const indicators = document.querySelectorAll('.slider-indicators .indicator');
  const prevBtn = document.getElementById('prev-slide');
  const nextBtn = document.getElementById('next-slide');
  let currentSlide = 0;
  let slideInterval;
  const slideDuration = 6000;

  function showSlide(index) {
    slides[currentSlide].classList.remove('active');
    indicators[currentSlide].classList.remove('active');
    
    currentSlide = (index + slides.length) % slides.length;
    
    slides[currentSlide].classList.add('active');
    indicators[currentSlide].classList.add('active');
  }

  function startSlideShow() {
    stopSlideShow();
    slideInterval = setInterval(() => {
      showSlide(currentSlide + 1);
    }, slideDuration);
  }

  function stopSlideShow() {
    if (slideInterval) {
      clearInterval(slideInterval);
    }
  }

  if (slides.length > 0) {
    startSlideShow();

    // Arrows Clicks
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        showSlide(currentSlide - 1);
        startSlideShow();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        showSlide(currentSlide + 1);
        startSlideShow();
      });
    }

    // Dot Indicators Click
    indicators.forEach((ind, idx) => {
      ind.addEventListener('click', () => {
        showSlide(idx);
        startSlideShow();
      });
    });
  }

  // 6. SCROLL REVEAL (GSAP STYLE) WITH INTERSECTION OBSERVER
  const scrollElements = document.querySelectorAll('.scroll-reveal');
  
  const elementObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Trigger stats count up if about section is revealed
        if (entry.target.id === 'about') {
          triggerStatsCounter();
        }
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  scrollElements.forEach(el => {
    elementObserver.observe(el);
  });

  // 7. STATS COUNT UP ANIMATION
  let statsTriggered = false;
  function triggerStatsCounter() {
    if (statsTriggered) return;
    statsTriggered = true;
    
    const counters = document.querySelectorAll('.stat-num');
    counters.forEach(counter => {
      const target = +counter.getAttribute('data-val');
      const duration = 2000; // 2 seconds
      const stepTime = Math.max(Math.floor(duration / target), 15);
      let current = 0;
      
      const timer = setInterval(() => {
        current += Math.ceil(target / (duration / stepTime));
        if (current >= target) {
          counter.textContent = target;
          clearInterval(timer);
        } else {
          counter.textContent = current;
        }
      }, stepTime);
    });
  }

  // 8. CAPABILITIES TABS
  const tabButtons = document.querySelectorAll('#capabilities-tabs .tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.getAttribute('data-tab');
      
      // Deactivate current active states
      tabButtons.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => {
        p.classList.remove('active');
        p.style.display = 'none';
      });

      // Activate clicked tab
      btn.classList.add('active');
      const targetPanel = document.getElementById(`tab-${tabName}`);
      if (targetPanel) {
        targetPanel.style.display = 'block';
        // Allow browser reflow, then apply animation
        setTimeout(() => {
          targetPanel.classList.add('active');
        }, 20);
      }
    });
  });

  // 9. LIVE SCADA SIMULATOR & TELEMETRY
  let scanActive = true;
  let activeAlertsCount = 0;
  let telemetryInterval;
  let logInterval;
  
  const workersEl = document.getElementById('telemetry-workers');
  // Removed static `gasEl` text node to support the new Chart.js Canvas
  const alertsEl = document.getElementById('telemetry-alerts');
  const voltageEl = document.getElementById('telemetry-voltage');
  const statusIndicator = document.getElementById('system-status-indicator');
  
  const btnSimulateHazard = document.getElementById('btn-simulate-hazard');
  const btnAckAlert = document.getElementById('btn-ack-alert');
  const btnToggleScan = document.getElementById('btn-toggle-scan');
  const eventLogList = document.getElementById('event-log-list');
  const hazardNotification = document.getElementById('hazard-notification');
  const workerAhmed = document.querySelector('.worker-node.w-3'); // Ahmed Khan node
  const tooltip = document.getElementById('node-info-tooltip');

  // Simulated Log entry templates
  const logTemplates = [
    "GW-101: Heartbeat packet received from wearer tag #09.",
    "HV-01: Switched capacitor line voltage auto-adjusted to 13.81 kV.",
    "GW-102: Worker coordinates updated for Ash Shati Grid B.",
    "PPS: Intrinsic safety diagnostic test: PASSED.",
    "PLC-4: Conveyor speed synchronizing with main SCADA line.",
    "GW-101: Worker Ahmed Khan (W-23) checked in at Substation Room.",
    "HMI-02: Operator manual log backup complete.",
    "PPS: Lone worker accelerometer check: OK.",
    "HV-Substation: Safety cooling unit fan feedback normal."
  ];

  function addLogEntry(text, type = 'info') {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.innerHTML = `<span class="log-time">[${time}]</span> ${text}`;
    eventLogList.appendChild(entry);
    
    // Auto-scroll to bottom
    eventLogList.scrollTop = eventLogList.scrollHeight;
    
    // Maintain maximum entries (20)
    while (eventLogList.children.length > 20) {
      eventLogList.removeChild(eventLogList.firstChild);
    }
  }

  // Telemetry fluctuation simulator
  function startTelemetry() {
    telemetryInterval = setInterval(() => {
      if (!scanActive || activeAlertsCount > 0) return;

      // Fluctuating Workers
      const workers = Math.floor(40 + Math.random() * 5);
      workersEl.textContent = workers;

      // Update Chart.js Gas level
      const newGas = (12 + Math.random() * 3).toFixed(1);
      if (typeof gasChart !== 'undefined') {
        gasChart.data.labels.push(''); // Add blank label
        gasChart.data.datasets[0].data.push(newGas); // Add gas data
        if (gasChart.data.labels.length > 20) { // Keep rolling window of 20
          gasChart.data.labels.shift();
          gasChart.data.datasets[0].data.shift();
        }
        gasChart.update('none'); // Update without animation for raw feeling
      }

      // Fluctuating Voltage
      const voltage = (13.75 + Math.random() * 0.1).toFixed(2);
      voltageEl.textContent = `${voltage} kV`;
    }, 1500);

    logInterval = setInterval(() => {
      if (!scanActive || activeAlertsCount > 0) return;
      const randomLog = logTemplates[Math.floor(Math.random() * logTemplates.length)];
      addLogEntry(randomLog, 'info');
    }, 4500);
  }

  // Chart Initialize
  let gasChart;
  const ctx = document.getElementById('gasChart');
  if (ctx && typeof Chart !== 'undefined') {
    Chart.defaults.color = 'rgba(100, 116, 139, 0.8)';
    gasChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: new Array(20).fill(''),
        datasets: [{
          label: 'PPM',
          data: new Array(20).fill(14),
          borderColor: '#d97706', // Brand Gold indicator
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.4,
          fill: true,
          backgroundColor: 'rgba(217, 119, 6, 0.05)'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 0 },
        scales: {
          x: { display: false },
          y: { display: false, min: 10, max: 20 }
        },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false }
        },
        layout: { padding: 0 }
      }
    });
  }

  if (workersEl) {
    startTelemetry();
  }

  // Action Buttons Controllers
  if (btnToggleScan) {
    btnToggleScan.addEventListener('click', () => {
      scanActive = !scanActive;
      
      if (scanActive) {
        btnToggleScan.innerHTML = `<i data-lucide="refresh-cw"></i> Pause Telemetry Scan`;
        statusIndicator.className = "system-status connected";
        statusIndicator.innerHTML = `<span class="status-pulse"></span> SYSTEM ONLINE`;
        addLogEntry("Telemetry scan resumed by supervisor.", "system");
      } else {
        btnToggleScan.innerHTML = `<i data-lucide="play"></i> Resume Telemetry Scan`;
        statusIndicator.className = "system-status scanning";
        statusIndicator.innerHTML = `<span class="status-pulse"></span> SCAN PAUSED`;
        addLogEntry("Telemetry scan suspended by supervisor.", "warning");
      }
      
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    });
  }

  // Trigger Hazard Simulator
  if (btnSimulateHazard) {
    btnSimulateHazard.addEventListener('click', () => {
      activeAlertsCount = 1;
      alertsEl.textContent = activeAlertsCount;
      alertsEl.classList.add('alert-active-val');

      // Change system status
      statusIndicator.className = "system-status alarm";
      statusIndicator.innerHTML = `<span class="status-pulse"></span> CRITICAL ALARM`;

      // Trigger node red color in grid map
      if (workerAhmed) {
        workerAhmed.classList.add('hazard-state');
      }

      // Append critical logs
      addLogEntry("CRITICAL: Gas Threshold Exceeded - Substation Zone B!", "critical");
      addLogEntry("PPS Alert: Alarm triggered on Tag #W-23 (Ahmed Khan). Sensor reading: 55 PPM.", "critical");
      addLogEntry("PLC Action: Activating ventilation fans (Substation Room B). Autocutoff active.", "warning");

      // Show Overlay screen
      if (hazardNotification) {
        hazardNotification.classList.add('active');
      }

      // Enable Ack button
      if (btnAckAlert) {
        btnAckAlert.classList.remove('disabled');
      }
    });
  }

  // Acknowledge Alert click
  if (btnAckAlert) {
    btnAckAlert.addEventListener('click', () => {
      if (activeAlertsCount === 0) return;

      activeAlertsCount = 0;
      alertsEl.textContent = activeAlertsCount;
      alertsEl.classList.remove('alert-active-val');

      // Clear alerts status
      statusIndicator.className = "system-status connected";
      statusIndicator.innerHTML = `<span class="status-pulse"></span> SYSTEM ONLINE`;

      // Revert node red color in map
      if (workerAhmed) {
        workerAhmed.classList.remove('hazard-state');
      }

      // Hide Overlay screen
      if (hazardNotification) {
        hazardNotification.classList.remove('active');
      }

      // Append logs
      addLogEntry("ALARM ACKNOWLEDGED: Gas threshold recovery confirmed.", "system");
      addLogEntry("System Status restored to normal. Ventilation system reset.", "info");

      // Disable Ack button
      btnAckAlert.classList.add('disabled');
    });
  }

  // Interactive Worker Nodes Hover Telemetry
  const workerNodes = document.querySelectorAll('.worker-node');
  
  workerNodes.forEach(node => {
    // Custom database statistics for hover
    const workerName = node.getAttribute('data-worker');
    const workerId = node.getAttribute('data-id');
    
    node.addEventListener('mouseenter', (e) => {
      // Calculate node positions relative to parent container
      const containerRect = node.offsetParent.getBoundingClientRect();
      const nodeLeft = node.offsetLeft;
      const nodeTop = node.offsetTop;

      // Determine worker specific data based on status
      const isHazard = node.classList.contains('hazard-state');
      const gasLevel = isHazard ? "55 PPM" : (12 + Math.random() * 4).toFixed(1) + " PPM";
      const temperature = isHazard ? "38.2°C" : (36.4 + Math.random() * 0.8).toFixed(1) + "°C";
      const battery = isHazard ? "88%" : "94%";

      tooltip.innerHTML = `
        <strong>${workerName} (${workerId})</strong><br>
        <span style="color: ${isHazard ? 'var(--accent-red)' : 'var(--accent-emerald)'}">Status: ${isHazard ? 'CRITICAL GAS EXPOSURE' : 'Normal'}</span><br>
        Gas: ${gasLevel} | Temp: ${temperature} | Battery: ${battery}
      `;
      tooltip.style.borderLeft = `3px solid ${isHazard ? 'var(--accent-red)' : 'var(--accent-emerald)'}`;
    });

    node.addEventListener('mouseleave', () => {
      // Restore general info tips
      tooltip.innerHTML = `<i data-lucide="info"></i> Hover over a green worker dot to view personnel telemetry details.`;
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
      tooltip.style.borderLeft = "none";
    });
  });

  // 10. BACK TO TOP BUTTON
  const btnBackToTop = document.getElementById('btn-back-to-top');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      btnBackToTop.classList.add('show');
    } else {
      btnBackToTop.classList.remove('show');
    }
  });

  if (btnBackToTop) {
    btnBackToTop.addEventListener('click', () => {
      if (typeof lenis !== 'undefined') {
        lenis.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // 11. CONTACT & NEWSLETTER FORMS (SIMULATED SUBMISSIONS)
  const contactForm = document.getElementById('contact-form');
  const newsletterForm = document.getElementById('newsletter-form');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const submitBtn = document.getElementById('btn-submit-form');
      const originalText = submitBtn.innerHTML;
      
      // Simulate sending state
      submitBtn.innerHTML = `Sending... <span class="status-pulse"></span>`;
      submitBtn.disabled = true;

      setTimeout(() => {
        // Success alert inside the card
        const formCard = document.querySelector('.contact-form-card');
        formCard.innerHTML = `
          <div class="success-message-wrap" style="text-align: center; padding: 2rem 0; display: flex; flex-direction: column; align-items: center; gap: 1.5rem;">
            <div style="width: 64px; height: 64px; border-radius: 50%; background-color: rgba(var(--status-success-rgb), 0.08); border: 2px solid var(--status-success); color: var(--status-success); display: flex; align-items: center; justify-content: center;">
              <i data-lucide="check-circle" style="width: 32px; height: 32px;"></i>
            </div>
            <h3 style="font-size: 1.5rem; color: var(--status-success);">Message Sent Successfully!</h3>
            <p style="color: var(--text-secondary); max-width: 360px;">Thank you for contacting Aixionis. Our regional engineering team will review your project description and follow up within 24 hours.</p>
            <button class="btn btn-secondary" onclick="window.location.reload();">Send Another Message</button>
          </div>
        `;
        if (typeof lucide !== 'undefined') {
          lucide.createIcons();
        }
      }, 1500);
    });
  }

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      const email = input.value;

      // Simulate newsletter sign up
      newsletterForm.innerHTML = `
        <div style="color: var(--accent-cyan); font-family: var(--font-heading); font-size: 0.9rem; font-weight: 600; padding: 0.75rem 0;">
          <i data-lucide="check" style="width: 16px; height: 16px; display: inline-block; vertical-align: middle; margin-right: 0.25rem;"></i> Subscribed! Thank you.
        </div>
      `;
      
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    });
  }

  // 12. SCROLL TO HASH ON PAGE LOAD (FOR NEW PAGE LINKS)
  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target && typeof lenis !== 'undefined') {
      setTimeout(() => {
        lenis.scrollTo(target, { offset: -80 });
      }, 500);
    }
  }

  // 13. PREMIUM 3D TILT EFFECT FOR COMPONENT CARDS
  const tiltCards = document.querySelectorAll('.glass-card, .tel-card, .pps-flow-step');
  
  tiltCards.forEach(card => {
    // Add smooth transition for resetting
    card.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // x position within the element.
      const y = e.clientY - rect.top;  // y position within the element.
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      // Calculate rotation (max 6 degrees for subtlety)
      const rotateX = ((y - centerY) / centerY) * -6; 
      const rotateY = ((x - centerX) / centerX) * 6;
      
      // Remove transition quickly while moving so it tracks mouse perfectly
      card.style.transition = 'none';
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
      // Re-add smooth transition for snap-back
      card.style.transition = 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    });
  });

  // 12. TYPEWRITER EFFECT FOR SECTION TAGS
  const sectionTags = document.querySelectorAll('.section-tag');
  
  if (sectionTags.length > 0 && typeof IntersectionObserver !== 'undefined') {
    const typeWriterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const tag = entry.target;
          const textSpan = tag.querySelector('.typewriter-text');
          
          if (textSpan && !tag.classList.contains('typed')) {
            const fullText = textSpan.getAttribute('data-text');
            textSpan.textContent = ''; // clear initial buffer
            
            tag.classList.add('typing'); 
            tag.classList.add('typed'); // Lock so it only runs once
            
            let charIndex = 0;
            const typeInterval = setInterval(() => {
              textSpan.textContent += fullText.charAt(charIndex);
              charIndex++;
              
              if (charIndex >= fullText.length) {
                clearInterval(typeInterval);
                // Leave the blinking cursor for a split second after finishing, then vanish
                setTimeout(() => {
                  tag.classList.remove('typing');
                }, 1200); 
              }
            }, 65); // Typing speed per character
          }
        }
      });
    }, { threshold: 0.15 });

    sectionTags.forEach(tag => {
      // Isolate the raw text node securely without disrupting the icon
      let textContent = '';
      let textNode = null;
      
      tag.childNodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0) {
          textContent = node.textContent.trim();
          textNode = node;
        }
      });
      
      if (textNode) {
        tag.removeChild(textNode);
        const span = document.createElement('span');
        span.className = 'typewriter-text';
        // Add a leading space if the original text node had one, to keep icon spacing
        span.setAttribute('data-text', ' ' + textContent);
        span.textContent = '';
        tag.appendChild(span);
        
        typeWriterObserver.observe(tag);
      }
    });
  }

});
