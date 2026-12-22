/* ==========================================================================
   Portfolio Ali Noual - main.js
   Navigation, animations au scroll, formulaire de contact et i18n (fr/en/ar)
   ========================================================================== */

(function () {
    'use strict';

    const LANGUAGES = ['fr', 'en'];
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Indicatifs téléphoniques : motif de groupement des chiffres par pays */
    const COUNTRIES = [
        { code: 'DZ', dial: '+213', flag: '🇩🇿', pattern: [2, 2, 2, 2, 2], max: 10 },
        { code: 'FR', dial: '+33', flag: '🇫🇷', pattern: [1, 2, 2, 2, 2], max: 9 },
        { code: 'TN', dial: '+216', flag: '🇹🇳', pattern: [2, 2, 2, 2], max: 8 },
        { code: 'BE', dial: '+32', flag: '🇧🇪', pattern: [3, 2, 2, 2], max: 9 },
        { code: 'CH', dial: '+41', flag: '🇨🇭', pattern: [2, 3, 2, 2], max: 9 },
        { code: 'CA', dial: '+1', flag: '🇨🇦', pattern: [3, 3, 4], max: 10 },
        { code: 'US', dial: '+1', flag: '🇺🇸', pattern: [3, 3, 4], max: 10 },
        { code: 'GB', dial: '+44', flag: '🇬🇧', pattern: [4, 3, 3], max: 10 },
        { code: 'DE', dial: '+49', flag: '🇩🇪', pattern: [3, 3, 4], max: 11 },
        { code: 'ES', dial: '+34', flag: '🇪🇸', pattern: [3, 3, 3], max: 9 },
        { code: 'IT', dial: '+39', flag: '🇮🇹', pattern: [3, 3, 4], max: 10 },
        { code: 'NL', dial: '+31', flag: '🇳🇱', pattern: [2, 3, 4], max: 9 },
        { code: 'PT', dial: '+351', flag: '🇵🇹', pattern: [3, 3, 3], max: 9 },
        { code: 'TR', dial: '+90', flag: '🇹🇷', pattern: [3, 3, 2, 2], max: 10 },
        { code: 'SA', dial: '+966', flag: '🇸🇦', pattern: [2, 3, 4], max: 9 },
        { code: 'QA', dial: '+974', flag: '🇶🇦', pattern: [4, 4], max: 8 },
        { code: 'KW', dial: '+965', flag: '🇰🇼', pattern: [4, 4], max: 8 },
        { code: 'JO', dial: '+962', flag: '🇯🇴', pattern: [1, 4, 4], max: 9 },
        { code: 'EG', dial: '+20', flag: '🇪🇬', pattern: [3, 3, 4], max: 10 },
        { code: 'SN', dial: '+221', flag: '🇸🇳', pattern: [2, 3, 2, 2], max: 9 },
        { code: 'CI', dial: '+225', flag: '🇨🇮', pattern: [2, 2, 2, 2, 2], max: 10 },
        { code: 'IN', dial: '+91', flag: '🇮🇳', pattern: [5, 5], max: 10 },
        { code: 'CN', dial: '+86', flag: '🇨🇳', pattern: [3, 4, 4], max: 11 },
        { code: 'JP', dial: '+81', flag: '🇯🇵', pattern: [2, 4, 4], max: 10 },
        { code: 'BR', dial: '+55', flag: '🇧🇷', pattern: [2, 5, 4], max: 11 },
        { code: 'MX', dial: '+52', flag: '🇲🇽', pattern: [2, 4, 4], max: 10 },
        { code: 'AU', dial: '+61', flag: '🇦🇺', pattern: [3, 3, 3], max: 9 },
        { code: 'SE', dial: '+46', flag: '🇸🇪', pattern: [2, 3, 2, 2], max: 9 }
    ];

    /* Configuration du formulaire de contact */
    const CONTACT = {
        serviceId: 'service_2mwh0nj',
        templateId: 'template_p8snnxo',
        publicKey: 'dnch-bMlP6Y44qRHD',
        autoReplyTemplateId: '' // template EmailJS FR (voir emails/auto-reply-fr.html)
    };

    /* ----------------------------------------------------------------------
       Utilitaires
       ---------------------------------------------------------------------- */
    const util = {
        debounce(fn, wait) {
            let timeout;
            return function (...args) {
                clearTimeout(timeout);
                timeout = setTimeout(() => fn.apply(this, args), wait);
            };
        },
        updateCopyrightYear() {
            const year = document.getElementById('copyYear');
            if (!year) return;
            const current = new Date().getFullYear();
            year.setAttribute('datetime', String(current));
            year.textContent = current;
        }
    };

    /* ----------------------------------------------------------------------
       Événements GA4
       ---------------------------------------------------------------------- */
    const analytics = {
        init() {
            document.querySelectorAll('[data-track]').forEach((el) => {
                el.addEventListener('click', () => {
                    this.track(el.dataset.track, { location: el.closest('section')?.id || 'page' });
                });
            });
        },

        track(event, params = {}) {
            if (typeof window.gtag === 'function') window.gtag('event', event, params);
        }
    };

    /* ----------------------------------------------------------------------
       Internationalisation (fr / en / ar)
       ---------------------------------------------------------------------- */
    const i18n = {
        current: 'fr',

        init() {
            const fromUrl = new URLSearchParams(window.location.search).get('lang');
            let stored = null;
            try {
                stored = localStorage.getItem('lang');
            } catch (_) { /* stockage indisponible */ }
            const lang = [fromUrl, stored].find((l) => LANGUAGES.includes(l)) || 'fr';
            this.apply(lang);
            document.querySelectorAll('[data-lang]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    this.apply(btn.dataset.lang);
                    analytics.track('language_change', { language: btn.dataset.lang });
                });
            });
        },

        t(key) {
            const dict = TRANSLATIONS[this.current] || TRANSLATIONS.fr;
            return dict[key] ?? TRANSLATIONS.fr[key] ?? key;
        },

        apply(lang) {
            if (!LANGUAGES.includes(lang)) lang = 'fr';
            this.current = lang;
            const dict = TRANSLATIONS[lang];

            document.documentElement.lang = lang;

            document.querySelectorAll('[data-i18n]').forEach((el) => {
                const value = dict[el.dataset.i18n];
                if (value) el.textContent = value;
            });
            document.querySelectorAll('[data-i18n-html]').forEach((el) => {
                const value = dict[el.dataset.i18nHtml];
                if (value) el.innerHTML = value;
            });
            document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
                const value = dict[el.dataset.i18nPlaceholder];
                if (value) el.placeholder = value;
            });
            document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
                const value = dict[el.dataset.i18nAria];
                if (value) el.setAttribute('aria-label', value);
            });
            document.querySelectorAll('[data-lang]').forEach((btn) => {
                const active = btn.dataset.lang === lang;
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-pressed', String(active));
            });

            if (dict['meta.title']) document.title = dict['meta.title'];
            const metaDescription = document.querySelector('meta[name="description"]');
            if (metaDescription && dict['meta.description']) {
                metaDescription.setAttribute('content', dict['meta.description']);
            }

            try {
                localStorage.setItem('lang', lang);
            } catch (_) { /* stockage indisponible */ }
            const url = new URL(window.location.href);
            if (lang === 'fr') url.searchParams.delete('lang');
            else url.searchParams.set('lang', lang);
            history.replaceState(null, '', url);
            document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
        }
    };

    /* ----------------------------------------------------------------------
       Thème clair / sombre
       ---------------------------------------------------------------------- */
    const theme = {
        init() {
            this._setPressed(this.current());
            document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
                btn.addEventListener('click', (event) => this.toggle(event));
            });
            window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (event) => {
                let stored = null;
                try {
                    stored = localStorage.getItem('theme');
                } catch (_) { /* stockage indisponible */ }
                if (!stored) this.apply(event.matches ? 'light' : 'dark', false);
            });
        },

        current() {
            return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
        },

        toggle(event) {
            this.apply(this.current() === 'light' ? 'dark' : 'light', true, event);
        },

        apply(next, animate, event) {
            const commit = () => {
                document.documentElement.dataset.theme = next;
                try {
                    localStorage.setItem('theme', next);
                } catch (_) { /* stockage indisponible */ }
                this._setPressed(next);
                this._syncThemeColor();
            };

            if (!animate || !document.startViewTransition || prefersReducedMotion) {
                commit();
                return;
            }

            const x = event ? event.clientX : window.innerWidth / 2;
            const y = event ? event.clientY : 0;
            document.documentElement.style.setProperty('--vt-x', `${x}px`);
            document.documentElement.style.setProperty('--vt-y', `${y}px`);
            document.startViewTransition(commit);
        },

        _setPressed(value) {
            document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
                btn.setAttribute('aria-pressed', String(value === 'light'));
            });
        },

        _syncThemeColor() {
            const meta = document.querySelector('meta[name="theme-color"]');
            if (meta) meta.setAttribute('content', this.current() === 'light' ? '#f6f4ef' : '#ff2d20');
        }
    };

    /* ----------------------------------------------------------------------
       Navigation
       ---------------------------------------------------------------------- */
    const navigation = {
        init() {
            this._setupMobileMenu();
            this._setupSmoothScroll();
            this._setupActiveLink();
            this._setupNavbarScroll();
        },

        _elements() {
            return {
                navbar: document.querySelector('.navbar'),
                hamburger: document.querySelector('.navbar__hamburger'),
                menu: document.getElementById('navbar-menu'),
                links: document.querySelectorAll('.navbar__link')
            };
        },

        _setupMobileMenu() {
            const { hamburger, menu } = this._elements();
            if (!hamburger || !menu) return;

            const toggle = (open) => {
                const isOpen = open ?? !menu.classList.contains('is-active');
                menu.classList.toggle('is-active', isOpen);
                hamburger.classList.toggle('is-active', isOpen);
                hamburger.setAttribute('aria-expanded', String(isOpen));
                document.body.classList.toggle('nav-open', isOpen);
            };

            hamburger.addEventListener('click', () => toggle());
            this._elements().links.forEach((link) => link.addEventListener('click', () => toggle(false)));

            // Fermer au clic en dehors du menu
            document.addEventListener('pointerdown', (event) => {
                if (!menu.classList.contains('is-active')) return;
                if (menu.contains(event.target) || hamburger.contains(event.target)) return;
                toggle(false);
            });

            document.addEventListener('keydown', (event) => {
                if (event.key === 'Escape') toggle(false);
            });

            window.addEventListener('resize', util.debounce(() => {
                if (window.innerWidth > 768) toggle(false);
            }, 150));
        },

        _setupSmoothScroll() {
            this._elements().links.forEach((link) => {
                link.addEventListener('click', (event) => {
                    const targetId = link.getAttribute('href');
                    if (!targetId || !targetId.startsWith('#')) return;
                    const target = document.querySelector(targetId);
                    if (!target) return;
                    event.preventDefault();
                    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
                    history.pushState(null, '', targetId);
                });
            });
        },

        _setupActiveLink() {
            const sections = document.querySelectorAll('section[id]');
            const { links } = this._elements();
            if (!sections.length || !links.length) return;

            let ticking = false;
            const update = () => {
                ticking = false;
                const scrollY = window.scrollY + 120;
                let currentId = '';
                sections.forEach((section) => {
                    if (scrollY >= section.offsetTop && scrollY < section.offsetTop + section.offsetHeight) {
                        currentId = section.id;
                    }
                });
                links.forEach((link) => {
                    link.classList.toggle('is-active', link.getAttribute('href') === `#${currentId}`);
                });
            };
            const request = () => {
                if (ticking) return;
                ticking = true;
                window.requestAnimationFrame(update);
            };

            window.addEventListener('scroll', request, { passive: true });
            window.addEventListener('resize', request);
            update();
        },

        _setupNavbarScroll() {
            const { navbar } = this._elements();
            if (!navbar) return;
            const update = util.debounce(() => {
                navbar.classList.toggle('navbar--scrolled', window.scrollY > 24);
            }, 10);
            window.addEventListener('scroll', update, { passive: true });
            update();
        }
    };

    /* ----------------------------------------------------------------------
       Animations au scroll
       ---------------------------------------------------------------------- */
    const animations = {
        init() {
            const elements = document.querySelectorAll('.animate-on-scroll');
            if (!elements.length) return;

            if (prefersReducedMotion || !('IntersectionObserver' in window)) {
                elements.forEach((el) => el.classList.add('is-animated'));
                return;
            }

            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('is-animated');
                    observer.unobserve(entry.target);
                });
            }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

            elements.forEach((el) => observer.observe(el));
        }
    };

    /* ----------------------------------------------------------------------
       Détails décoratifs
       ---------------------------------------------------------------------- */
    const decor = {
        init() {
            this.fitTimelineLine();
            this._setupViewportEffects();
            this._setupHeroSpotlight();
            this._setupCardSpotlight();
            this._setupButtonPings();
            this._setupClickBurst();
            window.addEventListener('resize', util.debounce(() => this.fitTimelineLine(), 150));
            document.addEventListener('langchange', () => this.fitTimelineLine());
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(() => this.fitTimelineLine());
            }
        },

        /* La ligne verticale de la timeline part du premier point et s'arrête au dernier */
        fitTimelineLine() {
            const timeline = document.querySelector('.timeline');
            if (!timeline || !timeline.lastElementChild) return;
            const dotOffset = 26 + 4; // 1.6rem (top du point) + rayon
            const start = timeline.firstElementChild.offsetTop + dotOffset;
            const end = timeline.lastElementChild.offsetTop + dotOffset;
            timeline.style.setProperty('--timeline-start', `${start}px`);
            timeline.style.setProperty('--timeline-height', `${Math.max(end - start, 0)}px`);
        },

        /* Barre de progression + bouton retour en haut */
        _setupViewportEffects() {
            const progress = document.querySelector('.scroll-progress');
            const topButton = document.querySelector('[data-scroll-top]');
            const ring = topButton ? topButton.querySelector('.scroll-top__ring circle') : null;
            const ringLength = 2 * Math.PI * 22;
            let ticking = false;

            const update = () => {
                ticking = false;
                const max = document.documentElement.scrollHeight - window.innerHeight;
                const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
                if (progress) progress.style.transform = `scaleX(${ratio})`;
                if (topButton) topButton.classList.toggle('is-visible', window.scrollY > 480);
                if (ring) ring.style.strokeDashoffset = String(ringLength * (1 - ratio));
            };

            const request = () => {
                if (ticking) return;
                ticking = true;
                window.requestAnimationFrame(update);
            };

            window.addEventListener('scroll', request, { passive: true });
            window.addEventListener('resize', request);
            update();

            topButton?.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            });
        },

        /* Lueur du hero qui suit le pointeur */
        _setupHeroSpotlight() {
            const hero = document.querySelector('.hero');
            if (!hero || prefersReducedMotion || window.matchMedia('(pointer: coarse)').matches) return;

            hero.addEventListener('pointermove', (event) => {
                const rect = hero.getBoundingClientRect();
                hero.style.setProperty('--mx', `${event.clientX - rect.left}px`);
                hero.style.setProperty('--my', `${event.clientY - rect.top}px`);
            });
        },

        /* Halo qui suit le pointeur sur les cartes */
        _setupCardSpotlight() {
            if (window.matchMedia('(pointer: coarse)').matches) return;
            document.querySelectorAll('.card').forEach((card) => {
                card.addEventListener('pointermove', (event) => {
                    const rect = card.getBoundingClientRect();
                    card.style.setProperty('--cx', `${event.clientX - rect.left}px`);
                    card.style.setProperty('--cy', `${event.clientY - rect.top}px`);
                });
            });
        },

        /* Onde tech au clic sur les boutons */
        _setupButtonPings() {
            document.querySelectorAll('.btn').forEach((btn) => {
                btn.addEventListener('pointerdown', (event) => {
                    const rect = btn.getBoundingClientRect();
                    const ping = document.createElement('span');
                    ping.className = 'btn__ping';
                    ping.style.left = `${event.clientX - rect.left}px`;
                    ping.style.top = `${event.clientY - rect.top}px`;
                    btn.appendChild(ping);
                    ping.addEventListener('animationend', () => ping.remove());
                });
            });
        },

        /* Fragments de code qui s'échappent du point de clic */
        _setupClickBurst() {
            if (prefersReducedMotion) return;

            const characters = ['{', '}', '<', '>', '/', ';', '0', '1'];
            const colors = ['var(--red)', 'var(--gold)', 'var(--text)'];

            document.addEventListener('pointerdown', (event) => {
                for (let i = 0; i < 8; i++) {
                    const el = document.createElement('span');
                    el.className = 'code-burst';
                    el.textContent = characters[Math.floor(Math.random() * characters.length)];
                    el.style.color = colors[i % colors.length];
                    el.style.left = `${event.clientX}px`;
                    el.style.top = `${event.clientY}px`;
                    el.style.fontSize = `${10 + Math.random() * 8}px`;
                    el.style.setProperty('--dx', `${(Math.random() - 0.5) * 130}px`);
                    el.style.setProperty('--dy', `${-20 - Math.random() * 90}px`);
                    el.style.setProperty('--rot', `${(Math.random() - 0.5) * 90}deg`);
                    document.body.appendChild(el);
                    el.addEventListener('animationend', () => el.remove());
                }
            });
        }
    };

    /* ----------------------------------------------------------------------
       Formulaire de contact (EmailJS)
       ---------------------------------------------------------------------- */
    const contactForm = {
        init() {
            const form = document.getElementById('contactForm');
            if (!form) return;

            if (window.emailjs) emailjs.init(CONTACT.publicKey);
            form.addEventListener('submit', (event) => this._handleSubmit(event));

            this._setupPhoneField();
            this._setupFieldErrors(form);

            document.querySelector('.error-banner__close')?.addEventListener('click', () => this._hideError());
            document.getElementById('successToast')?.addEventListener('click', () => this._hideToast());
        },

        _setupFieldErrors(form) {
            form.querySelectorAll('.contact__input, .contact__textarea').forEach((el) => {
                el.addEventListener('input', () => this._setFieldError(el, null));
            });
        },

        _setFieldError(el, message) {
            const field = el.closest('.contact__field');
            if (!field) return;
            field.classList.toggle('has-error', Boolean(message));
            el.setAttribute('aria-invalid', message ? 'true' : 'false');
            let hint = field.querySelector('.contact__error');
            if (!hint) {
                hint = document.createElement('span');
                hint.className = 'contact__error';
                field.appendChild(hint);
            }
            hint.textContent = message || '';
        },

        /* Validation maison (les bulles natives sont désactivées par novalidate) */
        _validate(form) {
            const checks = [
                { el: form.querySelector('#name'), key: 'form.error.required', valid: (v) => v.length > 0 },
                { el: form.querySelector('#email'), key: 'form.error.email', valid: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
                { el: form.querySelector('#phone'), key: 'form.error.phone', valid: (v) => v.replace(/\D/g, '').length >= 6 },
                { el: form.querySelector('#subject'), key: 'form.error.required', valid: (v) => v.length > 0 },
                { el: form.querySelector('#message'), key: 'form.error.required', valid: (v) => v.length > 0 }
            ];

            let firstInvalid = null;
            checks.forEach(({ el, key, valid }) => {
                if (!el) return;
                const value = el.value.trim();
                const ok = value !== '' && valid(value);
                const message = ok ? null : i18n.t(value === '' ? 'form.error.required' : key);
                this._setFieldError(el, message);
                if (!ok && !firstInvalid) firstInvalid = el;
            });

            if (firstInvalid) {
                firstInvalid.focus();
                return false;
            }
            return true;
        },

        /* Indicatif pays + masque du numéro de téléphone */
        _setupPhoneField() {
            const select = document.getElementById('phone-code');
            const input = document.getElementById('phone');
            if (!select || !input) return;

            select.innerHTML = COUNTRIES.map((c) =>
                `<option value="${c.dial}" data-code="${c.code}">${c.flag} ${c.dial}</option>`
            ).join('');

            const guessed = this._guessCountry();
            const option = [...select.options].find((o) => o.dataset.code === guessed);
            if (option) select.value = option.value;

            this._updatePhoneMask();
            input.addEventListener('input', () => this._formatPhone());
            select.addEventListener('change', () => {
                input.value = '';
                this._updatePhoneMask();
            });
        },

        _country() {
            const select = document.getElementById('phone-code');
            return COUNTRIES.find((c) => c.dial === select?.value) || COUNTRIES[0];
        },

        /* Pays du visiteur : langue du navigateur, puis fuseau horaire, sinon Algérie */
        _guessCountry() {
            try {
                const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
                for (const lang of langs) {
                    const region = new Intl.Locale(lang).region;
                    if (region && COUNTRIES.some((c) => c.code === region)) return region;
                }
            } catch (_) { /* Intl.Locale indisponible */ }

            try {
                const byTimezone = {
                    'Africa/Algiers': 'DZ', 'Europe/Paris': 'FR', 'Africa/Tunis': 'TN', 'Africa/Casablanca': 'MA',
                    'Europe/Brussels': 'BE', 'Europe/Zurich': 'CH', 'America/Toronto': 'CA', 'America/Montreal': 'CA',
                    'Europe/London': 'GB', 'Europe/Berlin': 'DE', 'Europe/Madrid': 'ES', 'Europe/Rome': 'IT',
                    'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Africa/Dakar': 'SN', 'Asia/Kolkata': 'IN'
                };
                const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
                if (byTimezone[tz]) return byTimezone[tz];
            } catch (_) { /* ignore */ }

            return 'DZ';
        },

        _formatPhone() {
            const input = document.getElementById('phone');
            const country = this._country();
            const digits = input.value.replace(/\D/g, '').slice(0, country.max);
            const parts = [];
            let index = 0;
            for (const size of country.pattern) {
                if (index >= digits.length) break;
                parts.push(digits.slice(index, index + size));
                index += size;
            }
            if (index < digits.length) parts.push(digits.slice(index));
            input.value = parts.join(' ');
        },

        _updatePhoneMask() {
            const input = document.getElementById('phone');
            const country = this._country();
            input.placeholder = country.pattern.map((n) => '_'.repeat(n)).join(' ');
            input.maxLength = country.pattern.reduce((a, b) => a + b, 0) + country.pattern.length - 1;
        },

        async _handleSubmit(event) {
            event.preventDefault();
            const form = event.target;
            const submitBtn = form.querySelector('button[type="submit"]');
            const label = submitBtn?.querySelector('.btn__label');

            this._hideError();
            this._hideToast();

            // Honeypot anti-bot
            const honeypot = form.querySelector('#user_website');
            if (honeypot && honeypot.value.trim() !== '') {
                this._showSuccess(submitBtn, label);
                form.reset();
                return;
            }

            if (!this._validate(form)) return;

            submitBtn.disabled = true;
            if (label) label.textContent = i18n.t('form.sending');

            const phoneInput = form.querySelector('#phone');
            const phoneValue = phoneInput?.value.trim() || '';
            const params = {
                name: form.querySelector('#name').value.trim(),
                email: form.querySelector('#email').value.trim(),
                phone: phoneValue ? `${form.querySelector('#phone-code')?.value || ''} ${phoneValue}`.trim() : '',
                subject: form.querySelector('#subject').value.trim(),
                message: form.querySelector('#message').value.trim()
            };

            try {
                await emailjs.send(CONTACT.serviceId, CONTACT.templateId, params);
                this._showSuccess(submitBtn, label);
                form.reset();
                this._notify(params);
            } catch (error) {
                console.error('EmailJS Error:', error);
                this._showError(error, submitBtn, label);
            }
        },

        /* Auto-réponse au client (FR) */
        _notify(params) {
            if (!CONTACT.autoReplyTemplateId) return;
            emailjs.send(CONTACT.serviceId, CONTACT.autoReplyTemplateId, {
                name: params.name,
                email: params.email,
                subject: params.subject
            }).catch((error) => console.warn('Auto-reply:', error));
        },

        _showSuccess(submitBtn, label) {
            this._showToast();
            analytics.track('generate_lead', { method: 'contact_form' });
            if (label) label.textContent = i18n.t('form.sent');
            submitBtn?.classList.add('is-success');
            setTimeout(() => {
                if (label) label.textContent = i18n.t('contact.form.submit');
                submitBtn?.classList.remove('is-success');
                if (submitBtn) submitBtn.disabled = false;
            }, 3000);
        },

        _showError(error, submitBtn, label) {
            const message = String(error?.message || '');
            let key = 'form.error.generic';
            if (message.includes('Accès refusé')) key = 'form.error.security';
            else if (message.includes('Données manquantes')) key = 'form.error.missing';
            else if (message.includes('Email invalide')) key = 'form.error.email';
            else if (message.includes('Erreur serveur')) key = 'form.error.server';

            this._showErrorBanner(i18n.t(key));
            if (label) label.textContent = i18n.t('contact.form.submit');
            if (submitBtn) submitBtn.disabled = false;
        },

        _showErrorBanner(text) {
            const banner = document.getElementById('errorBanner');
            const message = document.getElementById('errorMessage');
            if (!banner || !message) return;
            message.textContent = text;
            banner.style.display = 'block';
            banner.focus?.();
            setTimeout(() => this._hideError(), 8000);
        },

        _hideError() {
            const banner = document.getElementById('errorBanner');
            if (banner) banner.style.display = 'none';
        },

        _showToast() {
            const toast = document.getElementById('successToast');
            if (!toast) return;
            toast.classList.add('show');
            setTimeout(() => this._hideToast(), 5000);
        },

        _hideToast() {
            document.getElementById('successToast')?.classList.remove('show');
        }
    };

    /* ----------------------------------------------------------------------
       Loader
       ---------------------------------------------------------------------- */
    const loader = {
        init() {
            const el = document.getElementById('loader');
            if (!el) return;
            const percentEl = el.querySelector('.loader__percent');
            const barEl = el.querySelector('.loader__bar span');
            const startedAt = performance.now();
            const minDuration = 800;

            let progress = 0;
            let loaded = document.readyState === 'complete';
            let raf = null;
            let hiding = false;

            const render = () => {
                const value = Math.round(progress);
                if (percentEl) percentEl.textContent = `${value}%`;
                if (barEl) barEl.style.width = `${progress}%`;
            };

            const hide = () => {
                if (hiding) return;
                hiding = true;
                el.classList.add('is-done');
                el.addEventListener('transitionend', () => el.remove(), { once: true });
            };

            const tick = () => {
                const target = loaded ? 100 : 90;
                progress += (target - progress) * 0.12;
                if (target === 100 && progress > 99.5) progress = 100;
                render();
                if (progress === 100) {
                    raf = null;
                    hide();
                    return;
                }
                raf = requestAnimationFrame(tick);
            };

            const start = () => {
                if (!raf && !hiding) raf = requestAnimationFrame(tick);
            };

            const onLoad = () => {
                loaded = true;
                const elapsed = performance.now() - startedAt;
                setTimeout(start, Math.max(0, minDuration - elapsed));
            };

            if (loaded) onLoad();
            else window.addEventListener('load', onLoad, { once: true });

            start();
        }
    };

    /* ----------------------------------------------------------------------
       Démarrage
       ---------------------------------------------------------------------- */
    document.addEventListener('DOMContentLoaded', () => {
        util.updateCopyrightYear();
        loader.init();
        i18n.init();
        analytics.init();
        theme.init();
        navigation.init();
        animations.init();
        decor.init();
        contactForm.init();
    });
})();
