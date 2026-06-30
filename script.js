/* ============================================
   SIRAJ PORTFOLIO — MOTION ENGINE v2
   Displacement grid, spotlight, scroll reveals
   ============================================ */

// ─── Interactive Displacement Grid ───
(function initGrid() {
    const canvas = document.getElementById('grid-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Grid config
    const SPACING = 55;
    const MOUSE_RADIUS = 160;
    const PUSH_FORCE = 45;
    const SPRING = 0.04;
    const DAMPING = 0.88;
    const LINE_ALPHA_BASE = 0.05;
    const DOT_ALPHA = 0.1;
    const DOT_SIZE = 1.0;

    let cols, rows, points;
    let mouse = { x: -9999, y: -9999 };
    let time = 0;
    const dpr = window.devicePixelRatio || 1;

    class GridPoint {
        constructor(x, y) {
            this.ox = x;   // original x
            this.oy = y;   // original y
            this.x = x;
            this.y = y;
            this.vx = 0;
            this.vy = 0;
        }

        update(time) {
            // Wave targets: smooth flowing sine waves in x and y coordinates
            const waveX = Math.sin(time + this.oy * 0.005) * 15;
            const waveY = Math.cos(time + this.ox * 0.005) * 15;

            const targetX = this.ox + waveX;
            const targetY = this.oy + waveY;

            // Distance from mouse
            const dx = this.x - mouse.x;
            const dy = this.y - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Push away from mouse
            if (dist < MOUSE_RADIUS && dist > 0) {
                const force = (1 - dist / MOUSE_RADIUS) * PUSH_FORCE;
                const angle = Math.atan2(dy, dx);
                this.vx += Math.cos(angle) * force * 0.15;
                this.vy += Math.sin(angle) * force * 0.15;
            }

            // Spring back to wave target position
            const springX = (targetX - this.x) * SPRING;
            const springY = (targetY - this.y) * SPRING;
            this.vx += springX;
            this.vy += springY;

            // Apply damping
            this.vx *= DAMPING;
            this.vy *= DAMPING;

            // Update position
            this.x += this.vx;
            this.y += this.vy;
        }
    }

    function init() {
        const width = window.innerWidth;
        const height = window.innerHeight;

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        ctx.resetTransform();
        ctx.scale(dpr, dpr);

        // Pad the edges with extra spacing
        cols = Math.ceil(width / SPACING) + 6;
        rows = Math.ceil(height / SPACING) + 6;

        const offsetX = -3 * SPACING;
        const offsetY = -3 * SPACING;

        points = [];
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                points.push(new GridPoint(
                    offsetX + col * SPACING,
                    offsetY + row * SPACING
                ));
            }
        }
    }

    function getPoint(col, row) {
        if (col < 0 || col >= cols || row < 0 || row >= rows) return null;
        return points[row * cols + col];
    }

    function draw() {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        time += 0.012; // wave speed factor

        // Update all points
        for (let i = 0; i < points.length; i++) {
            points[i].update(time);
        }

        // Draw lines
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const p = getPoint(col, row);
                if (!p) continue;

                // Calculate displacement for color intensity
                const dispX = p.x - p.ox;
                const dispY = p.y - p.oy;
                const disp = Math.sqrt(dispX * dispX + dispY * dispY);
                const intensity = Math.min(disp / 30, 1);

                // Reverse Horizontal fade factor (Left is full glow, Right fades to dark/subtle)
                const fadeFactor = Math.pow(1 - (p.x / window.innerWidth), 1.5);

                // Diagonal connection 1: Bottom-Right (col + 1, row + 1)
                const diag1 = getPoint(col + 1, row + 1);
                if (diag1) {
                    const dDisp = Math.sqrt((diag1.x - diag1.ox) ** 2 + (diag1.y - diag1.oy) ** 2);
                    const lineIntensity = Math.max(intensity, Math.min(dDisp / 30, 1));
                    const alpha = (LINE_ALPHA_BASE + lineIntensity * 0.22) * fadeFactor;

                    if (alpha > 0.005) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(diag1.x, diag1.y);

                        if (lineIntensity > 0.1) {
                            const r = 232, g = Math.round(196 - lineIntensity * 40), b = Math.round(108 - lineIntensity * 60);
                            ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
                        } else {
                            ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
                        }
                        ctx.lineWidth = 0.55;
                        ctx.stroke();
                    }
                }

                // Diagonal connection 2: Bottom-Left (col - 1, row + 1)
                const diag2 = getPoint(col - 1, row + 1);
                if (diag2) {
                    const dDisp = Math.sqrt((diag2.x - diag2.ox) ** 2 + (diag2.y - diag2.oy) ** 2);
                    const lineIntensity = Math.max(intensity, Math.min(dDisp / 30, 1));
                    const alpha = (LINE_ALPHA_BASE + lineIntensity * 0.22) * fadeFactor;

                    if (alpha > 0.005) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(diag2.x, diag2.y);

                        if (lineIntensity > 0.1) {
                            const r = 232, g = Math.round(196 - lineIntensity * 40), b = Math.round(108 - lineIntensity * 60);
                            ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
                        } else {
                            ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
                        }
                        ctx.lineWidth = 0.55;
                        ctx.stroke();
                    }
                }

                // Draw dot at intersection
                const dotAlpha = (DOT_ALPHA + intensity * 0.4) * fadeFactor;
                if (dotAlpha > 0.01) {
                    if (intensity > 0.1) {
                        ctx.fillStyle = `rgba(232,196,108,${dotAlpha})`;
                    } else {
                        ctx.fillStyle = `rgba(255,255,255,${dotAlpha})`;
                    }
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, DOT_SIZE + intensity * 1.5, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }

        requestAnimationFrame(draw);
    }

    // Track mouse
    document.addEventListener('mousemove', e => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    document.addEventListener('mouseleave', () => {
        mouse.x = -9999;
        mouse.y = -9999;
    });

    // Handle resize
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(init, 150);
    });

    init();
    draw();
})();

