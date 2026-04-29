// ATAC Platform - Interactive Features

// ====================
// i18n - Internationalization
// ====================
const i18n = {
    currentLang: 'ru',
    translations: {},

    async loadLanguage(lang) {
        try {
            const response = await fetch(`i18n/${lang}.json`);
            this.translations[lang] = await response.json();
            return this.translations[lang];
        } catch (error) {
            console.error(`Failed to load language ${lang}:`, error);
            return null;
        }
    },

    async setLanguage(lang) {
        if (!this.translations[lang]) {
            await this.loadLanguage(lang);
        }
        this.currentLang = lang;
        this.updatePageContent();
        localStorage.setItem('atac-language', lang);
        document.documentElement.lang = lang === 'uk' ? 'uk' : (lang === 'en' ? 'en' : 'ru');
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === lang);
        });
    },

    updatePageContent() {
        const t = this.translations[this.currentLang];
        if (!t) return;
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.dataset.i18n;
            const value = this.getNestedValue(t, key);
            if (value) el.textContent = value;
        });
        if (window.dealsChart) this.updateChartLabels();
    },

    getNestedValue(obj, path) {
        return path.split('.').reduce((acc, part) => {
            if (acc && typeof acc === 'object') {
                if (!isNaN(part) && Array.isArray(acc)) return acc[parseInt(part)];
                return acc[part];
            }
            return undefined;
        }, obj);
    },

    updateChartLabels() {
        const t = this.translations[this.currentLang];
        if (!t || !window.dealsChart) return;
        window.dealsChart.data.datasets[0].label = t.deals?.chartDeals || 'Сделки';
        window.dealsChart.data.datasets[1].label = t.deals?.chartVolume || 'Объём (тонн)';
        window.dealsChart.update();
    }
};

// ====================
// Counter Animation
// ====================
function animateCounters() {
    document.querySelectorAll('.counter').forEach(counter => {
        const target = parseFloat(counter.dataset.target);
        const prefix = counter.dataset.prefix || '';
        const suffix = counter.dataset.suffix || '';
        const duration = 2000;
        const startTime = performance.now();
        
        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = target * easeOutQuart;
            
            counter.textContent = prefix + (target % 1 !== 0 ? current.toFixed(1) : Math.floor(current)) + suffix;
            
            if (progress < 1) requestAnimationFrame(update);
            else counter.textContent = prefix + target + suffix;
        }
        requestAnimationFrame(update);
    });
}

// ====================
// Chart.js
// ====================
function initChart() {
    const ctx = document.getElementById('dealsChart');
    if (!ctx) return;

    window.dealsChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн'],
            datasets: [{
                label: 'Сделки',
                data: [12, 19, 15, 25, 22, 30],
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#3b82f6',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7
            }, {
                label: 'Объём (тонн)',
                data: [2500, 4200, 3800, 5100, 4800, 6200],
                borderColor: '#22c55e',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#22c55e',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7,
                yAxisID: 'y1'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: {
                    labels: { color: '#f5f5f7', font: { family: 'Inter', size: 12 } }
                }
            },
            scales: {
                x: { ticks: { color: '#8a8a9a', font: { family: 'Inter' } }, grid: { color: 'rgba(42, 42, 58, 0.5)' } },
                y: { ticks: { color: '#8a8a9a', font: { family: 'Inter' } }, grid: { color: 'rgba(42, 42, 58, 0.5)' }, position: 'left' },
                y1: { ticks: { color: '#8a8a9a', font: { family: 'Inter' } }, grid: { display: false }, position: 'right' }
            }
        }
    });
}

// ====================
// Deals Filter
// ====================
function initDealsFilter() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            document.querySelectorAll('.table-row').forEach(row => {
                const status = row.dataset.status;
                if (filter === 'all' || status === filter) {
                    row.style.display = '';
                    row.style.animation = 'fadeInUp 0.5s ease forwards';
                } else {
                    row.style.display = 'none';
                }
            });
        });
    });
}

// ====================
// Mobile Menu
// ====================
function initMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const mobileMenu = document.querySelector('.mobile-menu');
    if (!menuBtn || !mobileMenu) return;

    menuBtn.addEventListener('click', () => {
        menuBtn.classList.toggle('active');
        mobileMenu.classList.toggle('active');
        document.body.classList.toggle('menu-open');
    });

    document.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', () => {
            menuBtn.classList.remove('active');
            mobileMenu.classList.remove('active');
            document.body.classList.remove('menu-open');
        });
    });
}

// ====================
// Smooth Scroll
// ====================
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
            }
        });
    });
}

// ====================
// Header Scroll Effect
// ====================
function initHeaderScroll() {
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.pageYOffset > 100);
    });
}

// ====================
// Progress Bar
// ====================
function initProgressBar() {
    const progressFill = document.querySelector('.progress-fill');
    if (progressFill) setTimeout(() => progressFill.style.width = '75%', 1000);
}

// ====================
// Language Switcher
// ====================
function initLanguageSwitcher() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => i18n.setLanguage(btn.dataset.lang));
    });
}

// ====================
// Initialize Everything
// ====================
document.addEventListener('DOMContentLoaded', async () => {
    AOS.init({ duration: 800, once: true, offset: 100, easing: 'ease-out-cubic' });
    const savedLang = localStorage.getItem('atac-language') || 'ru';
    await i18n.setLanguage(savedLang);
    initChart();
    initDealsFilter();
    initMobileMenu();
    initSmoothScroll();
    initHeaderScroll();
    initProgressBar();
    initLanguageSwitcher();
    setTimeout(animateCounters, 500);
});

// Ripple effect
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.cssText = `
            position: absolute; border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
            width: ${size}px; height: ${size}px;
            left: ${e.clientX - rect.left - size / 2}px;
            top: ${e.clientY - rect.top - size / 2}px;
            pointer-events: none; transform: scale(0);
            animation: ripple 0.6s ease-out;
        `;
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    });
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple { to { transform: scale(2); opacity: 0; } }
    @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
    @keyframes pulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
        50% { box-shadow: 0 0 0 15px rgba(59, 130, 246, 0); }
    }
    .pulse-animation { animation: pulse 2s infinite; }
    .search-animation { display: inline-block; animation: searchPulse 1.5s ease-in-out infinite; }
    @keyframes searchPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
`;
document.head.appendChild(style);