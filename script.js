// --- ANTI-SPAM : clé publique (site key) du widget Cloudflare Turnstile ---
// Remplace 'À_REMPLACER' par la site key de ton widget Turnstile (dashboard Cloudflare).
// Tant que la clé n'est pas renseignée, Turnstile n'est pas chargé et le formulaire
// fonctionne avec le seul pot de miel (_gotcha) : le site n'est jamais cassé.
const TURNSTILE_SITE_KEY = 'À_REMPLACER';

document.addEventListener('DOMContentLoaded', () => {

    // --- 1. OUTILS ---
    const root = document.documentElement;
    const $ = (selector, scope = document) => scope.querySelector(selector);
    const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function storageGet(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }

    function storageSet(key, value) {
        try { localStorage.setItem(key, value); } catch (e) { /* stockage indisponible */ }
    }

    function storageRemove(key) {
        try { localStorage.removeItem(key); } catch (e) { /* stockage indisponible */ }
    }

    // Icône Lucide du sprite intégré à index.html
    function icon(name) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'icon');
        svg.setAttribute('aria-hidden', 'true');
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', `#${name}`);
        svg.appendChild(use);
        return svg;
    }

    // Textes d'interface gérés par le script
    const I18N = {
        fr: {
            title: 'Antonin Le Donné | Développeur logiciel & IA',
            themeToLight: 'Passer au thème clair',
            themeToDark: 'Passer au thème sombre',
            langToggle: 'Passer le site en anglais',
            menuOpen: 'Ouvrir le menu',
            menuClose: 'Fermer le menu',
            close: 'Fermer',
            canvasPause: "Mettre l'animation en pause",
            canvasPlay: "Relancer l'animation",
            locked: 'Verrouillé',
            achievementUnlocked: 'Succès débloqué',
            records: 'Records :',
            recordNames: { bullet: 'bullet', blitz: 'blitz', rapid: 'rapide' },
            formSuccess: 'Message envoyé avec succès !',
            formError: 'Une erreur est survenue. Réessayez plus tard.',
            formNetwork: 'Impossible d’envoyer le message. Vérifiez votre connexion.',
            captchaRequired: 'Validez la vérification anti-spam avant d’envoyer le message.',
            captchaUnavailable: 'La vérification anti-spam n’a pas pu se charger. Écrivez-moi directement à ledonneantoni@gmail.com.',
            goldOn: 'Mode Légendaire Activé !',
            goldOff: 'Mode Normal',
            matrixOn: 'Accès autorisé : bienvenue, administrateur système.',
            matrixOff: 'Redémarrage du système...',
            binary: 'Mode Binaire Activé',
            consoleHello: 'Salut le Curieux ! 👋',
            consoleBody: 'Vous aimez regarder sous le capot ?\nContactez-moi : ledonneantoni@gmail.com'
        },
        en: {
            title: 'Antonin Le Donné | Software & AI developer',
            themeToLight: 'Switch to light theme',
            themeToDark: 'Switch to dark theme',
            langToggle: 'Switch the site to French',
            menuOpen: 'Open the menu',
            menuClose: 'Close the menu',
            close: 'Close',
            canvasPause: 'Pause the animation',
            canvasPlay: 'Play the animation',
            locked: 'Locked',
            achievementUnlocked: 'Achievement unlocked',
            records: 'Peaks:',
            recordNames: { bullet: 'bullet', blitz: 'blitz', rapid: 'rapid' },
            formSuccess: 'Message sent successfully!',
            formError: 'An error occurred. Please try again later.',
            formNetwork: 'Unable to send the message. Check your connection.',
            captchaRequired: 'Please complete the anti-spam check before sending your message.',
            captchaUnavailable: 'The anti-spam check could not load. Email me directly at ledonneantoni@gmail.com.',
            goldOn: 'Legendary Mode Activated!',
            goldOff: 'Normal Mode',
            matrixOn: 'Access Granted: Welcome System Admin.',
            matrixOff: 'System Rebooting...',
            binary: 'Binary Mode Activated',
            consoleHello: 'Hello, curious one! 👋',
            consoleBody: 'Like looking under the hood?\nContact me: ledonneantoni@gmail.com'
        }
    };

    const t = (key) => (I18N[currentLang] || I18N.fr)[key];

    const themeToggle = $('#theme-toggle');
    const langToggle = $('#lang-toggle');
    const mobileMenuBtn = $('#mobile-menu-btn');
    const mobileMenu = $('#mobile-menu');
    const navbar = $('#navbar');
    const canvasToggle = $('#canvas-toggle');

    let currentLang = storageGet('lang') === 'en' ? 'en' : 'fr';
    let isMatrixActive = false;
    let typeWriterInterval = null;

    // --- 2. THÈME CLAIR / SOMBRE (sombre par défaut, mémorisé dans localStorage « theme ») ---
    function currentTheme() {
        return root.dataset.theme === 'light' ? 'light' : 'dark';
    }

    function applyTheme(theme) {
        root.dataset.theme = theme;
        const meta = $('meta[name="color-scheme"]');
        if (meta) meta.content = theme;
        if (themeToggle) {
            themeToggle.setAttribute('aria-label', theme === 'dark' ? t('themeToLight') : t('themeToDark'));
        }
    }

    applyTheme(storageGet('theme') === 'light' ? 'light' : 'dark');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const next = currentTheme() === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            storageSet('theme', next);

            // Relance le canvas avec les nouvelles couleurs
            refreshCanvas();

            // Widget anti-spam aux couleurs du thème
            renderTurnstile();

            // Easter Egg « Indécis »
            trackThemeSwitch();
        });
    }

    // --- 3. LANGUE & MACHINE À ÉCRIRE (mémorisée dans localStorage « lang ») ---
    function updateLanguage(lang) {
        root.lang = lang;
        document.title = I18N[lang].title;

        const langText = langToggle ? $('.lang-text', langToggle) : null;
        if (langText) langText.textContent = lang === 'fr' ? 'EN' : 'FR';
        if (langToggle) langToggle.setAttribute('aria-label', I18N[lang].langToggle);

        // Afficher / masquer les textes statiques
        $$('.lang-fr, .lang-en').forEach(el => {
            // On ne touche pas aux textes sources cachés
            if (el.parentElement.classList.contains('hidden-source-text')) return;
            el.classList.toggle('hidden', !el.classList.contains(`lang-${lang}`));
        });

        // Mettre à jour les attributs data sans supprimer les icônes éventuelles
        $$(`[data-${lang}]`).forEach(el => {
            const translatedText = el.getAttribute(`data-${lang}`);
            const textNode = Array.from(el.childNodes).find(node =>
                node.nodeType === Node.TEXT_NODE && node.textContent.trim()
            );

            if (textNode) {
                textNode.textContent = textNode.textContent.replace(/\S[\s\S]*\S|\S/, translatedText);
            } else {
                el.textContent = translatedText;
            }
        });

        // Attributs traduits : data-fr-alt / data-en-alt, data-fr-aria-label, data-fr-title...
        ['alt', 'aria-label', 'title'].forEach(attr => {
            $$(`[data-${lang}-${attr}]`).forEach(el => {
                el.setAttribute(attr, el.getAttribute(`data-${lang}-${attr}`));
            });
        });

        applyTheme(currentTheme());
        updateMenuLabel();
        updateCanvasToggleLabel();

        const closeBtn = $('#close-achievements');
        if (closeBtn) closeBtn.setAttribute('aria-label', I18N[lang].close);

        // Relancer l'animation de texte proprement
        startTypewriter(lang);
    }

    function startTypewriter(lang) {
        const textElement = $('.type-text');
        const sourceContainer = $('.hidden-source-text');

        if (!textElement || !sourceContainer) return;

        const sourceText = $(`.lang-${lang}`, sourceContainer);
        if (!sourceText) return;

        const textToType = sourceText.textContent.trim();
        const ghost = $('.type-ghost');
        if (ghost) ghost.textContent = textToType;

        if (typeWriterInterval) {
            clearInterval(typeWriterInterval);
            typeWriterInterval = null;
        }

        // Mouvement réduit : texte affiché d'un coup
        if (reducedMotion.matches) {
            textElement.textContent = textToType;
            return;
        }

        textElement.textContent = '';
        let charIndex = 0;

        typeWriterInterval = setInterval(() => {
            if (charIndex < textToType.length) {
                textElement.textContent += textToType.charAt(charIndex);
                charIndex++;
            } else {
                clearInterval(typeWriterInterval);
                typeWriterInterval = null;
            }
        }, 35);
    }

    if (langToggle) {
        langToggle.addEventListener('click', () => {
            currentLang = currentLang === 'fr' ? 'en' : 'fr';
            storageSet('lang', currentLang);
            updateLanguage(currentLang);

            // Met à jour les textes de la modale trophées immédiatement
            updateAchievementsUI();

            // Re-traduit les records et pourcentages d'échecs déjà chargés
            renderRecords('cc');
            renderRecords('li');
            ['cc', 'li'].forEach(prefix => ['bullet', 'blitz', 'rapid'].forEach(type => renderPercent(prefix, type)));

            // Widget anti-spam dans la nouvelle langue
            renderTurnstile();
        });
    }

    // --- 4. CANVAS DU HERO (réseau de neurones, ou pluie Matrix en easter egg) ---
    const canvas = $('#neural-canvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    const hero = $('#accueil');
    let rafId = null;
    let canvasPaused = false;
    let heroVisible = true;
    let width = 0;
    let height = 0;
    let particles = [];
    let drops = [];
    let canvasColors = { dot: 'rgb(167 139 250 / 0.5)', line: 'rgb(103 232 249 / 0.14)' };

    function readCanvasColors() {
        const styles = getComputedStyle(root);
        canvasColors = {
            dot: styles.getPropertyValue('--canvas-dot').trim() || canvasColors.dot,
            line: styles.getPropertyValue('--canvas-line').trim() || canvasColors.line
        };
    }

    function resizeCanvas() {
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        width = canvas.width = Math.max(1, Math.round(rect.width));
        height = canvas.height = Math.max(1, Math.round(rect.height));
    }

    function initParticles() {
        const count = width < 768 ? 30 : 80;
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            size: Math.random() * 2 + 1
        }));
    }

    function initDrops() {
        drops = Array.from({ length: Math.ceil(width / 16) }, () => 1);
    }

    function frameNeural() {
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = canvasColors.dot;
        ctx.strokeStyle = canvasColors.line;
        ctx.lineWidth = 1;

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();

            for (let j = i + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const distance = Math.hypot(p.x - p2.x, p.y - p2.y);
                if (distance < 150) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                }
            }
        }
    }

    const MATRIX_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+{}|:<>?';

    function frameMatrix() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = '#00FF41';
        ctx.font = '16px monospace';

        for (let i = 0; i < drops.length; i++) {
            const text = MATRIX_CHARS.charAt(Math.floor(Math.random() * MATRIX_CHARS.length));
            ctx.fillText(text, i * 16, drops[i] * 16);
            if (drops[i] * 16 > height && Math.random() > 0.975) drops[i] = 0;
            drops[i]++;
        }
    }

    function drawFrame() {
        if (isMatrixActive) frameMatrix(); else frameNeural();
    }

    function loop() {
        drawFrame();
        rafId = requestAnimationFrame(loop);
    }

    function shouldAnimate() {
        return !canvasPaused && heroVisible && !reducedMotion.matches && !document.hidden;
    }

    function syncCanvas() {
        if (hero) hero.classList.toggle('is-still', !shouldAnimate());
        if (!ctx) return;
        if (shouldAnimate()) {
            if (!rafId) rafId = requestAnimationFrame(loop);
        } else if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    // Image fixe quand l'animation ne tourne pas (pause, mouvement réduit)
    function drawStill() {
        if (!ctx) return;
        if (isMatrixActive) {
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, width, height);
            for (let i = 0; i < 60; i++) frameMatrix();
        } else {
            frameNeural();
        }
    }

    function refreshCanvas() {
        if (!ctx) return;
        readCanvasColors();
        resizeCanvas();
        if (isMatrixActive) {
            initDrops();
            ctx.clearRect(0, 0, width, height);
        } else {
            initParticles();
        }
        if (!shouldAnimate()) drawStill();
        syncCanvas();
    }

    function updateCanvasToggleLabel() {
        if (!canvasToggle) return;
        canvasToggle.classList.toggle('is-paused', canvasPaused);
        const label = $('.canvas-toggle-label', canvasToggle);
        if (label) label.textContent = canvasPaused ? t('canvasPlay') : t('canvasPause');
    }

    if (canvasToggle) {
        canvasToggle.addEventListener('click', () => {
            canvasPaused = !canvasPaused;
            updateCanvasToggleLabel();
            syncCanvas();
        });
    }

    if (hero && 'IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
            heroVisible = entry.isIntersecting;
            syncCanvas();
        }).observe(hero);
    }

    document.addEventListener('visibilitychange', syncCanvas);
    reducedMotion.addEventListener('change', refreshCanvas);

    let resizeTimer = null;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(refreshCanvas, 150);
    });

    // --- 5. SYSTÈME DE SUCCÈS (ACHIEVEMENTS) ---
    const achievementsData = {
        'chess': { icon: 'chess-knight', title_fr: 'Grand Maître', desc_fr: 'Trouver le secret du Cavalier (5 clics)', title_en: 'Grandmaster', desc_en: 'Find the Knight\'s secret (5 clicks)' },
        'matrix': { icon: 'terminal', title_fr: 'L\'Élu', desc_fr: 'Activer le mode Matrix (SUDO)', title_en: 'The One', desc_en: 'Activate Matrix mode (SUDO)' },
        'console': { icon: 'search', title_fr: 'Curieux', desc_fr: 'Inspecter la console', title_en: 'Curious', desc_en: 'Inspect the console' },
        'bonfire': { icon: 'flame', title_fr: 'Survivant', desc_fr: 'Allumer le feu de camp', title_en: 'Survivor', desc_en: 'Light the bonfire' },
        'binary': { icon: 'cpu', title_fr: 'Machine', desc_fr: 'Parler binaire (BIN)', title_en: 'Machine', desc_en: 'Speak binary (BIN)' },
        'nightowl': { icon: 'moon', title_fr: 'Oiseau de Nuit', desc_fr: 'Visiter entre minuit et 6h', title_en: 'Night Owl', desc_en: 'Visit between midnight and 6am' },
        'speed': { icon: 'zap', title_fr: 'Speedrunner', desc_fr: 'Scroller tout le site en < 2s', title_en: 'Speedrunner', desc_en: 'Scroll the whole site in < 2s' },
        'click': { icon: 'mouse', title_fr: 'Acharné', desc_fr: 'Cliquer 50 fois', title_en: 'Relentless', desc_en: 'Click 50 times' },
        'theme': { icon: 'palette', title_fr: 'Indécis', desc_fr: 'Changer de thème 10 fois', title_en: 'Undecided', desc_en: 'Switch theme 10 times' },
        'reset': { icon: 'rotate-cw', title_fr: 'Cycle Infini', desc_fr: 'Vous avez tout recommencé... volontairement ?', title_en: 'Infinite Loop', desc_en: 'You decided to start over... intentionally?' },
        'hall': { icon: 'trophy', title_fr: 'Hall des Succès', desc_fr: 'Vous avez découvert le Hall des Trophées.', title_en: 'Hall of Achievements', desc_en: 'You found the Trophy Hall.' },
        'completionist': { icon: 'crown', title_fr: 'Collectionneur Ultime', desc_fr: 'Obtenez tous les succès... du moins pour le moment.', title_en: 'Ultimate Collector', desc_en: 'Unlock all achievements... for now.' }
    };

    let userAchievements = {};
    try {
        userAchievements = JSON.parse(storageGet('ald_achievements')) || {};
    } catch (e) {
        userAchievements = {};
    }

    let completionistTriggered = false;

    function unlockAchievement(id) {
        // Évite le déblocage multiple du même succès
        if (userAchievements[id]) return;

        userAchievements[id] = true;
        storageSet('ald_achievements', JSON.stringify(userAchievements));

        const data = achievementsData[id];
        const title = currentLang === 'fr' ? data.title_fr : data.title_en;

        const message = currentLang === 'fr'
            ? `${t('achievementUnlocked')} : ${title}`
            : `${t('achievementUnlocked')}: ${title}`;

        showToast(message, data.icon, id === 'completionist' ? 'completionist' : 'achievement');
        updateAchievementsUI();

        // Vérifie si tous les succès sont débloqués
        if (id !== 'completionist') {
            const allUnlocked = Object.keys(achievementsData)
                .filter(k => k !== 'completionist')
                .every(k => userAchievements[k]);

            if (allUnlocked && !userAchievements.completionist && !completionistTriggered) {
                completionistTriggered = true;
                setTimeout(() => unlockAchievement('completionist'), 800);
            }
        }

        // Effets visuels du succès final
        if (id === 'completionist' && !$('.completionist-flash')) {
            const sparkle = document.createElement('div');
            sparkle.className = 'completionist-flash';
            document.body.appendChild(sparkle);
            setTimeout(() => sparkle.remove(), 2000);

            if (!reducedMotion.matches) {
                const confettiContainer = document.createElement('div');
                confettiContainer.className = 'confetti-container';
                document.body.appendChild(confettiContainer);

                for (let i = 0; i < 40; i++) {
                    const confetti = document.createElement('div');
                    const size = `${Math.random() * 8 + 4}px`;
                    confetti.className = 'confetti';
                    confetti.style.left = `${Math.random() * 100}%`;
                    confetti.style.width = size;
                    confetti.style.height = size;
                    confetti.style.animationDuration = `${Math.random() * 2 + 2}s`;
                    confetti.style.animationDelay = `${Math.random() * 0.5}s`;
                    confettiContainer.appendChild(confetti);
                }

                setTimeout(() => confettiContainer.remove(), 4000);
            }

            if (navigator.vibrate) navigator.vibrate([80, 50, 120]);
        }
    }

    // Notification (toast) : texte inséré comme texte, jamais comme HTML
    function showToast(message, iconName = 'info', variant = '') {
        const container = $('#toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = variant ? `toast toast--${variant}` : 'toast';
        const text = document.createElement('span');
        text.textContent = message;
        toast.append(icon(iconName), text);
        container.appendChild(toast);

        setTimeout(() => toast.remove(), 4000);
    }

    // Hall des Succès (<dialog> natif : Échap, focus et retour du focus gérés par le navigateur)
    const modal = $('#achievements-modal');
    const list = $('#achievements-list');
    const closeBtn = $('#close-achievements');
    const progressText = $('#progress-text');

    function updateAchievementsUI() {
        if (!list) return;

        list.replaceChildren();
        let unlockedCount = 0;
        const keys = Object.keys(achievementsData);

        keys.forEach(key => {
            const data = achievementsData[key];
            const isUnlocked = Boolean(userAchievements[key]);
            if (isUnlocked) unlockedCount++;

            const card = document.createElement('div');
            card.className = `achievement-card${isUnlocked ? ' unlocked' : ''}`;

            const iconBox = document.createElement('div');
            iconBox.className = 'ach-icon';
            iconBox.appendChild(icon(isUnlocked ? data.icon : 'lock'));

            const info = document.createElement('div');
            info.className = 'ach-info';
            const h3 = document.createElement('h3');
            h3.textContent = isUnlocked ? (currentLang === 'fr' ? data.title_fr : data.title_en) : '???';
            const p = document.createElement('p');
            p.textContent = isUnlocked ? (currentLang === 'fr' ? data.desc_fr : data.desc_en) : t('locked');
            info.append(h3, p);

            card.append(iconBox, info);
            list.appendChild(card);
        });

        if (progressText) progressText.textContent = `${unlockedCount}/${keys.length}`;
    }

    function openAchievements() {
        if (!modal || modal.open) return;
        if (typeof modal.showModal === 'function') modal.showModal();
        else modal.setAttribute('open', '');
    }

    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => modal.close());
    }

    // Fermeture au clic sur le fond là où closedby="any" n'est pas pris en charge
    if (modal && !('closedBy' in HTMLDialogElement.prototype)) {
        modal.addEventListener('click', (event) => {
            if (event.target !== modal) return;
            const r = modal.getBoundingClientRect();
            const inside = r.top <= event.clientY && event.clientY <= r.bottom && r.left <= event.clientX && event.clientX <= r.right;
            if (!inside) modal.close();
        });
    }

    // --- 6. EASTER EGGS ---

    // A. KNIGHT (5 clics sur le logo)
    const logoTrigger = $('#logo-trigger');
    let clickCount = 0;
    let clickTimer;

    function startChessRain() {
        const container = $('#chess-rain-container');
        if (!container || reducedMotion.matches) return;
        const pieces = ['♔', '♕', '♖', '♗', '♘', '♙'];

        const interval = setInterval(() => {
            const piece = document.createElement('div');
            piece.className = 'chess-piece-rain';
            piece.textContent = pieces[Math.floor(Math.random() * pieces.length)];
            piece.style.left = `${Math.random() * 100}%`;
            piece.style.animationDuration = `${Math.random() * 3 + 2}s`;
            container.appendChild(piece);
            setTimeout(() => piece.remove(), 5000);
        }, 100);

        setTimeout(() => clearInterval(interval), 5000);
    }

    if (logoTrigger) {
        logoTrigger.addEventListener('click', () => {
            clickCount++;
            clearTimeout(clickTimer);

            if (clickCount >= 5) {
                document.body.classList.toggle('gold-mode');

                if (document.body.classList.contains('gold-mode')) {
                    unlockAchievement('chess');
                    startChessRain();
                    showToast(t('goldOn'), 'chess-king');
                } else {
                    showToast(t('goldOff'));
                }

                clickCount = 0;
            }

            clickTimer = setTimeout(() => { clickCount = 0; }, 500);
        });
    }

    // B. CODES CLAVIER (TROPHY, SUDO/HACK, BIN, RESET), ignorés pendant la saisie dans un champ
    let keyBuffer = '';
    const binaryBackup = new Map();

    document.addEventListener('keydown', (e) => {
        if (e.target.closest && e.target.closest('input, textarea, [contenteditable="true"]')) return;
        if (!e.key || e.key.length !== 1) return;

        keyBuffer = (keyBuffer + e.key.toUpperCase()).slice(-10);

        if (keyBuffer.includes('RESET')) {
            storageRemove('ald_achievements');
            storageRemove('theme_count');
            userAchievements = {};
            completionistTriggered = false;
            unlockAchievement('reset');
            updateAchievementsUI();
            keyBuffer = '';
            return;
        }

        if (keyBuffer.includes('TROPHY')) {
            openAchievements();
            unlockAchievement('hall');
            updateAchievementsUI();
            keyBuffer = '';
            return;
        }

        // MATRIX
        if (keyBuffer.includes('SUDO') || keyBuffer.includes('HACK')) {
            document.body.classList.toggle('matrix-mode');
            isMatrixActive = document.body.classList.contains('matrix-mode');

            if (isMatrixActive) {
                unlockAchievement('matrix');
                showToast(t('matrixOn'), 'terminal');
            } else {
                showToast(t('matrixOff'));
            }

            refreshCanvas();
            keyBuffer = '';
            return;
        }

        // BINARY
        if (keyBuffer.includes('BIN')) {
            $$('h1, h2, h3, a').forEach(el => {
                // On sauvegarde le HTML pour ne pas perdre les icônes ni les <span class="lang-fr/en"> au retour
                if (!binaryBackup.has(el)) binaryBackup.set(el, el.innerHTML);

                el.textContent = el.innerText
                    .split('')
                    .map(c => c.charCodeAt(0).toString(2))
                    .join(' ')
                    .substring(0, 20);

                setTimeout(() => {
                    if (binaryBackup.has(el)) {
                        el.innerHTML = binaryBackup.get(el);
                        binaryBackup.delete(el);
                    }
                }, 4000);
            });

            unlockAchievement('binary');
            showToast(t('binary'), 'cpu');
            keyBuffer = '';
        }
    });

    // C. CONSOLE
    console.log(`%c ${t('consoleHello')}`, 'font-size: 20px; font-weight: bold; color: #6D28D9;');
    console.log(`%c ${t('consoleBody')}`, 'font-size: 14px; color: #0EA5E9;');

    // Détection de l'ouverture de la console
    (function detectConsoleOpen() {
        let consoleOpened = false;

        setInterval(() => {
            const threshold = 160;
            const isOpen =
                window.outerWidth - window.innerWidth > threshold ||
                window.outerHeight - window.innerHeight > threshold;

            if (isOpen && !consoleOpened) {
                consoleOpened = true;
                unlockAchievement('console');
            }
        }, 1000);
    })();

    // D. BONFIRE (clic sur ©)
    const copyrightTrigger = $('#copyright-trigger');
    const bonfireOverlay = $('#bonfire-overlay');

    if (copyrightTrigger && bonfireOverlay) {
        copyrightTrigger.addEventListener('click', () => {
            unlockAchievement('bonfire');
            bonfireOverlay.classList.add('active');

            if (!reducedMotion.matches) {
                for (let i = 0; i < 50; i++) {
                    setTimeout(() => {
                        const ember = document.createElement('div');
                        ember.className = 'ember';
                        ember.style.left = `${50 + (Math.random() * 20 - 10)}%`;
                        ember.style.animationDuration = `${Math.random() * 2 + 1}s`;
                        bonfireOverlay.appendChild(ember);
                        setTimeout(() => ember.remove(), 3000);
                    }, i * 100);
                }
            }

            setTimeout(() => bonfireOverlay.classList.remove('active'), 4000);
        });
    }

    // E. AUTRES SUCCÈS
    function trackThemeSwitch() {
        const themeCount = (parseInt(storageGet('theme_count'), 10) || 0) + 1;
        storageSet('theme_count', themeCount);
        if (themeCount >= 10) unlockAchievement('theme');
    }

    const hour = new Date().getHours();
    if (hour >= 0 && hour < 6) unlockAchievement('nightowl');

    let totalClicks = 0;
    window.addEventListener('click', () => {
        totalClicks++;
        if (totalClicks >= 50) unlockAchievement('click');
    });

    // --- 7. DÉFILEMENT : progression, barre de navigation, lien actif, Speedrunner ---
    const progressBar = $('#scroll-progress');
    const sections = $$('main section[id]');
    const navLinks = $$('.nav-link');
    let scrollStart = 0;
    let speedUnlocked = false;
    let scrollTicking = false;

    function onScroll() {
        const scrollTop = window.scrollY;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = scrollHeight > 0 ? scrollTop / scrollHeight : 0;

        if (progressBar) progressBar.style.setProperty('--progress', scrolled.toFixed(4));
        if (navbar) navbar.classList.toggle('scrolled', scrollTop > 50);

        // ScrollSpy (lien actif)
        const scrollPos = scrollTop + window.innerHeight / 3;
        let current = '';
        sections.forEach(section => {
            if (scrollPos >= section.offsetTop && scrollPos < section.offsetTop + section.offsetHeight) {
                current = section.id;
            }
        });

        navLinks.forEach(link => {
            const isActive = Boolean(current) && link.getAttribute('href') === `#${current}`;
            link.classList.toggle('active', isActive);
            if (isActive) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        });

        // Succès « Speedrunner »
        if (scrollTop <= 10) {
            scrollStart = performance.now();
            speedUnlocked = false;
        } else if (scrolled >= 0.99) {
            const elapsed = (performance.now() - scrollStart) / 1000;
            if (elapsed < 2 && !speedUnlocked) {
                speedUnlocked = true;
                unlockAchievement('speed');
            }
        }

        scrollTicking = false;
    }

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(onScroll);
        }
    }, { passive: true });

    // --- 8. INTERFACE ---

    // Menu mobile
    function updateMenuLabel() {
        if (!mobileMenuBtn || !mobileMenu) return;
        const isOpen = !mobileMenu.classList.contains('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
        mobileMenuBtn.setAttribute('aria-label', isOpen ? t('menuClose') : t('menuOpen'));
    }

    function setMenu(open) {
        if (!mobileMenu) return;
        mobileMenu.classList.toggle('hidden', !open);
        updateMenuLabel();
    }

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => setMenu(mobileMenu.classList.contains('hidden')));
        $$('.mobile-link').forEach(link => link.addEventListener('click', () => setMenu(false)));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !mobileMenu.classList.contains('hidden')) {
                setMenu(false);
                mobileMenuBtn.focus();
            }
        });
    }

    // Apparition au défilement (contenu visible sans JS)
    const revealEls = $$('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealEls.forEach(el => observer.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('active'));
    }

    // Onglets de projets (Développement / Projets de vie)
    const btnProg = $('#btn-prog');
    const btnLife = $('#btn-life');
    const groupProg = $('#prog-projects');
    const groupLife = $('#life-projects');

    function activateTab(which, focus = false) {
        if (!btnProg || !btnLife || !groupProg || !groupLife) return;
        const life = which === 'life';

        btnProg.classList.toggle('active', !life);
        btnLife.classList.toggle('active', life);
        btnProg.setAttribute('aria-selected', String(!life));
        btnLife.setAttribute('aria-selected', String(life));
        btnProg.tabIndex = life ? -1 : 0;
        btnLife.tabIndex = life ? 0 : -1;
        groupProg.classList.toggle('hidden', life);
        groupLife.classList.toggle('hidden', !life);

        if (focus) (life ? btnLife : btnProg).focus();
        if (life) updateChessRatings();
    }

    if (btnProg && btnLife) {
        activateTab('prog');
        btnProg.addEventListener('click', () => activateTab('prog'));
        btnLife.addEventListener('click', () => activateTab('life'));

        [btnProg, btnLife].forEach(tab => {
            tab.addEventListener('keydown', (e) => {
                if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
                    e.preventDefault();
                    let target = tab === btnProg ? 'life' : 'prog';
                    if (e.key === 'Home') target = 'prog';
                    if (e.key === 'End') target = 'life';
                    activateTab(target, true);
                }
            });
        });
    }

    // Liens internes vers une carte projet (ex. plan d'entraînement -> Chess Insights)
    // Ouvre le bon onglet de projets si besoin, fait défiler jusqu'à la carte
    // et la met brièvement en surbrillance.
    function goToAnchor(hash, smooth = true) {
        let target = null;

        try {
            target = document.querySelector(hash);
        } catch (err) {
            return false;
        }

        if (!target) return false;

        if (groupLife && groupLife.contains(target) && groupLife.classList.contains('hidden')) activateTab('life');
        if (groupProg && groupProg.contains(target) && groupProg.classList.contains('hidden')) activateTab('prog');

        // Force l'apparition si l'animation « reveal » n'a pas encore eu lieu
        target.classList.add('active');

        requestAnimationFrame(() => {
            target.scrollIntoView({
                behavior: smooth && !reducedMotion.matches ? 'smooth' : 'auto',
                block: 'start'
            });

            target.classList.remove('target-flash');
            void target.offsetWidth;
            target.classList.add('target-flash');
            setTimeout(() => target.classList.remove('target-flash'), 1900);
        });

        if (history.replaceState) history.replaceState(null, '', hash);

        return true;
    }

    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#proj-"]');
        if (!link) return;
        e.preventDefault();
        goToAnchor(link.getAttribute('href'));
    });

    if (/^#proj-/.test(window.location.hash)) {
        setTimeout(() => goToAnchor(window.location.hash, false), 300);
    }

    // Boutons « Détails » (appelés depuis le HTML)
    window.toggleDetails = function (id, btnElement) {
        const el = document.getElementById(id);
        if (el) el.classList.toggle('hidden');
        if (btnElement) {
            const expanded = el ? !el.classList.contains('hidden') : false;
            btnElement.classList.toggle('active', expanded);
            btnElement.setAttribute('aria-expanded', String(expanded));
        }
    };

    // --- 9. ÉCHECS EN LIGNE : classements chess.com + Lichess en direct ---
    // Change les pseudos ici si besoin.
    const CHESS_ACCOUNTS = {
        chesscom: 'AntoLDonne',
        lichess: 'Skael90'
    };
    const CHESS_GOAL = 2500;          // objectif affiché par les barres
    let chessRatingsLoaded = false;

    // Les données des API sont toujours converties en nombres et insérées comme texte
    const toRating = (value) => {
        const n = Number(value);
        return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
    };

    const chessValues = { cc: {}, li: {} };

    function renderPercent(prefix, type) {
        const el = document.getElementById(`${prefix}-${type}-pct`);
        const value = chessValues[prefix][type];
        if (!el) return;
        if (!value) {
            el.textContent = '--';
            return;
        }
        const pct = Math.min(Math.round((value / CHESS_GOAL) * 100), 100);
        el.textContent = currentLang === 'fr' ? `${pct}\u00a0%` : `${pct}%`;
    }

    function setRatingBar(prefix, type, rating) {
        const bar = document.getElementById(`${prefix}-${type}-bar`);
        const text = document.getElementById(`${prefix}-${type}-rating`);
        if (!bar || !text) return;

        const value = toRating(rating);
        const ratio = Math.min(value / CHESS_GOAL, 1);

        chessValues[prefix][type] = value;
        renderPercent(prefix, type);
        text.textContent = value ? String(value) : '--';
        bar.style.setProperty('--p', '0');
        setTimeout(() => bar.style.setProperty('--p', ratio.toFixed(3)), 50);
    }

    const chessRecords = { cc: [], li: [] };

    function renderRecords(prefix) {
        const el = document.getElementById(`${prefix}-records`);
        const records = chessRecords[prefix];
        if (!el || !records.length) return;

        const names = t('recordNames');
        const parts = [icon('trophy'), document.createTextNode(t('records'))];

        records.forEach(r => {
            const item = document.createElement('span');
            const strong = document.createElement('strong');
            strong.textContent = String(r.best);
            item.append(document.createTextNode(`${names[r.type]} `), strong);
            parts.push(item);
        });

        el.replaceChildren(...parts);
    }

    async function updateChessComRatings() {
        try {
            const user = encodeURIComponent(CHESS_ACCOUNTS.chesscom.toLowerCase());
            const response = await fetch(`https://api.chess.com/pub/player/${user}/stats`);
            if (!response.ok) return;

            const data = await response.json();
            const records = [];

            [['bullet', 'chess_bullet'], ['blitz', 'chess_blitz'], ['rapid', 'chess_rapid']].forEach(([type, key]) => {
                setRatingBar('cc', type, data[key]?.last?.rating);
                const best = toRating(data[key]?.best?.rating);
                if (best) records.push({ type, best });
            });

            chessRecords.cc = records;
            renderRecords('cc');
        } catch (e) {
            console.error('Chess.com API Error', e);
        }
    }

    async function updateLichessRatings() {
        const user = encodeURIComponent(CHESS_ACCOUNTS.lichess);

        try {
            const response = await fetch(`https://lichess.org/api/user/${user}`);
            if (response.ok) {
                const data = await response.json();
                ['bullet', 'blitz', 'rapid'].forEach(type => {
                    setRatingBar('li', type, data.perfs?.[type]?.rating);
                });
            }
        } catch (e) {
            console.error('Lichess API Error', e);
        }

        // Records : meilleur classement atteint, via l'API « perf » (indépendante de l'historique)
        try {
            const perfs = await Promise.all(['bullet', 'blitz', 'rapid'].map(async (type) => {
                const response = await fetch(`https://lichess.org/api/user/${user}/perf/${type}`);
                if (!response.ok) return { type, best: 0 };
                const data = await response.json();
                return { type, best: toRating(data.stat?.highest?.int) };
            }));

            chessRecords.li = perfs.filter(r => r.best);
            renderRecords('li');
        } catch (e) {
            console.error('Lichess perf Error', e);
        }

        // Courbe d'évolution (blitz + bullet), un point par mois
        try {
            const response = await fetch(`https://lichess.org/api/user/${user}/rating-history`);
            if (!response.ok) return;

            const history = await response.json();
            if (!Array.isArray(history)) return;

            drawLichessHistory(history);
        } catch (e) {
            console.error('Lichess history Error', e);
        }
    }

    function drawLichessHistory(history) {
        const svg = document.getElementById('lichess-spark');
        if (!svg) return;

        // points Lichess : [année, mois (0-11), jour, classement]
        const monthly = name => {
            const perf = history.find(h => h.name === name);
            if (!perf || !Array.isArray(perf.points) || !perf.points.length) return [];

            const byMonth = new Map();
            perf.points.forEach(([y, m, , r]) => {
                const year = Number(y);
                const month = Number(m);
                const rating = toRating(r);
                if (Number.isFinite(year) && Number.isFinite(month) && rating) {
                    byMonth.set(year * 12 + month, rating);   // garde la dernière valeur du mois
                }
            });

            return [...byMonth.entries()].sort((a, b) => a[0] - b[0]);
        };

        const series = [
            { cls: 'spark-blitz', pts: monthly('Blitz') },
            { cls: 'spark-bullet', pts: monthly('Bullet') }
        ].filter(s => s.pts.length > 1);

        // Moins de 3 mois d'historique : la courbe ne serait pas lisible, on la laisse masquée
        const MIN_MONTHS = 3;
        const history_block = svg.closest('.chess-history');
        const months = series.length ? Math.max(...series.map(s => s.pts.length)) : 0;

        if (months < MIN_MONTHS) {
            if (history_block) history_block.classList.add('hidden');
            return;
        }

        if (history_block) history_block.classList.remove('hidden');

        const all = series.flatMap(s => s.pts);
        const minT = Math.min(...all.map(p => p[0]));
        const maxT = Math.max(...all.map(p => p[0]));
        const minR = Math.min(...all.map(p => p[1])) - 50;
        const maxR = Math.max(...all.map(p => p[1])) + 50;

        const x = tm => maxT === minT ? 150 : ((tm - minT) / (maxT - minT)) * 296 + 2;
        const y = r => 78 - ((r - minR) / (maxR - minR)) * 74;

        const lines = series.map(s => {
            const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
            polyline.setAttribute('class', s.cls);
            polyline.setAttribute('vector-effect', 'non-scaling-stroke');
            polyline.setAttribute('points', s.pts.map(p => `${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join(' '));
            return polyline;
        });

        svg.replaceChildren(...lines);

        const period = document.getElementById('lichess-period');
        if (period) {
            const fmt = tm => `${String((tm % 12) + 1).padStart(2, '0')}/${Math.floor(tm / 12)}`;
            period.textContent = `${fmt(minT)} → ${fmt(maxT)}`;
        }
    }

    function updateChessRatings() {
        if (chessRatingsLoaded) return;
        chessRatingsLoaded = true;
        updateChessComRatings();
        updateLichessRatings();
    }

    // --- 10. EFFET « HACKER » SUR LE NOM ---
    const hackerText = $('.hacker-text');

    if (hackerText && !reducedMotion.matches) {
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        const original = hackerText.dataset.value;
        let iter = 0;

        const interval = setInterval(() => {
            hackerText.textContent = original.split('').map((l, i) => {
                if (i < iter || l === ' ') return original[i];
                return letters[Math.floor(Math.random() * letters.length)];
            }).join('');

            if (iter >= original.length) {
                clearInterval(interval);
                hackerText.textContent = original;
            }

            iter += 1 / 3;
        }, 30);
    }

    // --- 11. FORMULAIRE CONTACT SANS REDIRECTION ---
    const form = $('#contact-form');

    // Cloudflare Turnstile (mode explicite) : chargé seulement si la site key est renseignée,
    // à l'approche de la section Contact. Le jeton est envoyé à Formspree sous le nom
    // « cf-turnstile-response » ; Formspree le vérifie avec la clé secrète.
    const turnstileEnabled = Boolean(TURNSTILE_SITE_KEY) && TURNSTILE_SITE_KEY !== 'À_REMPLACER';
    const turnstileBox = $('#turnstile-widget');
    let turnstileWidgetId = null;
    let turnstileToken = '';
    let turnstileRequested = false;
    let turnstileFailed = false;

    function renderTurnstile() {
        if (!turnstileEnabled || !turnstileBox || !window.turnstile) return;

        // La langue et le thème sont fixés au rendu : on recrée le widget s'il existe déjà
        if (turnstileWidgetId !== null) {
            try { window.turnstile.remove(turnstileWidgetId); } catch (e) { /* déjà retiré */ }
            turnstileWidgetId = null;
        }

        turnstileToken = '';
        turnstileWidgetId = window.turnstile.render(turnstileBox, {
            sitekey: TURNSTILE_SITE_KEY,
            language: currentLang,
            theme: currentTheme(),
            size: 'flexible',
            action: 'contact',
            callback: (token) => { turnstileToken = token; },
            'expired-callback': () => { turnstileToken = ''; },
            'error-callback': () => { turnstileToken = ''; }
        });
    }

    function loadTurnstile() {
        if (!turnstileEnabled || !turnstileBox || turnstileRequested) return;
        turnstileRequested = true;
        turnstileBox.hidden = false;

        window.onTurnstileLoad = renderTurnstile;
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad';
        script.async = true;
        script.defer = true;
        script.onerror = () => { turnstileFailed = true; };
        document.head.appendChild(script);
    }

    function resetTurnstile() {
        turnstileToken = '';
        if (window.turnstile && turnstileWidgetId !== null) {
            try { window.turnstile.reset(turnstileWidgetId); } catch (e) { renderTurnstile(); }
        }
    }

    if (turnstileEnabled && form) {
        if ('IntersectionObserver' in window) {
            const contactObserver = new IntersectionObserver((entries) => {
                if (entries.some(entry => entry.isIntersecting)) {
                    loadTurnstile();
                    contactObserver.disconnect();
                }
            }, { rootMargin: '600px 0px' });
            contactObserver.observe(form);
        } else {
            loadTurnstile();
        }
        form.addEventListener('focusin', loadTurnstile, { once: true });
    }

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = $('button[type="submit"]', form);
            const formData = new FormData(form);

            // Envoi bloqué tant que le widget Turnstile n'est pas validé
            if (turnstileEnabled) {
                let token = turnstileToken;
                if (!token && window.turnstile && turnstileWidgetId !== null) {
                    token = window.turnstile.getResponse(turnstileWidgetId) || '';
                }

                if (!token) {
                    const unavailable = turnstileFailed || (turnstileRequested && !window.turnstile);
                    showToast(t(unavailable ? 'captchaUnavailable' : 'captchaRequired'), 'triangle-alert');
                    loadTurnstile();
                    return;
                }

                formData.set('cf-turnstile-response', token);
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.setAttribute('aria-busy', 'true');
            }

            try {
                const response = await fetch(form.action, {
                    method: form.method,
                    headers: { 'Accept': 'application/json' },
                    body: formData
                });

                if (response.ok) {
                    showToast(t('formSuccess'), 'check');
                    form.reset();
                } else {
                    showToast(t('formError'), 'triangle-alert');
                }
            } catch (error) {
                showToast(t('formNetwork'), 'x');
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.removeAttribute('aria-busy');
                }

                // Un jeton Turnstile ne sert qu'une fois : nouveau défi après chaque envoi
                if (turnstileEnabled) resetTurnstile();
            }
        });
    }

    // --- 12. BOUTONS MAGNÉTIQUES (hero) ---
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

    $$('.cta-group .btn').forEach(btn => {
        btn.addEventListener('pointermove', (e) => {
            if (!finePointer.matches || reducedMotion.matches) return;
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${(x * 0.18).toFixed(1)}px, ${(y * 0.25).toFixed(1)}px)`;
        });
        btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });

    // --- 13. INITIALISATION ---
    updateLanguage(currentLang);
    updateAchievementsUI();
    refreshCanvas();
    onScroll();
});