// ─── Spotlight Glow (follows mouse) ───
(function initGlow() {
    const glow = document.getElementById('mouse-glow');
    if (!glow) return;

    let gx = 0, gy = 0, tx = 0, ty = 0;

    document.addEventListener('mousemove', e => {
        tx = e.clientX;
        ty = e.clientY;
        if (!glow.classList.contains('active')) glow.classList.add('active');
    });

    document.addEventListener('mouseleave', () => {
        glow.classList.remove('active');
    });

    function animate() {
        gx += (tx - gx) * 0.08;
        gy += (ty - gy) * 0.08;
        glow.style.left = gx + 'px';
        glow.style.top = gy + 'px';
        requestAnimationFrame(animate);
    }

    animate();
})();


// ─── Navbar Scroll ───
(function initNav() {
    const nav = document.getElementById('nav');
    if (!nav) return;

    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 60);
    });

    // Active link
    const sections = document.querySelectorAll('.section, .hero');
    const links = document.querySelectorAll('.nav-link');

    const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + id));
            }
        });
    }, { threshold: 0.25 });

    sections.forEach(s => io.observe(s));
})();


// ─── Mobile Menu ───
(function initMobile() {
    const burger = document.getElementById('nav-burger');
    const links = document.getElementById('nav-links');
    if (!burger || !links) return;

    burger.addEventListener('click', () => {
        const isOpen = burger.classList.toggle('open');
        links.classList.toggle('open');
        burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    links.querySelectorAll('.nav-link').forEach(l => {
        l.addEventListener('click', () => {
            burger.classList.remove('open');
            links.classList.remove('open');
            burger.setAttribute('aria-expanded', 'false');
        });
    });

    // Close menu on pressing Escape
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && links.classList.contains('open')) {
            burger.classList.remove('open');
            links.classList.remove('open');
            burger.setAttribute('aria-expanded', 'false');
            burger.focus();
        }
    });
})();


// ─── Scroll Reveal ───
(function initReveal() {
    const els = document.querySelectorAll('.anim-reveal, .anim-split');
    if (!els.length) return;

    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    els.forEach(el => io.observe(el));
})();


