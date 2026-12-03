/**
 * Auth UI Controller
 * Manages Authentication screens, Login/Signup forms, and session state
 */

const AuthModule = {
  isRegisterMode: false,

  init() {
    this.renderAuthScreen();
    this.checkSession();
  },

  checkSession() {
    const user = AuthService.getCurrentUser();
    const authView = document.getElementById('authView');
    const mainApp = document.getElementById('mainApp');
    const headerNav = document.getElementById('headerNav');
    const mobileNav = document.getElementById('mobileNav');

    if (user) {
      // User is logged in
      if (authView) authView.classList.add('hidden');
      if (mainApp) mainApp.classList.remove('hidden');
      if (headerNav) headerNav.classList.remove('hidden');
      if (mobileNav) mobileNav.classList.remove('hidden');
      this.updateUserHeader(user);
    } else {
      // User is logged out
      if (authView) authView.classList.remove('hidden');
      if (mainApp) mainApp.classList.add('hidden');
      if (headerNav) headerNav.classList.add('hidden');
      if (mobileNav) mobileNav.classList.add('hidden');
    }
  },

  updateUserHeader(user) {
    const userNameEl = document.getElementById('headerUserName');
    const userRoleEl = document.getElementById('headerUserRole');
    if (userNameEl) userNameEl.textContent = user.name;
    if (userRoleEl) userRoleEl.textContent = user.role || 'বাড়িওয়ালা';
  },

  renderAuthScreen() {
    const authContainer = document.getElementById('authFormContainer');
    if (!authContainer) return;

    if (this.isRegisterMode) {
      // Registration Form
      authContainer.innerHTML = `
        <div>
          <h2 class="text-2xl font-bold text-slate-900 dark:text-white">নতুন অ্যাকাউন্ট তৈরি</h2>
          <p class="text-xs text-slate-500 mt-1">নীড়নিবাসে আপনার বাড়ি বা ফ্ল্যাট ম্যানেজমেন্ট শুরু করুন</p>
        </div>

        <form onsubmit="AuthModule.handleRegister(event)" class="space-y-3.5 mt-4">
          <div>
            <label class="block text-xs font-semibold mb-1">আপনার পূর্ণ নাম *</label>
            <input type="text" id="regName" required placeholder="উদাঃ মোঃ আব্দুল্লাহ" class="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500">
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold mb-1">ইউজারনেম (Username) *</label>
              <input type="text" id="regUsername" required placeholder="admin123" class="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500">
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">ভূমিকা (Role)</label>
              <select id="regRole" class="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <option value="বাড়িওয়ালা (Admin)">বাড়িওয়ালা (Admin)</option>
                <option value="ম্যানেজার (Manager)">ম্যানেজার (Manager)</option>
                <option value="কেয়ারটেকার">কেয়ারটেকার</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold mb-1">ইমেইল ঠিকানা *</label>
            <input type="email" id="regEmail" required placeholder="name@example.com" class="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500">
          </div>

          <div>
            <label class="block text-xs font-semibold mb-1">পাসওয়ার্ড *</label>
            <input type="password" id="regPassword" required minlength="6" placeholder="কমপক্ষে ৬ ডিজিট" class="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500">
          </div>

          <button type="submit" class="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-md transition-all">
            অ্যাকাউন্ট তৈরি ও প্রবেশ
          </button>
        </form>

        <div class="text-center pt-3 border-t border-slate-100 dark:border-slate-700/60 text-xs">
          <span class="text-slate-500">ইতিমধ্যে অ্যাকাউন্ট আছে?</span>
          <button onclick="AuthModule.toggleAuthMode(false)" class="text-indigo-600 dark:text-indigo-400 font-bold ml-1 hover:underline">
            লগইন করুন
          </button>
        </div>
      `;
    } else {
      // Login Form
      authContainer.innerHTML = `
        <div>
          <h2 class="text-2xl font-bold text-slate-900 dark:text-white">লগইন করুন</h2>
          <p class="text-xs text-slate-500 mt-1">আপনার অ্যাকাউন্ট তথ্য দিয়ে ড্যাশবোর্ডে প্রবেশ করুন</p>
        </div>

        <!-- Quick Demo Account Helper -->
        <div class="p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl border border-indigo-100 dark:border-indigo-900/40 text-xs">
          <div class="flex items-center justify-between font-semibold text-indigo-700 dark:text-indigo-300 mb-1">
            <span><i class="fa-solid fa-key mr-1"></i> ডেমো অ্যাডমিন অ্যাকাউন্ট:</span>
            <button onclick="AuthModule.fillDemoCredentials()" class="underline hover:text-indigo-900">এক ক্লিকে বসান</button>
          </div>
          <p class="text-slate-600 dark:text-slate-400">ইউজারনেম: <code class="font-mono font-bold text-indigo-600">admin</code> | পাসওয়ার্ড: <code class="font-mono font-bold text-indigo-600">password123</code></p>
        </div>

        <form onsubmit="AuthModule.handleLogin(event)" class="space-y-3.5 mt-2">
          <div>
            <label class="block text-xs font-semibold mb-1">ইউজারনেম বা ইমেইল *</label>
            <input type="text" id="loginUsername" required placeholder="admin অথবা admin@example.com" class="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500">
          </div>

          <div>
            <label class="block text-xs font-semibold mb-1">পাসওয়ার্ড *</label>
            <input type="password" id="loginPassword" required placeholder="পাসওয়ার্ড লিখুন" class="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500">
          </div>

          <button type="submit" class="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-md transition-all">
            লগইন করুন &rarr;
          </button>
        </form>

        <div class="text-center pt-3 border-t border-slate-100 dark:border-slate-700/60 text-xs">
          <span class="text-slate-500">নতুন ইউজার?</span>
          <button onclick="AuthModule.toggleAuthMode(true)" class="text-indigo-600 dark:text-indigo-400 font-bold ml-1 hover:underline">
            নতুন অ্যাকাউন্ট খুলুন
          </button>
        </div>
      `;
    }
  },

  toggleAuthMode(isRegister) {
    this.isRegisterMode = isRegister;
    this.renderAuthScreen();
  },

  fillDemoCredentials() {
    const userField = document.getElementById('loginUsername');
    const passField = document.getElementById('loginPassword');
    if (userField && passField) {
      userField.value = 'admin';
      passField.value = 'password123';
    }
  },

  handleLogin(e) {
    e.preventDefault();
    const userOrEmail = document.getElementById('loginUsername').value;
    const pass = document.getElementById('loginPassword').value;

    try {
      const user = AuthService.login(userOrEmail, pass);
      AppHelpers.showToast(`স্বাগতম, ${user.name}! লগইন সফল হয়েছে`, 'success');
      this.checkSession();
      if (window.renderAllApp) window.renderAllApp();
    } catch (err) {
      AppHelpers.showToast(err.message, 'error');
    }
  },

  handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('regName').value;
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;

    try {
      const user = AuthService.register({ name, username, email, password, role });
      AppHelpers.showToast(`অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে! স্বাগতম ${user.name}`, 'success');
      this.checkSession();
      if (window.renderAllApp) window.renderAllApp();
    } catch (err) {
      AppHelpers.showToast(err.message, 'error');
    }
  },

  handleLogout() {
    if (confirm('আপনি কি নিশ্চিত যে লগআউট করতে চান?')) {
      AuthService.logout();
      AppHelpers.showToast('সফলভাবে লগআউট হয়েছেন', 'info');
      this.checkSession();
    }
  }
};
