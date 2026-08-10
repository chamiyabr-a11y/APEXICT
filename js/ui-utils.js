window.uiUtils = (function() {
    return {
        showToast: function(message, type = 'info', duration = 3000) {
            const toast = document.createElement('div');
            toast.className = 'toast-notification';
            
            let icon = 'ℹ️', color = 'var(--color-primary)';
            if(type === 'success') { icon = '✅'; color = 'var(--color-secondary)'; }
            if(type === 'error') { icon = '❌'; color = 'var(--color-danger)'; }
            if(type === 'warning') { icon = '⚠️'; color = 'var(--color-accent)'; }
            
            toast.style.borderLeft = `4px solid ${color}`;
            toast.innerHTML = `<span style="font-size: 1.25rem">${icon}</span> <span>${message}</span>`;
            
            document.body.appendChild(toast);
            
            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateX(100%)';
                setTimeout(() => toast.remove(), 300);
            }, duration);
        },

        openModal: function(modalId) {
            const modal = document.getElementById(modalId);
            if(modal) {
                modal.classList.add('active');
            }
        },

        closeModal: function(modalId) {
            const modal = document.getElementById(modalId);
            if(modal) {
                modal.classList.remove('active');
            }
        },

        showLoader: function(containerId) {
            const container = document.getElementById(containerId);
            if(container) {
                container.innerHTML = `<div class="loading-skeleton" style="width: 100%; height: 100px;"></div>`;
            }
        },

        confirm: function(title, message) {
            return window.confirm(`${title}\n\n${message}`);
        },

        formatDate: function(dateStr) {
            const d = new Date(dateStr);
            if(isNaN(d.getTime())) return dateStr;
            return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
        },

        formatNumber: function(n) {
            return new Intl.NumberFormat().format(n);
        },

        copyToClipboard: function(text) {
            navigator.clipboard.writeText(text).then(() => {
                this.showToast('Copied to clipboard!', 'success');
            }).catch(err => {
                this.showToast('Failed to copy', 'error');
            });
        },

        debounce: function(fn, delay) {
            let timeoutId;
            return function(...args) {
                if (timeoutId) clearTimeout(timeoutId);
                timeoutId = setTimeout(() => {
                    fn.apply(this, args);
                }, delay);
            };
        },

        generateId: function() {
            return '_' + Math.random().toString(36).substr(2, 9);
        },

        escapeHtml: function(str) {
            if (!str) return '';
            const div = document.createElement('div');
            div.textContent = str;
            return div.innerHTML;
        },

        togglePasswordVisibility: function(targetInput, btnEl) {
            let input = typeof targetInput === 'string' ? document.getElementById(targetInput) : targetInput;
            if (!input && btnEl) {
                const wrapper = btnEl.closest('.password-input-wrapper, .form-group, div');
                if (wrapper) input = wrapper.querySelector('input');
            }
            if (!input) return;

            const isPassword = input.type === 'password';
            input.type = isPassword ? 'text' : 'password';

            const icon = btnEl ? btnEl.querySelector('i') : null;
            if (icon) {
                icon.className = isPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
            }
            if (btnEl) {
                btnEl.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
                btnEl.setAttribute('title', isPassword ? 'Hide Password' : 'Show Password');
            }
        }
    };
})();

// Assign to global window for inline onclick usage if desired
window.togglePasswordVisibility = window.uiUtils.togglePasswordVisibility;

// Global Click Delegate for Password Visibility Toggle Buttons
document.addEventListener('click', function(e) {
    const btn = e.target.closest('.password-toggle-btn, [data-password-toggle]');
    if (!btn) return;
    
    // Prevent default button action (e.g. form submission)
    e.preventDefault();
    
    const targetId = btn.getAttribute('data-password-toggle');
    window.togglePasswordVisibility(targetId || btn, btn);
});


