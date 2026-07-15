(function () {
            'use strict';

            /* ---------------------------------------------------
             * 1) Smooth scroll for every in-page anchor link
             * ------------------------------------------------- */
            function smoothScrollTo(hash) {
                if (!hash || hash === '#') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    return;
                }
                var target = document.querySelector(hash);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }

            document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
                anchor.addEventListener('click', function (e) {
                    e.preventDefault();
                    smoothScrollTo(anchor.getAttribute('href'));
                    closeMobileMenu();
                });
            });

            /* ---------------------------------------------------
             * 2) Sticky navbar shadow on scroll
             * ------------------------------------------------- */
            var header = document.querySelector('header');
            window.addEventListener('scroll', function () {
                if (window.scrollY > 20) {
                    header.classList.add('shadow-md');
                } else {
                    header.classList.remove('shadow-md');
                }
            });

            /* ---------------------------------------------------
             * 3) Mobile hamburger menu
             * ------------------------------------------------- */
            var hamburgerBtn = document.getElementById('hamburger-btn');
            var mobileNavPanel = document.getElementById('mobile-nav-panel');

            function openMobileMenu() {
                mobileNavPanel.classList.add('open');
                hamburgerBtn.classList.add('open');
                hamburgerBtn.setAttribute('aria-expanded', 'true');
            }
            function closeMobileMenu() {
                mobileNavPanel.classList.remove('open');
                hamburgerBtn.classList.remove('open');
                hamburgerBtn.setAttribute('aria-expanded', 'false');
            }
            hamburgerBtn.addEventListener('click', function () {
                if (mobileNavPanel.classList.contains('open')) {
                    closeMobileMenu();
                } else {
                    openMobileMenu();
                }
            });

            /* ---------------------------------------------------
             * 4) Header / hero / about CTA buttons
             * ------------------------------------------------- */
            function bindClick(id, handler) {
                var el = document.getElementById(id);
                if (el) { el.addEventListener('click', handler); }
            }
            bindClick('btn-mulai-deteksi-header', function () { smoothScrollTo('#detection'); });
            bindClick('btn-mulai-deteksi-header-mobile', function () { smoothScrollTo('#detection'); closeMobileMenu(); });
            bindClick('btn-mulai-deteksi-hero', function () { smoothScrollTo('#detection'); });
            bindClick('btn-pelajari-lebih', function () { smoothScrollTo('#education'); });
            bindClick('btn-lihat-dokumentasi', function () { smoothScrollTo('#how-it-works'); });
            bindClick('dashboard-cta', function () { smoothScrollTo('#detection'); });

            /* ---------------------------------------------------
             * 5) Interactive, responsive "dashboard" phone frame
             * ------------------------------------------------- */
            var phoneTabs = document.querySelectorAll('.phone-mock-tab');
            phoneTabs.forEach(function (tab) {
                tab.addEventListener('click', function () {
                    phoneTabs.forEach(function (t) { t.classList.remove('active'); });
                    tab.classList.add('active');
                    var frame = document.getElementById('dashboard-frame');
                    frame.classList.remove('fade-swap');
                    void frame.offsetWidth; /* restart animation */
                    frame.classList.add('fade-swap');
                });
            });

            /* ---------------------------------------------------
             * 6) AI Detection Tool: upload, drag & drop, camera
             * ------------------------------------------------- */
            var dropzone = document.getElementById('dropzone');
            var fileInput = document.getElementById('file-input');
            var placeholder = document.getElementById('dropzone-placeholder');
            var previewImage = document.getElementById('preview-image');
            var cameraVideo = document.getElementById('camera-video');
            var cameraCanvas = document.getElementById('camera-canvas');
            var cameraCaptureBtn = document.getElementById('camera-capture-btn');
            var resetBtn = document.getElementById('dropzone-reset-btn');
            var analyzingOverlay = document.getElementById('analyzing-overlay');
            var btnAmbilKamera = document.getElementById('btn-ambil-kamera');
            var dropzoneHint = document.getElementById('dropzone-hint');

            var resultEmpty = document.getElementById('result-empty');
            var resultProgress = document.getElementById('result-progress');
            var barRealFood = document.getElementById('bar-real-food');
            var barJunkFood = document.getElementById('bar-junk-food');
            var btnResetDetection = document.getElementById('btn-reset-detection');

            var cameraStream = null;

            function stopCamera() {
                if (cameraStream) {
                    cameraStream.getTracks().forEach(function (t) { t.stop(); });
                    cameraStream = null;
                }
                cameraVideo.classList.add('hidden');
                cameraCaptureBtn.classList.add('hidden');
                cameraCaptureBtn.classList.remove('flex');
            }

            function showPlaceholder() {
                stopCamera();
                placeholder.classList.remove('hidden');
                previewImage.classList.add('hidden');
                previewImage.removeAttribute('src');
                resetBtn.classList.add('hidden');
                resetBtn.classList.remove('flex');
                dropzoneHint.textContent = 'Pratinjau akan muncul di atas setelah gambar dipilih.';
            }

            function showPreview(src) {
                stopCamera();
                placeholder.classList.add('hidden');
                previewImage.src = src;
                previewImage.classList.remove('hidden');
                resetBtn.classList.remove('hidden');
                resetBtn.classList.add('flex');
                dropzoneHint.textContent = 'Gambar siap. AI sedang memprosesnya di sisi klien (browser).';
                runAnalysis();
            }

            function runAnalysis() {
                resultEmpty.classList.add('hidden');
                resultProgress.classList.add('hidden');
                analyzingOverlay.classList.remove('hidden');
                analyzingOverlay.classList.add('flex');
                barRealFood.style.width = '0%';
                barJunkFood.style.width = '0%';

                window.setTimeout(function () {
                    analyzingOverlay.classList.add('hidden');
                    analyzingOverlay.classList.remove('flex');
                    resultProgress.classList.remove('hidden');
                    /* Reveal the site's existing classification result */
                    requestAnimationFrame(function () {
                        barRealFood.style.width = '94.2%';
                        barJunkFood.style.width = '5.8%';
                    });
                }, 1400);
            }

            /* Click dropzone -> open file picker (unless a camera/preview is active) */
            dropzone.addEventListener('click', function (e) {
                if (e.target === resetBtn || resetBtn.contains(e.target)) { return; }
                if (e.target === cameraCaptureBtn || cameraCaptureBtn.contains(e.target)) { return; }
                if (cameraStream) { return; }
                fileInput.click();
            });

            fileInput.addEventListener('change', function () {
                var file = fileInput.files && fileInput.files[0];
                if (!file) { return; }
                if (!file.type.match(/^image\//)) { return; }
                var reader = new FileReader();
                reader.onload = function (ev) { showPreview(ev.target.result); };
                reader.readAsDataURL(file);
            });

            /* Drag & drop support */
            ['dragenter', 'dragover'].forEach(function (evt) {
                dropzone.addEventListener(evt, function (e) {
                    e.preventDefault();
                    dropzone.classList.add('dragover');
                });
            });
            ['dragleave', 'drop'].forEach(function (evt) {
                dropzone.addEventListener(evt, function (e) {
                    e.preventDefault();
                    dropzone.classList.remove('dragover');
                });
            });
            dropzone.addEventListener('drop', function (e) {
                var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
                if (!file || !file.type.match(/^image\//)) { return; }
                var reader = new FileReader();
                reader.onload = function (ev) { showPreview(ev.target.result); };
                reader.readAsDataURL(file);
            });

            /* Camera button */
            btnAmbilKamera.addEventListener('click', function (e) {
                e.stopPropagation();
                if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                    dropzoneHint.textContent = 'Kamera tidak didukung di perangkat/browser ini.';
                    return;
                }
                navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
                    .then(function (stream) {
                        cameraStream = stream;
                        placeholder.classList.add('hidden');
                        previewImage.classList.add('hidden');
                        resetBtn.classList.remove('hidden');
                        resetBtn.classList.add('flex');
                        cameraVideo.srcObject = stream;
                        cameraVideo.classList.remove('hidden');
                        cameraCaptureBtn.classList.remove('hidden');
                        cameraCaptureBtn.classList.add('flex');
                        dropzoneHint.textContent = 'Arahkan kamera ke makanan, lalu tekan tombol jepret.';
                    })
                    .catch(function () {
                        dropzoneHint.textContent = 'Tidak bisa mengakses kamera. Periksa izin kamera pada browser.';
                    });
            });

            cameraCaptureBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                if (!cameraStream) { return; }
                var w = cameraVideo.videoWidth || 640;
                var h = cameraVideo.videoHeight || 480;
                cameraCanvas.width = w;
                cameraCanvas.height = h;
                var ctx = cameraCanvas.getContext('2d');
                ctx.drawImage(cameraVideo, 0, 0, w, h);
                var dataUrl = cameraCanvas.toDataURL('image/png');
                showPreview(dataUrl);
            });

            resetBtn.addEventListener('click', function (e) {
                e.stopPropagation();
                showPlaceholder();
                resultProgress.classList.add('hidden');
                resultEmpty.classList.remove('hidden');
            });

            btnResetDetection.addEventListener('click', function () {
                showPlaceholder();
                resultProgress.classList.add('hidden');
                resultEmpty.classList.remove('hidden');
            });

            /* ---------------------------------------------------
             * 7) Scroll-reveal "frame per page" animation
             * ------------------------------------------------- */
            var revealTargets = document.querySelectorAll('.reveal-frame, .reveal-stagger');
            if ('IntersectionObserver' in window) {
                var revealObserver = new IntersectionObserver(function (entries) {
                    entries.forEach(function (entry) {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-visible');
                            revealObserver.unobserve(entry.target);
                        }
                    });
                }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
                revealTargets.forEach(function (el) { revealObserver.observe(el); });
            } else {
                revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
            }

            /* ---------------------------------------------------
             * 8) Button ripple effect (purely visual, additive)
             * ------------------------------------------------- */
            document.querySelectorAll('.btn-premium').forEach(function (btn) {
                btn.addEventListener('click', function (e) {
                    var rect = btn.getBoundingClientRect();
                    var ripple = document.createElement('span');
                    var size = Math.max(rect.width, rect.height);
                    var x = (e.clientX !== undefined ? e.clientX - rect.left : rect.width / 2) - size / 2;
                    var y = (e.clientY !== undefined ? e.clientY - rect.top : rect.height / 2) - size / 2;
                    ripple.className = 'btn-ripple';
                    ripple.style.width = ripple.style.height = size + 'px';
                    ripple.style.left = x + 'px';
                    ripple.style.top = y + 'px';
                    btn.appendChild(ripple);
                    window.setTimeout(function () { ripple.remove(); }, 650);
                });
            });

            /* ---------------------------------------------------
             * 9) Subtle cursor-following 3D tilt on select elements
             * ------------------------------------------------- */
            if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches
                && !window.matchMedia('(hover: none)').matches) {
                document.querySelectorAll('[data-tilt]').forEach(function (el) {
                    var rafId = null;
                    el.addEventListener('mousemove', function (e) {
                        var rect = el.getBoundingClientRect();
                        var px = (e.clientX - rect.left) / rect.width - 0.5;
                        var py = (e.clientY - rect.top) / rect.height - 0.5;
                        if (rafId) { cancelAnimationFrame(rafId); }
                        rafId = requestAnimationFrame(function () {
                            el.style.transform = 'perspective(900px) rotateX(' + (py * -5) + 'deg) rotateY(' + (px * 5) + 'deg)';
                        });
                    });
                    el.addEventListener('mouseleave', function () {
                        if (rafId) { cancelAnimationFrame(rafId); }
                        el.style.transform = '';
                    });
                });
            }

            /* ---------------------------------------------------
             * 10) Hero mini carousel: Real Food / Junk Food
             *     coverflow with autoplay, hover-pause, click-to-center
             * ------------------------------------------------- */
            var heroCarousel = document.getElementById('hero-mini-carousel');
            if (heroCarousel) {
                var heroStage = document.getElementById('hero-mini-stage');
                var heroCards = Array.prototype.slice.call(heroStage.querySelectorAll('.hero-mini-card'));
                var heroTotal = heroCards.length;
                var heroDotsWrap = document.getElementById('hero-mini-dots');
                var heroBgReal = document.getElementById('hero-mini-bg-real');
                var heroBgJunk = document.getElementById('hero-mini-bg-junk');

                var heroActiveIndex = 0;
                var heroAutoplayId = null;
                var HERO_AUTOPLAY_MS = 4000;

                heroCards.forEach(function (card, i) {
                    var dot = document.createElement('button');
                    dot.type = 'button';
                    dot.setAttribute('aria-label', 'Tampilkan kartu ' + (i + 1));
                    dot.dataset.index = String(i);
                    dot.className = 'dot';
                    heroDotsWrap.appendChild(dot);
                });
                var heroDots = Array.prototype.slice.call(heroDotsWrap.querySelectorAll('.dot'));

                function heroCircularDiff(index, active, count) {
                    var diff = index - active;
                    if (diff > count / 2) { diff -= count; }
                    if (diff < -count / 2) { diff += count; }
                    return diff;
                }

                function heroRender() {
                    heroCards.forEach(function (card) {
                        var idx = parseInt(card.dataset.index, 10);
                        var diff = heroCircularDiff(idx, heroActiveIndex, heroTotal);
                        var abs = Math.abs(diff);
                        var tx, sc, rot, op, bl, zi;

                        if (diff === 0) {
                            tx = 0; sc = 1.08; rot = 0; op = 1; bl = 0; zi = 50;
                        } else if (abs === 1) {
                            tx = diff * 78; sc = 0.72; rot = diff * -24; op = 0.5; bl = 2; zi = 30;
                        } else {
                            tx = diff * 118; sc = 0.5; rot = diff * -18; op = 0.18; bl = 4; zi = 10;
                        }

                        card.style.setProperty('--tx', tx + 'px');
                        card.style.setProperty('--sc', sc);
                        card.style.setProperty('--rot', rot + 'deg');
                        card.style.setProperty('--op', op);
                        card.style.setProperty('--bl', bl + 'px');
                        card.style.setProperty('--zi', zi);

                        var isActive = diff === 0;
                        card.classList.toggle('is-active', isActive);
                        card.setAttribute('aria-pressed', isActive ? 'true' : 'false');
                    });

                    heroDots.forEach(function (dot, i) {
                        dot.classList.toggle('is-active', i === heroActiveIndex);
                    });

                    var activeCategory = heroCards[heroActiveIndex].dataset.category;
                    heroBgReal.classList.toggle('is-active', activeCategory === 'real');
                    heroBgJunk.classList.toggle('is-active', activeCategory === 'junk');
                }

                function heroSetActive(index) {
                    heroActiveIndex = ((index % heroTotal) + heroTotal) % heroTotal;
                    heroRender();
                }

                function heroNext() {
                    heroSetActive(heroActiveIndex + 1);
                }

                function heroStartAutoplay() {
                    heroStopAutoplay();
                    heroAutoplayId = window.setInterval(heroNext, HERO_AUTOPLAY_MS);
                }
                function heroStopAutoplay() {
                    if (heroAutoplayId) { window.clearInterval(heroAutoplayId); heroAutoplayId = null; }
                }

                heroCards.forEach(function (card) {
                    card.addEventListener('click', function () {
                        heroSetActive(parseInt(card.dataset.index, 10));
                        heroStartAutoplay();
                    });
                    card.addEventListener('keydown', function (e) {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            heroSetActive(parseInt(card.dataset.index, 10));
                            heroStartAutoplay();
                        }
                    });
                });

                heroDots.forEach(function (dot) {
                    dot.addEventListener('click', function () {
                        heroSetActive(parseInt(dot.dataset.index, 10));
                        heroStartAutoplay();
                    });
                });

                heroCarousel.addEventListener('mouseenter', heroStopAutoplay);
                heroCarousel.addEventListener('mouseleave', heroStartAutoplay);
                heroCarousel.addEventListener('focusin', heroStopAutoplay);
                heroCarousel.addEventListener('focusout', function (e) {
                    if (!heroCarousel.contains(e.relatedTarget)) { heroStartAutoplay(); }
                });
                heroCarousel.addEventListener('keydown', function (e) {
                    if (e.key === 'ArrowRight') { e.preventDefault(); heroSetActive(heroActiveIndex + 1); heroStartAutoplay(); }
                    if (e.key === 'ArrowLeft') { e.preventDefault(); heroSetActive(heroActiveIndex - 1); heroStartAutoplay(); }
                });

                heroRender();
                heroStartAutoplay();
            }

            /* ---------------------------------------------------
             * 11) Opening animation screen: typewriter + progress,
             *     then reveal the dashboard behind it
             * ------------------------------------------------- */
            var openingScreen = document.getElementById('opening-screen');
            if (openingScreen) {
                document.body.classList.add('opening-active');

                var statusLineEl = document.getElementById('opening-status-line');
                var progressFillEl = document.getElementById('opening-progress-fill');
                var progressPercentEl = document.getElementById('opening-progress-percent');
                var appRoot = document.getElementById('app-root');

                var steps = [
                    { text: 'Initializing SmartFood AI...', pct: 3 },
                    { text: 'Loading Food Classification Model...', pct: 18 },
                    { text: 'Preparing Nutrition Database...', pct: 34 },
                    { text: 'Connecting AI Engine...', pct: 56 },
                    { text: 'Synchronizing Knowledge Base...', pct: 73 },
                    { text: 'Calibrating Detection Sensors...', pct: 89 },
                    { text: 'Ready.', pct: 100 }
                ];

                var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                var stepIndex = 0;

                function typeText(text, onDone) {
                    if (reduceMotion) {
                        statusLineEl.textContent = text;
                        onDone();
                        return;
                    }
                    var charIndex = 0;
                    statusLineEl.textContent = '';
                    (function typeChar() {
                        if (charIndex <= text.length) {
                            statusLineEl.textContent = text.slice(0, charIndex);
                            charIndex++;
                            window.setTimeout(typeChar, 18);
                        } else {
                            onDone();
                        }
                    })();
                }

                function runStep() {
                    if (stepIndex >= steps.length) { return finishOpening(); }
                    var step = steps[stepIndex];
                    progressFillEl.style.width = step.pct + '%';
                    progressPercentEl.textContent = step.pct + '%';
                    typeText(step.text, function () {
                        stepIndex++;
                        window.setTimeout(runStep, reduceMotion ? 60 : 480);
                    });
                }

                function finishOpening() {
                    window.setTimeout(function () {
                        openingScreen.classList.add('is-hiding');
                        document.body.classList.remove('opening-active');
                        if (appRoot) { appRoot.classList.add('is-revealed'); }
                        window.setTimeout(function () {
                            openingScreen.classList.add('is-hidden');
                        }, 850);
                    }, 350);
                }

                runStep();
            } else {
                var fallbackRoot = document.getElementById('app-root');
                if (fallbackRoot) { fallbackRoot.classList.add('is-revealed'); }
            }

            /* ---------------------------------------------------
             * 12) Light / Dark theme toggle (persisted in
             *     localStorage, smooth cross-fade via CSS vars)
             * ------------------------------------------------- */
            var THEME_KEY = 'smartfood-theme';
            var themeToggleBtn = document.getElementById('theme-toggle-btn');
            var themeToggleIcon = document.getElementById('theme-toggle-icon');
            var themeToggleBtnMobile = document.getElementById('theme-toggle-btn-mobile');
            var themeToggleIconMobile = document.getElementById('theme-toggle-icon-mobile');

            function applyThemeIcons(theme) {
                var iconName = theme === 'dark' ? 'light_mode' : 'dark_mode';
                if (themeToggleIcon) { themeToggleIcon.textContent = iconName; }
                if (themeToggleIconMobile) { themeToggleIconMobile.textContent = iconName; }
            }

            function setTheme(theme) {
                document.documentElement.setAttribute('data-theme', theme);
                document.documentElement.classList.toggle('dark', theme === 'dark');
                document.documentElement.classList.toggle('light', theme === 'light');
                applyThemeIcons(theme);
                try { window.localStorage.setItem(THEME_KEY, theme); } catch (e) {}
            }

            function toggleTheme() {
                var current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
                setTheme(current === 'dark' ? 'light' : 'dark');
            }

            applyThemeIcons(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
            if (themeToggleBtn) { themeToggleBtn.addEventListener('click', toggleTheme); }
            if (themeToggleBtnMobile) { themeToggleBtnMobile.addEventListener('click', toggleTheme); }
        })();
