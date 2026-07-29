const Components = {
    getFileName() {
        const path = window.location.pathname.split('/').pop();
        return path || 'index.html';
    },

    renderSidebar(activePage) {
        const page = activePage || this.getFileName();
        const navItems = [
            { file: 'dashboard.html', icon: 'fa-home', label: 'Dashboard' },
            { file: 'timetable.html', icon: 'fa-calendar-alt', label: 'Timetable' },
            { file: 'classes.html', icon: 'fa-chalkboard', label: 'My Classes' },
            { file: 'students.html', icon: 'fa-users', label: 'Students' },
            { file: 'attendance.html', icon: 'fa-clipboard-check', label: 'Attendance' }
        ];

        return `
        <aside class="sidebar bg-gradient-to-b from-[#0f766e] via-[#0d9488] to-[#059669] dark:from-[#042f2e] dark:via-[#064e3b] dark:to-[#022c22] text-white min-h-screen w-64 fixed left-0 top-0 z-50 flex flex-col transition-all duration-300" id="appSidebar">
            <div class="p-6 flex-1">
                <div class="flex items-center justify-between mb-10">
                    <a href="dashboard.html" class="flex items-center">
                        <div class="bg-white/20 backdrop-blur-sm w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg">
                            <i class="fas fa-chalkboard-teacher text-xl"></i>
                        </div>
                        <span class="ml-3 font-bold text-xl tracking-tight">TrainerHub</span>
                    </a>
                    <button onclick="Components.toggleSidebar()" class="lg:hidden text-white/70 hover:text-white">
                        <i class="fas fa-times text-lg"></i>
                    </button>
                </div>
                
                <nav class="space-y-1.5">
                    ${navItems.map(item => {
                        const isActive = page === item.file;
                        return `
                        <a href="${item.file}" class="flex items-center p-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-white/20 backdrop-blur-sm shadow-lg shadow-black/10 text-white font-semibold' : 'text-white/70 hover:bg-white/10 hover:text-white'}">
                            <i class="fas ${item.icon} w-6 text-center text-sm"></i>
                            <span class="ml-3 text-sm">${item.label}</span>
                            ${isActive ? '<div class="ml-auto w-1.5 h-1.5 rounded-full bg-[#2dd4bf]"></div>' : ''}
                        </a>`;
                    }).join('')}
                </nav>
            </div>

            <div class="p-6 border-t border-white/10">
                <div class="flex items-center justify-between mb-4">
                    <button onclick="Theme.toggle()" class="theme-toggle flex items-center text-white/70 hover:text-white text-sm transition-colors p-2 rounded-xl hover:bg-white/10">
                        <i class="fas fa-moon mr-2 hidden"></i>
                        <i class="fas fa-sun mr-2"></i>
                        <span class="theme-label">Dark Mode</span>
                    </button>
                </div>
                <button onclick="logout()" class="flex items-center w-full p-3 rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-all duration-200">
                    <i class="fas fa-sign-out-alt w-6 text-center text-sm"></i>
                    <span class="ml-3 text-sm">Logout</span>
                </button>
            </div>
        </aside>

        <div class="mobile-overlay hidden fixed inset-0 bg-black/50 z-40 lg:hidden" onclick="Components.toggleSidebar()"></div>
        `;
    },

    renderMobileHeader() {
        return `
        <div class="lg:hidden fixed top-0 left-0 right-0 z-30 bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between">
            <button onclick="Components.toggleSidebar()" class="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <i class="fas fa-bars text-gray-600 dark:text-gray-300"></i>
            </button>
            <a href="dashboard.html" class="flex items-center">
                <div class="bg-gradient-to-br from-[#5eead4] via-[#0d9488] to-[#10b981] w-8 h-8 rounded-xl flex items-center justify-center">
                    <i class="fas fa-chalkboard-teacher text-white text-sm"></i>
                </div>
                <span class="ml-2 font-bold text-gray-800 dark:text-white">TrainerHub</span>
            </a>
            <button onclick="Theme.toggle()" class="theme-toggle p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <i class="fas fa-moon text-gray-600 dark:text-gray-300 hidden"></i>
                <i class="fas fa-sun text-gray-600 dark:text-gray-300"></i>
            </button>
        </div>
        `;
    },

    toggleSidebar() {
        const sidebar = document.getElementById('appSidebar');
        const overlay = document.querySelector('.mobile-overlay');
        if (sidebar) {
            sidebar.classList.toggle('-translate-x-full');
            sidebar.classList.toggle('translate-x-0');
            if (overlay) overlay.classList.toggle('hidden');
        }
    },

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            requestAnimationFrame(() => {
                modal.querySelector('.modal-content')?.classList.add('modal-enter');
                modal.classList.add('bg-black/50');
            });
        }
    },

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('bg-black/50');
            modal.querySelector('.modal-content')?.classList.remove('modal-enter');
            modal.querySelector('.modal-content')?.classList.add('modal-exit');
            setTimeout(() => {
                modal.classList.add('hidden');
                modal.querySelector('.modal-content')?.classList.remove('modal-exit');
            }, 200);
        }
    },

    confirmDialog(title, message, onConfirm) {
        const existing = document.getElementById('confirmModal');
        if (existing) existing.remove();

        const modal = document.createElement('div');
        modal.id = 'confirmModal';
        modal.className = 'fixed inset-0 bg-black/50 z-[60] hidden flex items-center justify-center p-4';
        modal.innerHTML = `
            <div class="modal-content bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-200 scale-95 opacity-0" onclick="event.stopPropagation()">
                <div class="p-6 text-center">
                    <div class="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
                        <i class="fas fa-exclamation-triangle text-red-500 text-2xl"></i>
                    </div>
                    <h3 class="text-xl font-bold text-gray-800 dark:text-white mb-2">${title}</h3>
                    <p class="text-gray-600 dark:text-gray-400 mb-6">${message}</p>
                    <div class="flex space-x-3">
                        <button onclick="Components.hideModal('confirmModal')" class="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all font-medium">
                            Cancel
                        </button>
                        <button id="confirmBtn" class="flex-1 px-4 py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white transition-all font-medium shadow-lg shadow-red-500/25">
                            Confirm
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.classList.remove('hidden');
        requestAnimationFrame(() => {
            modal.querySelector('.modal-content').classList.add('modal-enter');
        });

        document.getElementById('confirmBtn').onclick = () => {
            this.hideModal('confirmModal');
            setTimeout(() => onConfirm(), 200);
        };
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.hideModal('confirmModal');
        });
    },

    initPage(activePage) {
        const sidebarContainer = document.getElementById('sidebar-container');
        const mobileHeaderContainer = document.getElementById('mobile-header-container');
        if (sidebarContainer) sidebarContainer.innerHTML = this.renderSidebar(activePage);
        if (mobileHeaderContainer) mobileHeaderContainer.innerHTML = this.renderMobileHeader();
        Theme.updateToggleIcon();
    },

    animateCounter(element, target, suffix = '') {
        const duration = 1000;
        const start = 0;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(start + (target - start) * eased);
            element.textContent = current + suffix;
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }
};