// ─── Skill Bars ───
(function initSkillBars() {
    const bars = document.querySelectorAll('.skill-progress');
    if (!bars.length) return;

    const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fill');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    bars.forEach(b => io.observe(b));
})();


// ─── Smooth Anchor Scroll ───
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        e.preventDefault();
        const target = document.querySelector(a.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
});


// ─── Parallax Float Badges ───
(function initParallax() {
    const badges = document.querySelectorAll('.float-badge-wrapper');
    if (!badges.length) return;

    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        badges.forEach((badge, i) => {
            const speed = 0.025 + i * 0.012;
            badge.style.transform = `translateY(${Math.sin(y * speed + i * 2) * 10}px)`;
        });
    });
})();


// ─── Code Editor Line Reveal ───
(function initEditor() {
    const editor = document.querySelector('.editor-body');
    if (!editor) return;

    const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const lines = entry.target.querySelectorAll('.editor-line');
                lines.forEach((line, i) => {
                    line.style.opacity = '0';
                    line.style.transform = 'translateX(-8px)';
                    line.style.transition = `opacity 0.4s ease ${i * 0.07}s, transform 0.4s ease ${i * 0.07}s`;
                    requestAnimationFrame(() => {
                        line.style.opacity = '1';
                        line.style.transform = 'translateX(0)';
                    });
                });
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    io.observe(editor);
})();


