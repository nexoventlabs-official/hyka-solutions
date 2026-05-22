/* ----------------------------------------------------
   HYKA SOLUTIONS - INTERACTIVE CORE LOGIC (SPA)
   ---------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. CORE SPA HASH-ROUTING ---
    const mainContent = document.getElementById('main-content');
    const overlayPane = document.getElementById('dynamic-overlay-pane');
    const privacyContent = document.getElementById('privacy-content');
    const termsContent = document.getElementById('terms-content');
    const closeOverlayBtn = document.getElementById('overlay-close-btn');
    const navLinks = document.querySelectorAll('.nav-link');
    const mainHeader = document.getElementById('main-header');

    // Section links scrolling & router handling
    function handleRouting() {
        const hash = window.location.hash || '#home';
        
        // Hide overlays by default
        overlayPane.classList.remove('active');
        document.body.style.overflow = 'auto'; // Re-enable scroll

        // Active class management on nav items
        navLinks.forEach(link => {
            if (link.getAttribute('href') === hash) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });

        if (hash === '#privacy' || hash === '#terms') {
            // Freeze body scroll, display overlay
            document.body.style.overflow = 'hidden';
            overlayPane.classList.add('active');
            
            if (hash === '#privacy') {
                privacyContent.classList.remove('hide');
                termsContent.classList.add('hide');
            } else {
                termsContent.classList.remove('hide');
                privacyContent.classList.add('hide');
            }
            
            // Scroll overlay to top
            overlayPane.scrollTo({ top: 0, behavior: 'instant' });
        } else {
            // Regular section scrolling inside SPA
            const targetSection = document.querySelector(hash);
            if (targetSection) {
                // Determine target scroll position considering the fixed header height
                const headerHeight = mainHeader.offsetHeight;
                const targetOffset = targetSection.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetOffset,
                    behavior: 'smooth'
                });
            }
        }
    }

    // Trigger router check on hash change or direct URL page load
    window.addEventListener('hashchange', handleRouting);
    
    // Smooth scroll support for relative hrefs
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetHash = this.getAttribute('href');
            
            // Allow hashchange event to trigger navigation naturally
            // If they click on current hash, manually invoke routing to ensure action
            if (window.location.hash === targetHash) {
                e.preventDefault();
                handleRouting();
            }
            
            // Close mobile menu if active
            const navMenu = document.getElementById('nav-menu');
            const menuToggle = document.getElementById('mobile-menu-toggle');
            if (navMenu.classList.contains('mobile-active')) {
                navMenu.classList.remove('mobile-active');
                menuToggle.classList.remove('active');
            }
        });
    });

    // Close Overlay Button
    closeOverlayBtn.addEventListener('click', () => {
        // Go back in history or fall back to Home
        if (window.history.length > 1) {
            window.history.back();
        } else {
            window.location.hash = '#home';
        }
    });

    // Run router setup on load
    // Timeout handles initial coordinate layout computations
    setTimeout(handleRouting, 150);


    // --- 2. HEADER SCROLL EFFECT ---
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            mainHeader.classList.add('scrolled');
        } else {
            mainHeader.classList.remove('scrolled');
        }

        // Highlight navigation links dynamically on scroll
        const scrollPosition = window.scrollY + 120; // offset
        const sections = document.querySelectorAll('.page-section');
        
        // Only verify main sections if overlay not active
        if (!overlayPane.classList.contains('active')) {
            sections.forEach(section => {
                const top = section.offsetTop;
                const height = section.offsetHeight;
                const id = section.getAttribute('id');
                
                if (scrollPosition >= top && scrollPosition < top + height) {
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${id}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        }
    });


    // --- 3. MOBILE MENU TOGGLE ---
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');

    mobileMenuToggle.addEventListener('click', () => {
        mobileMenuToggle.classList.toggle('active');
        navMenu.classList.toggle('mobile-active');
        
        // Stop background body scrolling when menu is active on mobile
        if (navMenu.classList.contains('mobile-active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
    });


    // --- 4. INTERACTIVE PARTICLES BACKGROUND ---
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    
    let particles = [];
    const maxParticles = 60;
    
    const mouse = {
        x: null,
        y: null,
        radius: 120
    };

    // Track mouse coordinates on window
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Resize canvas dynamically
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Particle blueprint class
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 1;
            this.speedX = Math.random() * 0.4 - 0.2;
            this.speedY = Math.random() * 0.4 - 0.2;
            this.color = Math.random() > 0.5 ? 'rgba(0, 242, 254, 0.4)' : 'rgba(155, 81, 224, 0.4)';
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;

            // Bounce off borders
            if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
            if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;

            // Interactive attraction to cursor
            if (mouse.x !== null && mouse.y !== null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);
                if (distance < mouse.radius) {
                    const force = (mouse.radius - distance) / mouse.radius;
                    this.x -= dx * force * 0.03;
                    this.y -= dy * force * 0.03;
                }
            }
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Populate particles set
    function initParticles() {
        particles = [];
        for (let i = 0; i < maxParticles; i++) {
            particles.push(new Particle());
        }
    }
    initParticles();

    // Render connection segments
    function drawConnections() {
        for (let a = 0; a < particles.length; a++) {
            for (let b = a; b < particles.length; b++) {
                let dx = particles[a].x - particles[b].x;
                let dy = particles[a].y - particles[b].y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 110) {
                    // Compute line opacity based on connection length
                    let alpha = (110 - distance) / 110 * 0.12;
                    ctx.strokeStyle = `rgba(155, 81, 224, ${alpha})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(particles[b].x, particles[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    // Infinite animation loop
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        
        drawConnections();
        requestAnimationFrame(animateParticles);
    }
    animateParticles();


    // --- 5. SCROLL REVEAL ANIMATIONS (INTERSECTION OBSERVER) ---
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));


    // --- 6. ABOUT STATS COUNTER ANIMATION ---
    const statsSection = document.querySelector('.about-stats');
    const statNumbers = document.querySelectorAll('.stat-number');
    let hasCounted = false;

    function startCounting() {
        statNumbers.forEach(num => {
            const target = parseFloat(num.getAttribute('data-target'));
            let current = 0;
            const duration = 2000; // ms
            const stepTime = 16; // ms (~60fps)
            const increment = target / (duration / stepTime);

            const counter = setInterval(() => {
                current += increment;
                if (current >= target) {
                    num.textContent = target;
                    clearInterval(counter);
                } else {
                    num.textContent = Math.floor(current);
                }
            }, stepTime);
        });
    }

    // Use intersection observer to detect stats section entrance
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !hasCounted) {
                startCounting();
                hasCounted = true;
            }
        });
    }, { threshold: 0.5 });

    if (statsSection) {
        statsObserver.observe(statsSection);
    }


    // --- 7. CONSULTATION FORM VALIDATION & DYNAMIC SUBMISSION ---
    const form = document.getElementById('consultation-form');
    const formSubmitBtn = document.getElementById('form-submit-btn');
    const btnText = formSubmitBtn.querySelector('.btn-text');
    const spinner = formSubmitBtn.querySelector('.spinner');
    
    const successOverlay = document.getElementById('success-notification');
    const successCloseBtn = document.getElementById('success-close-btn');
    const successEmailDisplay = document.getElementById('success-email-display');

    // Utility validation helpers
    function validateEmail(email) {
        const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return regex.test(email);
    }

    function checkField(input) {
        const parent = input.parentElement;
        let isValid = true;

        if (input.tagName === 'SELECT') {
            if (input.value === '') {
                isValid = false;
            }
        } else {
            if (input.value.trim() === '') {
                isValid = false;
            }
        }

        if (input.type === 'email' && input.value.trim() !== '') {
            isValid = validateEmail(input.value.trim());
        }

        if (!isValid) {
            parent.classList.add('invalid');
        } else {
            parent.classList.remove('invalid');
        }

        return isValid;
    }

    // Dynamic field validation on loss of focus or type-ins
    const formInputs = form.querySelectorAll('input, textarea, select');
    formInputs.forEach(input => {
        input.addEventListener('blur', () => checkField(input));
        input.addEventListener('input', () => {
            const parent = input.parentElement;
            if (parent.classList.contains('invalid')) {
                checkField(input);
            }
        });
    });

    // Form Submit Event Scoping
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let isFormValid = true;
        formInputs.forEach(input => {
            const isFieldValid = checkField(input);
            if (!isFieldValid) {
                isFormValid = false;
            }
        });

        if (isFormValid) {
            // Simulate API transmission delay with animations
            formSubmitBtn.disabled = true;
            btnText.classList.add('hide');
            spinner.classList.remove('hide');

            setTimeout(() => {
                // Complete simulation, show modal overlay
                const userEmail = document.getElementById('form-email').value;
                successEmailDisplay.textContent = userEmail;
                
                successOverlay.classList.remove('hide');
                document.body.style.overflow = 'hidden'; // Freeze body scroll

                // Reset parameters
                form.reset();
                formInputs.forEach(input => {
                    input.parentElement.classList.remove('invalid');
                });
                
                formSubmitBtn.disabled = false;
                btnText.classList.remove('hide');
                spinner.classList.add('hide');
            }, 1800);
        }
    });

    // Close success overlay popup
    successCloseBtn.addEventListener('click', () => {
        successOverlay.classList.add('hide');
        document.body.style.overflow = 'auto'; // Restore scroll
    });

});
