/**
 * Utility Helpers: Localization, Formatting, UI Modals & Toasts
 */

const AppHelpers = {
  // Convert English number to Bengali digits
  toBengaliNumber(num) {
    if (num === null || num === undefined) return '০';
    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return num.toString().replace(/\d/g, d => banglaDigits[d]);
  },

  // Format amount with currency symbol
  formatTaka(amount) {
    const val = Number(amount) || 0;
    return '৳ ' + this.toBengaliNumber(val.toLocaleString('en-IN'));
  },

  // Format YYYY-MM to Bengali Month Name
  formatMonthName(monthStr) {
    if (!monthStr) return '';
    const [year, month] = monthStr.split('-');
    const monthNames = {
      '01': 'জানুয়ারি', '02': 'ফেব্রুয়ারি', '03': 'মার্চ', '04': 'এপ্রিল',
      '05': 'মে', '06': 'জুন', '07': 'জুলাই', '08': 'আগস্ট',
      '09': 'সেপ্টেম্বর', '10': 'অক্টোবর', '11': 'নভেম্বর', '12': 'ডিসেম্বর'
    };
    return `${monthNames[month] || month} ${this.toBengaliNumber(year)}`;
  },

  // Show Toast notification popup
  showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast px-4 py-3 rounded-2xl shadow-xl border text-sm font-semibold flex items-center gap-2.5 ${
      type === 'success' ? 'bg-emerald-600 text-white border-emerald-500' :
      type === 'info' ? 'bg-indigo-600 text-white border-indigo-500' :
      'bg-rose-600 text-white border-rose-500'
    }`;

    const icon = type === 'success' ? 'fa-circle-check' :
                 type === 'info' ? 'fa-circle-info' : 'fa-circle-exclamation';

    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  },

  // Open a modal by DOM ID
  openModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('hidden');
  },

  // Close a modal by DOM ID
  closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('hidden');
  }
};
