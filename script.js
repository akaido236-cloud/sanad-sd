/**
 * تطبيق سَنَدْ - Core Logic
 */

const app = (function () {
    // State
    let currentView = 'home';
    let isDarkMode = false;
    let contacts = [];
    let articles = [];

    // Initialize the application
    function init() {
        lucide.createIcons();
        initData();
        setupRouting();
        setupRippleEffect();
        setupTheme();
        
        // Initial render
        renderContacts('all');
        renderArticles();
        
        // Bind search
        const searchInput = document.getElementById('contact-search');
        const filterSelect = document.getElementById('contact-filter');
        
        if (searchInput) searchInput.addEventListener('input', handleContactSearch);
        if (filterSelect) filterSelect.addEventListener('change', handleContactSearch);

        // Remove Loader
        setTimeout(() => {
            const loader = document.getElementById('page-loader');
            if (loader) {
                loader.classList.add('opacity-0');
                setTimeout(() => loader.remove(), 300);
            }
        }, 800);
    }

    // --- Mock Data ---
    function initData() {
        contacts = [
            { id: 1, name: 'الجرائم الإلكترونية', phone: '1908', category: 'cyber', desc: 'لتقديم البلاغات والتعامل مع التنمر الإلكتروني والابتزاز.', icon: 'monitor-x' },
            { id: 2, name: 'خط مساندة الطفل', phone: '116111', category: 'social', desc: 'استشارات ودعم نفسي فوري للأطفال والمراهقين.', icon: 'baby' },
            { id: 3, name: 'الأمن العام (الشرطة)', phone: '999', category: 'police', desc: 'للحالات الطارئة والتهديدات الجسدية الفورية.', icon: 'shield-alert' },
            { id: 4, name: 'الحماية الأسرية', phone: '1919', category: 'social', desc: 'للبلاغات المتعلقة بالعنف والتنمر الأسري.', icon: 'home' },
            { id: 5, name: 'الاستشارات النفسية (تطبيق قريبون)', phone: '920033360', category: 'social', desc: 'لتقديم الدعم النفسي المتخصص عبر الهاتف.', icon: 'phone-forwarded' }
        ];

        articles = [
            { id: 1, title: 'كيف تكتشف أن طفلك يتعرض للتنمر؟', image: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=600&q=80', tag: 'الأسرة' },
            { id: 2, title: 'الخطوات القانونية عند التعرض للابتزاز', image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&q=80', tag: 'قانون' },
            { id: 3, title: 'بناء الثقة بالنفس بعد التنمر', image: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=600&q=80', tag: 'دعم نفسي' }
        ];
    }

    // --- Routing & Views ---
    function setupRouting() {
        // Handle hash changes for basic SPA routing
        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.replace('#', '') || 'home';
            navigate(hash);
        });

        // Set initial route based on URL hash
        const initialHash = window.location.hash.replace('#', '');
        if (initialHash) {
            navigate(initialHash, false);
        } else {
            navigate('home', false);
        }
    }

    function navigate(viewId, updateHash = true) {
        const viewElement = document.getElementById(`view-${viewId}`);
        if (!viewElement) return;

        // Hide current view with fade out
        const currentViewElement = document.getElementById(`view-${currentView}`);
        if (currentViewElement) {
            currentViewElement.classList.remove('active');
            currentViewElement.classList.add('hidden');
            currentViewElement.classList.remove('opacity-100');
        }

        // Show new view with fade in
        viewElement.classList.remove('hidden');
        // Small delay to allow display:block to apply before animating opacity
        setTimeout(() => {
            viewElement.classList.add('active');
            viewElement.classList.add('opacity-100');
        }, 10);

        currentView = viewId;
        
        if (updateHash) {
            window.location.hash = viewId;
        }

        // Update Navbar Active State
        document.querySelectorAll('.nav-link').forEach(link => {
            const isActive = link.dataset.view === viewId;
            link.classList.toggle('text-primary-600', isActive);
            link.classList.toggle('text-slate-600', !isActive);
        });
        
        // Ensure screen starts at top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // --- Theme (Dark/Light mode toggle - basic setup for future expansion) ---
    function setupTheme() {
        // Just UI toggle for now, Tailwind dark mode class can be toggled on documentElement
        isDarkMode = localStorage.getItem('theme') === 'dark';
        applyTheme();
    }

    function toggleTheme() {
        isDarkMode = !isDarkMode;
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
        applyTheme();
        showToast(isDarkMode ? 'تم تفعيل الوضع الليلي' : 'تم تفعيل الوضع النهاري', 'info');
    }

    function applyTheme() {
        const html = document.documentElement;
        const desktopIcon = document.getElementById('theme-icon');
        const mobileIcon = document.getElementById('theme-icon-mobile');

        if (isDarkMode) {
            html.classList.add('dark'); // Prepares for full dark mode styling if added to tailwind config
            if (desktopIcon) desktopIcon.setAttribute('data-lucide', 'sun');
            if (mobileIcon) mobileIcon.setAttribute('data-lucide', 'sun');
        } else {
            html.classList.remove('dark');
            if (desktopIcon) desktopIcon.setAttribute('data-lucide', 'moon');
            if (mobileIcon) mobileIcon.setAttribute('data-lucide', 'moon');
        }
        lucide.createIcons();
    }

    function toggleMobileMenu() {
        const menu = document.getElementById('mobile-menu');
        if (menu.classList.contains('hidden')) {
            menu.classList.remove('hidden');
            menu.classList.add('animate-fade-in');
        } else {
            menu.classList.add('hidden');
        }
    }

    // --- UI Interactions ---
    function setupRippleEffect() {
        document.addEventListener('click', function (e) {
            const target = e.target.closest('.btn-primary, .btn-secondary, button');
            if (!target) return;

            const circle = document.createElement('span');
            const diameter = Math.max(target.clientWidth, target.clientHeight);
            const radius = diameter / 2;

            circle.style.width = circle.style.height = `${diameter}px`;
            circle.style.left = `${e.clientX - target.getBoundingClientRect().left - radius}px`;
            circle.style.top = `${e.clientY - target.getBoundingClientRect().top - radius}px`;
            circle.classList.add('ripple');

            const existingRipple = target.querySelector('.ripple');
            if (existingRipple) {
                existingRipple.remove();
            }

            target.appendChild(circle);
            
            setTimeout(() => {
                circle.remove();
            }, 600);
        });
    }

    // Toast Notification System
    function showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        
        let bgColor = 'bg-slate-800';
        let icon = 'check-circle';
        let iconColor = 'text-green-400';

        if (type === 'error') {
            icon = 'alert-circle';
            iconColor = 'text-red-400';
        } else if (type === 'info') {
            icon = 'info';
            iconColor = 'text-blue-400';
        }

        toast.className = `toast flex items-center gap-3 w-full p-4 rounded-xl shadow-lg ${bgColor} text-white`;
        toast.innerHTML = `
            <i data-lucide="${icon}" class="w-5 h-5 flex-shrink-0 ${iconColor}"></i>
            <p class="text-sm font-medium">${message}</p>
        `;

        container.appendChild(toast);
        lucide.createIcons({ root: toast });

        // Auto remove
        setTimeout(() => {
            toast.classList.add('hiding');
            setTimeout(() => {
                toast.remove();
            }, 400);
        }, 4000);
    }

    // --- Specific Features Logic ---
    function bookSession(type) {
        let typeName = type === 'text' ? 'النصية' : type === 'audio' ? 'الصوتية' : 'المرئية';
        showToast(`جاري حجز وتجهيز الجلسة ${typeName} بسرية تامة...`, 'success');
        
        // Simulate loading state
        setTimeout(() => {
            showToast('تم تهيئة الغرفة بأمان، سيتم تحويلك الآن.', 'info');
        }, 2000);
    }

    function renderContacts(filterType = 'all', searchQuery = '') {
        const container = document.getElementById('contacts-list');
        if (!container) return;

        container.innerHTML = '';
        
        const filtered = contacts.filter(c => {
            const matchFilter = filterType === 'all' || c.category === filterType;
            const matchSearch = c.name.includes(searchQuery) || c.desc.includes(searchQuery) || c.phone.includes(searchQuery);
            return matchFilter && matchSearch;
        });

        if (filtered.length === 0) {
            container.innerHTML = `
                <div class="col-span-2 text-center py-8 text-slate-500">
                    <i data-lucide="search-x" class="w-12 h-12 mx-auto mb-3 opacity-50"></i>
                    <p>عذراً، لم نتمكن من العثور على نتائج مطابقة.</p>
                </div>
            `;
            lucide.createIcons({ root: container });
            return;
        }

        filtered.forEach(contact => {
            const card = document.createElement('div');
            card.className = 'bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow group flex flex-col justify-between';
            card.innerHTML = `
                <div class="flex items-start justify-between mb-4">
                    <div class="flex items-center gap-4">
                        <div class="w-12 h-12 rounded-full bg-primary-50 flex items-center justify-center text-primary-600">
                            <i data-lucide="${contact.icon}" class="w-6 h-6"></i>
                        </div>
                        <div>
                            <h3 class="font-bold text-lg text-slate-900">${contact.name}</h3>
                            <p class="text-sm text-slate-500 font-mono tracking-wider">${contact.phone}</p>
                        </div>
                    </div>
                </div>
                <p class="text-sm text-slate-600 mb-6 flex-grow">${contact.desc}</p>
                
                <div class="flex gap-2 border-t border-slate-100 pt-4">
                    <a href="tel:${contact.phone}" class="flex-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white flex items-center justify-center gap-2 py-2 rounded-lg font-bold transition-colors text-sm">
                        <i data-lucide="phone" class="w-4 h-4"></i> اتصال
                    </a>
                    <button onclick="app.copyText('${contact.phone}')" class="px-4 bg-slate-50 text-slate-600 hover:bg-slate-200 flex items-center justify-center rounded-lg transition-colors tooltip" title="نسخ الرقم">
                        <i data-lucide="copy" class="w-4 h-4"></i>
                    </button>
                    <button onclick="app.shareContact('${contact.name}', '${contact.phone}')" class="px-4 bg-slate-50 text-slate-600 hover:bg-slate-200 flex items-center justify-center rounded-lg transition-colors tooltip" title="مشاركة">
                        <i data-lucide="share-2" class="w-4 h-4"></i>
                    </button>
                </div>
            `;
            container.appendChild(card);
        });
        
        lucide.createIcons({ root: container });
    }

    function handleContactSearch() {
        const query = document.getElementById('contact-search').value.trim();
        const filter = document.getElementById('contact-filter').value;
        renderContacts(filter, query);
    }

    function renderArticles() {
        const container = document.getElementById('articles-list');
        if (!container) return;

        articles.forEach(article => {
            const card = document.createElement('div');
            card.className = 'bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 hover:shadow-xl transition-all group cursor-pointer';
            card.innerHTML = `
                <div class="h-48 overflow-hidden relative">
                    <img src="${article.image}" alt="${article.title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                    <div class="absolute top-4 right-4 bg-white/90 backdrop-blur text-primary-700 text-xs font-bold px-3 py-1 rounded-full shadow">
                        ${article.tag}
                    </div>
                </div>
                <div class="p-6">
                    <h3 class="font-bold text-lg text-slate-900 mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">${article.title}</h3>
                    <div class="flex items-center text-primary-600 text-sm font-bold mt-4">
                        اقرأ المزيد <i data-lucide="arrow-left" class="w-4 h-4 mr-1"></i>
                    </div>
                </div>
            `;
            card.onclick = () => showToast('سيتم فتح المقال قريباً', 'info');
            container.appendChild(card);
        });
        lucide.createIcons({ root: container });
    }

    function copyText(text) {
        navigator.clipboard.writeText(text).then(() => {
            showToast('تم نسخ الرقم بنجاح');
        }).catch(() => {
            showToast('فشل النسخ، يرجى المحاولة يدوياً', 'error');
        });
    }

    function shareContact(name, phone) {
        if (navigator.share) {
            navigator.share({
                title: 'تطبيق سَنَدْ - جهات البلاغات',
                text: `جهة: ${name} | رقم التواصل: ${phone}`,
                url: window.location.href,
            }).catch(console.error);
        } else {
            copyText(`${name} : ${phone}`);
            showToast('تم نسخ البيانات للمشاركة');
        }
    }

    // Expose API globally
    return {
        init,
        navigate,
        toggleMobileMenu,
        toggleTheme,
        bookSession,
        copyText,
        shareContact,
        showToast
    };
})();

// Boot
document.addEventListener('DOMContentLoaded', app.init);
