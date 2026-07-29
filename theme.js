const Theme = {
    init() {
        const saved = localStorage.getItem('theme');
        if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
        }
        this.updateToggleIcon();
    },

    toggle() {
        document.documentElement.classList.toggle('dark');
        const isDark = document.documentElement.classList.contains('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        this.updateToggleIcon();
    },

    updateToggleIcon() {
        const toggleBtns = document.querySelectorAll('.theme-toggle');
        const isDark = document.documentElement.classList.contains('dark');
        toggleBtns.forEach(btn => {
            const sunIcon = btn.querySelector('.fa-sun');
            const moonIcon = btn.querySelector('.fa-moon');
            if (sunIcon && moonIcon) {
                if (isDark) {
                    sunIcon.classList.remove('hidden');
                    moonIcon.classList.add('hidden');
                } else {
                    sunIcon.classList.add('hidden');
                    moonIcon.classList.remove('hidden');
                }
            }
        });
    },

    isDark() {
        return document.documentElement.classList.contains('dark');
    }
};

document.addEventListener('DOMContentLoaded', () => Theme.init());
