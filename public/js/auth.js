/* Handles both login.html and register.html forms */

function showAlert(el, message) {
  el.textContent = message;
  el.classList.add('show');
}

document.addEventListener('DOMContentLoaded', () => {
  // If already logged in, no need to see these forms
  if (isLoggedIn() && (document.getElementById('loginForm') || document.getElementById('registerForm'))) {
    window.location.href = '/index.html';
    return;
  }

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertEl = document.getElementById('loginAlert');
      alertEl.classList.remove('show');

      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;

      try {
        const data = await apiRequest('/auth/login', { method: 'POST', body: { email, password } });
        setSession(data.token, data.user);
        window.location.href = '/index.html';
      } catch (err) {
        showAlert(alertEl, err.message);
      }
    });
  }

  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertEl = document.getElementById('registerAlert');
      alertEl.classList.remove('show');

      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value;
      const address = document.getElementById('address').value.trim();

      try {
        const data = await apiRequest('/auth/register', {
          method: 'POST',
          body: { name, email, password, address },
        });
        setSession(data.token, data.user);
        window.location.href = '/index.html';
      } catch (err) {
        showAlert(alertEl, err.message);
      }
    });
  }
});
