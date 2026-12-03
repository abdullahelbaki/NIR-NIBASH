/**
 * Maintenance Module
 * Handles repair and maintenance tickets, costs and resolution status
 */

const MaintenanceModule = {
  render(data) {
    const container = document.getElementById('maintenanceGrid');
    if (!container) return;

    const list = data.maintenance;
    if (list.length === 0) {
      container.innerHTML = `
        <div class="col-span-full text-center py-12 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
          <i class="fa-solid fa-wrench text-4xl text-slate-300 mb-3"></i>
          <h4 class="font-bold text-slate-600 dark:text-slate-300">কোনো মেরামত রিকোয়েস্ট নেই</h4>
        </div>
      `;
      return;
    }

    container.innerHTML = list.map(item => {
      const room = data.rooms.find(r => r.id === item.roomId);
      const isDone = item.status === 'সম্পন্ন';

      const priorityBadge = item.priority === 'অতি জরুরি' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60' :
                            item.priority === 'জরুরি' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/60' :
                            'bg-blue-50 text-blue-600 dark:bg-blue-950/60';

      return `
        <div class="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-3">
              <span class="px-2.5 py-0.5 text-xs font-bold rounded-full ${priorityBadge}">
                ${item.priority}
              </span>
              <span class="text-xs font-bold ${isDone ? 'text-emerald-600' : 'text-amber-500'}">
                <i class="fa-solid ${isDone ? 'fa-circle-check' : 'fa-hourglass-half'} mr-1"></i>${item.status}
              </span>
            </div>

            <h3 class="font-bold text-base text-slate-900 dark:text-white">${item.title}</h3>
            <p class="text-xs text-slate-500 mt-1">
              <i class="fa-solid fa-location-dot mr-1 text-slate-400"></i> ${room ? room.number : 'কমন এলাকা'} &bull; তারিখ: ${AppHelpers.toBengaliNumber(item.date || '')}
            </p>

            <p class="text-xs text-slate-600 dark:text-slate-300 mt-3 bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
              ${item.notes || 'কোনো অতিরিক্ত নোট নেই'}
            </p>
          </div>

          <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
            <div>
              <span class="text-[11px] text-slate-400">খরচ:</span>
              <span class="font-bold text-sm text-slate-900 dark:text-white ml-1">${AppHelpers.formatTaka(item.cost)}</span>
            </div>

            <div class="flex items-center gap-1.5">
              ${!isDone ? `
                <button onclick="MaintenanceModule.markDone('${item.id}')" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm">
                  সম্পন্ন করুন
                </button>
              ` : `
                <span class="text-xs text-emerald-600 font-bold"><i class="fa-solid fa-check"></i> সমাধান হয়েছে</span>
              `}
              <button onclick="MaintenanceModule.delete('${item.id}')" title="মুছুন" class="p-1.5 text-slate-400 hover:text-rose-600">
                <i class="fa-solid fa-trash-can text-xs"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  populateRoomSelect() {
    const maintSelect = document.getElementById('maintRoomSelect');
    if (!maintSelect) return;

    maintSelect.innerHTML = `
      <option value="common">কমন এলাকা / সাধারণ বিল্ডিং</option>
      ${window.appData.rooms.map(r => `<option value="${r.id}">${r.number} (${r.floor})</option>`).join('')}
    `;
  },

  save(e) {
    e.preventDefault();
    const title = document.getElementById('maintTitleInput').value.trim();
    const roomId = document.getElementById('maintRoomSelect').value;
    const priority = document.getElementById('maintPrioritySelect').value;
    const cost = Number(document.getElementById('maintCostInput').value) || 0;
    const status = document.getElementById('maintStatusSelect').value;
    const notes = document.getElementById('maintNotesInput').value.trim();

    if (!title) return;

    const newItem = {
      id: 'M-' + Date.now().toString().slice(-4),
      title,
      roomId,
      priority,
      cost,
      status,
      notes,
      date: new Date().toISOString().split('T')[0]
    };

    window.appData.maintenance.unshift(newItem);
    StorageService.save(window.appData);
    AppHelpers.closeModal('addMaintenanceModal');
    document.getElementById('maintenanceForm').reset();
    AppHelpers.showToast('রক্ষণাবেক্ষণ রিকোয়েস্ট তৈরি করা হয়েছে', 'success');
    window.renderAllApp();
  },

  markDone(mId) {
    const item = window.appData.maintenance.find(m => m.id === mId);
    if (!item) return;

    item.status = 'সম্পন্ন';
    StorageService.save(window.appData);
    AppHelpers.showToast('কাজটি সম্পন্ন হিসেবে চিহ্নিত করা হয়েছে', 'success');
    window.renderAllApp();
  },

  delete(mId) {
    if (confirm('আপনি কি এই রিকোয়েস্টটি মুছে ফেলতে চান?')) {
      window.appData.maintenance = window.appData.maintenance.filter(m => m.id !== mId);
      StorageService.save(window.appData);
      AppHelpers.showToast('রিকোয়েস্ট মুছে ফেলা হয়েছে', 'info');
      window.renderAllApp();
    }
  }
};
