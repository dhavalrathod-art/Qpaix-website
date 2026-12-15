/* Qpaix admin – DEMO login (front-end only).
   There is no real security here: anyone can read these values in the browser.
   It only exists so the admin panel design can be shown. The real login comes with the CMS. */
(function () {
  const KEY = 'qpaix-admin-session';
  const DEMO = { email: 'admin@qpaix.com', password: 'admin@123', name: 'Qpaix Admin' };

  const store = () => (localStorage.getItem(KEY) ? localStorage : sessionStorage);

  window.QpaixAuth = {
    DEMO,
    isLoggedIn: () => !!(localStorage.getItem(KEY) || sessionStorage.getItem(KEY)),
    user: () => { try { return JSON.parse(store().getItem(KEY)); } catch (e) { return null; } },
    login(email, password, remember) {
      if (String(email).trim().toLowerCase() !== DEMO.email || password !== DEMO.password) return false;
      (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify({ email: DEMO.email, name: DEMO.name, at: Date.now() }));
      return true;
    },
    logout() { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); },
  };
})();