// ─── Tilt effect on photo ───
(function initTilt() {
    const wrapper = document.querySelector('.hero-photo-wrapper');
    if (!wrapper || window.matchMedia('(pointer:coarse)').matches) return;

    wrapper.addEventListener('mousemove', e => {
        const rect = wrapper.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const rx = (e.clientY - cy) / rect.height * -8;
        const ry = (e.clientX - cx) / rect.width * 8;
        wrapper.style.transform = `perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });

    wrapper.addEventListener('mouseleave', () => {
        wrapper.style.transition = 'transform 0.5s cubic-bezier(.34,1.56,.64,1)';
        wrapper.style.transform = 'perspective(600px) rotateX(0) rotateY(0)';
        setTimeout(() => { wrapper.style.transition = ''; }, 500);
    });
})();


// ─── Project Tab Swapping Logic ───
(function initProjectTabs() {
    const tabs = document.querySelectorAll('.editor-tab');
    if (!tabs.length) return;

    const projectData = {
        eda: {
            title: "EDA Pipeline",
            filename: "eda_pipeline.py",
            status: "In Development",
            timeline: "Launching Summer 2027",
            objective: "Automating exploratory data analysis and visual profiling for raw tabular datasets.",
            desc: "Translating theoretical frameworks into production-ready scripts, deploying analytical tools, and structuring data pipelines for real-world application.",
            chips: ["Python", "Pandas", "NumPy", "Matplotlib", "Seaborn"],
            code: `
<div class="editor-line"><span class="ln">1</span><span class="kw">class</span> <span class="cls">MLDataPipeline</span>:</div>
<div class="editor-line"><span class="ln">2</span>    <span class="kw">def</span> <span class="fn">__init__</span>(<span class="pr">self</span>, data_path: <span class="st">str</span>):</div>
<div class="editor-line"><span class="ln">3</span>        <span class="pr">self</span>.data_path = data_path</div>
<div class="editor-line"><span class="ln">4</span>        <span class="pr">self</span>.status = <span class="st">"Initialized"</span></div>
<div class="editor-line"><span class="ln">5</span></div>
<div class="editor-line"><span class="ln">6</span>    <span class="kw">def</span> <span class="fn">run_pipeline</span>(<span class="pr">self</span>) -> <span class="st">str</span>:</div>
<div class="editor-line"><span class="ln">7</span>        <span class="pr">self</span>.clean_data()</div>
<div class="editor-line"><span class="ln">8</span>        <span class="pr">self</span>.extract_features()</div>
<div class="editor-line"><span class="ln">9</span>        <span class="pr">self</span>.train_model()</div>
<div class="editor-line"><span class="ln">10</span>        <span class="pr">self</span>.status = <span class="st">"Deployed"</span></div>
<div class="editor-line"><span class="ln">11</span>        <span class="kw">return</span> <span class="st">"Success"</span></div>
<div class="editor-line blink-line"><span class="ln">12</span><span class="cursor-block">|</span></div>
            `
        },
        sql: {
            title: "DBMS Query Optimizer",
            filename: "query_optimizer.sql",
            status: "Production Ready",
            timeline: "Released",
            objective: "Optimizing complex relational queries and database index selection dynamically.",
            desc: "Developing algorithmic strategies for analyzing database execution plans, tuning multi-table joins, and ensuring optimal scan paths for performance-critical systems.",
            chips: ["PostgreSQL", "SQL", "Query Tuning", "Index Optimization"],
            code: `
<div class="editor-line"><span class="ln">1</span><span class="cm">-- Optimize join order and analyze scan path</span></div>
<div class="editor-line"><span class="ln">2</span><span class="kw">EXPLAIN ANALYZE</span></div>
<div class="editor-line"><span class="ln">3</span><span class="kw">SELECT</span> p.name, <span class="fn">SUM</span>(o.amount) <span class="kw">AS</span> total_sales</div>
<div class="editor-line"><span class="ln">4</span><span class="kw">FROM</span> orders o</div>
<div class="editor-line"><span class="ln">5</span><span class="kw">JOIN</span> products p <span class="kw">ON</span> o.product_id = p.id</div>
<div class="editor-line"><span class="ln">6</span><span class="kw">WHERE</span> o.created_at &gt;= <span class="fn">NOW</span>() - <span class="kw">INTERVAL</span> <span class="st">'30 days'</span></div>
<div class="editor-line"><span class="ln">7</span><span class="kw">GROUP BY</span> p.name</div>
<div class="editor-line"><span class="ln">8</span><span class="kw">ORDER BY</span> total_sales <span class="kw">DESC</span>;</div>
<div class="editor-line blink-line"><span class="ln">9</span><span class="cursor-block">|</span></div>
            `
        },
        agent: {
            title: "GenAI Context Router",
            filename: "agent_workflow.py",
            status: "Research Phase",
            timeline: "Targeting Fall 2027",
            objective: "Routing user queries to specialized LLM agents based on intent and cost constraints.",
            desc: "Creating an orchestrator framework that dynamically parses input intent, leverages semantic vector spaces, and dispatches tasks to focused agent execution threads.",
            chips: ["Python", "LangChain", "OpenAI", "LLM Agents", "VectorDB"],
            code: `
<div class="editor-line"><span class="ln">1</span><span class="kw">class</span> <span class="cls">AgentRouter</span>:</div>
<div class="editor-line"><span class="ln">2</span>    <span class="kw">def</span> <span class="fn">__init__</span>(<span class="pr">self</span>):</div>
<div class="editor-line"><span class="ln">3</span>        <span class="pr">self</span>.agents = {<span class="st">"coding"</span>: <span class="cls">CodeAgent</span>(), <span class="st">"data"</span>: <span class="cls">DataAgent</span>()}</div>
<div class="editor-line"><span class="ln">4</span></div>
<div class="editor-line"><span class="ln">5</span>    <span class="kw">def</span> <span class="fn">route_query</span>(<span class="pr">self</span>, user_query: <span class="st">str</span>) -&gt; <span class="st">str</span>:</div>
<div class="editor-line"><span class="ln">6</span>        intent = <span class="pr">self</span>.<span class="fn">classify_intent</span>(user_query)</div>
<div class="editor-line"><span class="ln">7</span>        selected_agent = <span class="pr">self</span>.agents.get(intent, fallback_agent)</div>
<div class="editor-line"><span class="ln">8</span>        <span class="kw">return</span> selected_agent.<span class="fn">execute</span>(user_query)</div>
<div class="editor-line blink-line"><span class="ln">9</span><span class="cursor-block">|</span></div>
            `
        }
    };

    function animateEditorLines() {
        const lines = document.querySelectorAll('.editor-body .editor-line');
        lines.forEach((line, i) => {
            line.style.opacity = '0';
            line.style.transform = 'translateX(-8px)';
            line.style.transition = `opacity 0.4s ease ${i * 0.05}s, transform 0.4s ease ${i * 0.05}s`;
            requestAnimationFrame(() => {
                line.style.opacity = '1';
                line.style.transform = 'translateX(0)';
            });
        });
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabKey = tab.getAttribute('data-tab');
            const data = projectData[tabKey];
            if (!data) return;

            // Update active state of tab buttons
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Update filename
            const filenameEl = document.getElementById('editor-filename');
            if (filenameEl) filenameEl.textContent = data.filename;

            // Update editor body code content
            const bodyEl = document.querySelector('.editor-body');
            if (bodyEl) {
                bodyEl.innerHTML = data.code.trim();
                animateEditorLines();
            }

            // Update details panel
            const titleEl = document.getElementById('project-title');
            const statusEl = document.getElementById('project-status');
            const timelineEl = document.getElementById('project-timeline');
            const objectiveTextEl = document.getElementById('project-objective-text');
            const descEl = document.getElementById('project-desc');
            const chipsEl = document.getElementById('project-chips');

            if (titleEl) titleEl.textContent = data.title;
            if (statusEl) statusEl.textContent = data.status;
            if (timelineEl) timelineEl.textContent = data.timeline;
            if (objectiveTextEl) objectiveTextEl.textContent = data.objective;
            if (descEl) descEl.textContent = data.desc;

            if (chipsEl) {
                chipsEl.innerHTML = '';
                data.chips.forEach(chip => {
                    const span = document.createElement('span');
                    span.textContent = chip;
                    chipsEl.appendChild(span);
                });
            }
        });
    });
})();


// ─── Dynamic Toast & Form Submission ───
(function initFormsAndToasts() {
    let toast = document.querySelector('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `
            <span class="toast-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="16" x2="12" y2="12"></line>
                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
            </span>
            <span class="toast-message"></span>
        `;
        document.body.appendChild(toast);
    }

    let toastTimeout;
    function showToast(message) {
        toast.querySelector('.toast-message').textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // Bind placeholder links, excluding mailto links
    document.body.addEventListener('click', e => {
        const link = e.target.closest('.placeholder-link');
        if (link) {
            const href = link.getAttribute('href');
            if (href && href.startsWith('mailto:')) {
                return; // Let default mailto action trigger
            }
            e.preventDefault();

            const labelEl = link.querySelector('.c-card-label');
            let message = "Profile link will be active shortly. Stay tuned!";
            if (labelEl) {
                const labelText = labelEl.textContent.trim().toLowerCase();
                if (labelText === 'github') {
                    message = "GitHub profile activation scheduled upon project code launch. Stay tuned!";
                } else if (labelText === 'linkedin') {
                    message = "LinkedIn connection link will be active shortly. Let's connect soon!";
                }
            }
            showToast(message);
        }
    });

    // Bind contact form submit
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', e => {
            e.preventDefault();

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            if (!submitBtn) return;

            const originalContent = submitBtn.innerHTML;

            // Set loading state
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <span>Sending...</span>
                <svg class="spinner" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-dasharray="60" stroke-dashoffset="15" fill="none"/>
                </svg>
            `;

            const name = document.getElementById('form-name').value;
            const email = document.getElementById('form-email').value;
            const message = document.getElementById('form-message').value;

            // Replace with your Web3Forms access key (go to web3forms.com to get one for free)
            const ACCESS_KEY = "4416b843-b4e2-4618-9662-684f977808a5";

            if (ACCESS_KEY === "YOUR_ACCESS_KEY_HERE") {
                setTimeout(() => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalContent;
                    showToast("Set your Web3Forms Key in script.js to receive emails!");
                }, 1000);
                return;
            }

            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    access_key: ACCESS_KEY,
                    name: name,
                    email: email,
                    message: message,
                    subject: "New Message from Portfolio"
                })
            })
                .then(async (response) => {
                    let json = await response.json();
                    if (response.status == 200) {
                        showToast("Message sent successfully!");
                        contactForm.reset();
                    } else {
                        showToast(json.message || "Failed to send message.");
                    }
                })
                .catch(error => {
                    showToast("Network error. Please try again.");
                })
                .finally(() => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalContent;
                });
        });
    }
})();
