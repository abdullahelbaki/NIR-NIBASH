/**
 * Master App Controller (নীড়নিবাস)
 * Coordinates modular components, navigation tabs, theme and data lifecycle
 */

window.appData = StorageService.load();
let currentTab = 'dashboard';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  AuthModule.init();

  if (AuthService.isAuthenticated()) {
    renderAllApp();
  }

  setupGlobalEvents();
});

// Master Render Function
window.renderAllApp = function() {
  if (!AuthService.isAuthenticated()) return;

  // Render Modules
  DashboardModule.render(window.appData);
  RoomsModule.render(window.appData);
  TenantsModule.render(window.appData);
  BillingModule.render(window.appData);
  MaintenanceModule.render(window.appData);

  // Populate Dropdown Menus
  TenantsModule.populateRoomSelect();
  BillingModule.populateRoomSelect();
  MaintenanceModule.populateRoomSelect();
};

// Navigation Tab Switcher
function switchTab(tabName) {
  currentTab = tabName;
  const tabs = ['dashboard', 'rooms', 'tenants', 'billing', 'maintenance'];

  tabs.forEach(tab => {
    const el = document.getElementById(`tab-content-${tab}`);
    if (el) {
      if (tab === tabName) el.classList.remove('hidden');
      else el.classList.add('hidden');
    }

    // Desktop nav
    const navBtn = document.getElementById(`nav-${tab}`);
    if (navBtn) {
      if (tab === tabName) navBtn.classList.add('active');
      else navBtn.classList.remove('active');
    }

    // Mobile nav
    const mobBtn = document.getElementById(`mob-${tab}`);
    if (mobBtn) {
      if (tab === tabName) mobBtn.classList.add('active');
      else mobBtn.classList.remove('active');
    }
  });

  // Re-render target tab
  if (tabName === 'dashboard') DashboardModule.render(window.appData);
  else if (tabName === 'rooms') RoomsModule.render(window.appData);
  else if (tabName === 'tenants') TenantsModule.render(window.appData);
  else if (tabName === 'billing') BillingModule.render(window.appData);
  else if (tabName === 'maintenance') MaintenanceModule.render(window.appData);

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Theme Management
function initTheme() {
  const savedTheme = localStorage.getItem('nirnibash_theme') || 'light';
  if (savedTheme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

function toggleDarkMode() {
  const isDark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('nirnibash_theme', isDark ? 'dark' : 'light');
  if (currentTab === 'dashboard') {
    DashboardModule.renderCharts(window.appData);
  }
}

// Dropdown & Data Backup
function toggleDataDropdown() {
  const dropdown = document.getElementById('dataDropdown');
  if (dropdown) dropdown.classList.toggle('hidden');
}

function handleExportBackup() {
  StorageService.exportJSON(window.appData);
  AppHelpers.showToast('ব্যাকআপ ফাইল ডাউনলোড সম্পন্ন হয়েছে', 'success');
  toggleDataDropdown();
}

function handleImportBackup(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const imported = JSON.parse(e.target.result);
      if (imported.rooms && imported.tenants && imported.bills) {
        window.appData = imported;
        StorageService.save(window.appData);
        AppHelpers.showToast('ব্যাকআপ সফলভাবে রিস্টোর হয়েছে!', 'success');
        window.renderAllApp();
      } else {
        alert('অকার্যকর ব্যাকআপ ফাইল ফরম্যাট');
      }
    } catch (err) {
      alert('ফাইল পড়তে ত্রুটি হয়েছে: ' + err.message);
    }
  };
  reader.readAsText(file);
  toggleDataDropdown();
}

function handleResetSampleData() {
  if (confirm('আপনি কি সমস্ত ডেটা রিসেট করে প্রাথমিক ডেমো ডেটা ফিরিয়ে আনতে চান?')) {
    window.appData = StorageService.reset();
    AppHelpers.showToast('ডেমো ডেটা সফলভাবে রিস্টোর হয়েছে', 'info');
    window.renderAllApp();
    toggleDataDropdown();
  }
}

// Global Event Listeners
function setupGlobalEvents() {
  // ESC key closes modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
    }
  });

  // Clicking outside modal or dropdown
  window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
      e.target.classList.add('hidden');
    }
    const dropdown = document.getElementById('dataDropdown');
    if (dropdown && !e.target.closest('#dataDropdown') && !e.target.closest('[onclick="toggleDataDropdown()"]')) {
      dropdown.classList.add('hidden');
    }
  });
}
