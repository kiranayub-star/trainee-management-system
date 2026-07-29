const Auth = {
    login(email, password) {
        if (email === 'trainer@demo.com' && password === 'demo123') {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('trainerEmail', email);
            localStorage.setItem('trainerName', 'Trainer');
            return true;
        }
        return false;
    },

    logout() {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('trainerEmail');
        localStorage.removeItem('trainerName');
        window.location.href = 'index.html';
    },

    isLoggedIn() {
        return localStorage.getItem('isLoggedIn') === 'true';
    },

    checkAuth() {
        if (!this.isLoggedIn()) {
            window.location.href = 'index.html';
            return false;
        }
        return true;
    },

    getTrainerName() {
        return localStorage.getItem('trainerName') || 'Trainer';
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = passwordInput.value;
            let isValid = true;
            
            const emailError = document.getElementById('emailError');
            const passwordError = document.getElementById('passwordError');
            
            if (!email || !email.includes('@')) {
                emailError.classList.remove('hidden');
                document.getElementById('email').classList.add('animate-shake');
                isValid = false;
                setTimeout(() => document.getElementById('email').classList.remove('animate-shake'), 500);
            } else {
                emailError.classList.add('hidden');
            }
            
            if (!password) {
                passwordError.classList.remove('hidden');
                passwordInput.classList.add('animate-shake');
                isValid = false;
                setTimeout(() => passwordInput.classList.remove('animate-shake'), 500);
            } else {
                passwordError.classList.add('hidden');
            }
            
            if (isValid) {
                const btn = loginForm.querySelector('button[type="submit"]');
                const btnText = document.getElementById('loginBtnText');
                btn.disabled = true;
                btnText.innerHTML = '<i class="fas fa-spinner animate-spin mr-2"></i>Signing in...';

                setTimeout(() => {
                    if (Auth.login(email, password)) {
                        btn.classList.remove('from-teal-500', 'via-emerald-500', 'to-teal-600');
                        btn.classList.add('from-green-400', 'to-emerald-500');
                        btnText.innerHTML = '<i class="fas fa-check mr-2"></i>Welcome back!';
                        
                        setTimeout(() => {
                            window.location.href = 'dashboard.html';
                        }, 800);
                    } else {
                        btn.disabled = false;
                        btnText.innerHTML = '<i class="fas fa-sign-in-alt mr-2"></i>Login';
                        const formCard = loginForm.closest('.glass');
                        if (formCard) {
                            formCard.classList.add('animate-shake');
                            setTimeout(() => formCard.classList.remove('animate-shake'), 500);
                        }
                        alert('Invalid credentials. Use: trainer@demo.com / demo123');
                    }
                }, 1000);
            }
        });
    }

    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', () => {
            const type = passwordInput.type === 'password' ? 'text' : 'password';
            passwordInput.type = type;
            togglePassword.querySelector('i').classList.toggle('fa-eye');
            togglePassword.querySelector('i').classList.toggle('fa-eye-slash');
        });
    }

    if (!window.location.href.includes('index.html')) {
        Auth.checkAuth();
    }
});

function logout() {
    Components.confirmDialog(
        'Confirm Logout',
        'Are you sure you want to logout?',
        () => Auth.logout()
    );
}
