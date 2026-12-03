/**
 * Tenants Module
 * Handles Tenant listings, additions, editing, room assignment and release
 */

const TenantsModule = {
  searchQuery: '',

  render(data) {
    const tbody = document.getElementById('tenantsTableBody');
    if (!tbody) return;

    let list = data.tenants.filter(t => t.status === 'active');
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(t => {
        const room = data.rooms.find(r => r.id === t.roomId);
        return t.name.toLowerCase().includes(q) ||
          t.phone.includes(q) ||
          (t.nid && t.nid.includes(q)) ||
          (room && room.number.toLowerCase().includes(q));
      });
    }

    if (list.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8" class="text-center py-8 text-slate-400">
            কোনো ভাড়াটিয়া পাওয়া যায়নি।
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = list.map(tenant => {
      const room = data.rooms.find(r => r.id === tenant.roomId);
      const roomRent = room ? room.rent : 0;

      return `
        <tr class="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors">
          <td class="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
            ${tenant.name}
            <div class="text-xs font-normal text-slate-500">${tenant.profession || 'পেশা উল্লেখ নেই'} (${AppHelpers.toBengaliNumber(tenant.members)} জন)</div>
          </td>
          <td class="py-3.5 px-4 font-semibold text-indigo-600 dark:text-indigo-400">
            ${room ? room.number : 'অবরাদ্দকৃত'}
          </td>
          <td class="py-3.5 px-4 font-mono text-xs">
            <a href="tel:${tenant.phone}" class="hover:underline text-slate-700 dark:text-slate-300">
              <i class="fa-solid fa-phone mr-1 text-emerald-500"></i>${tenant.phone}
            </a>
          </td>
          <td class="py-3.5 px-4 text-xs font-mono text-slate-500">
            ${tenant.nid || '-'}
          </td>
          <td class="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
            ${AppHelpers.formatTaka(roomRent)}
          </td>
          <td class="py-3.5 px-4 text-xs text-slate-500">
            ${tenant.startDate ? AppHelpers.toBengaliNumber(tenant.startDate) : '-'}
          </td>
          <td class="py-3.5 px-4">
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> বসবাসরত
            </span>
          </td>
          <td class="py-3.5 px-4 text-right">
            <div class="flex items-center justify-end gap-1.5">
              <button onclick="TenantsModule.edit('${tenant.id}')" title="এডিট" class="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button onclick="TenantsModule.release('${tenant.id}')" title="রিলিজ বা সিট ছাড়ুন" class="px-2 py-1 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg font-bold">
                রিলিজ
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  search(val) {
    this.searchQuery = val;
    this.render(window.appData);
  },

  populateRoomSelect(selectedRoomId = '') {
    const tenantSelect = document.getElementById('tenantRoomSelect');
    if (!tenantSelect) return;

    const vacantRooms = window.appData.rooms.filter(r => r.status === 'vacant' || r.id === selectedRoomId);
    tenantSelect.innerHTML = vacantRooms.length > 0 ? 
      vacantRooms.map(r => `<option value="${r.id}" ${r.id === selectedRoomId ? 'selected' : ''}>${r.number} (${r.floor} - ${AppHelpers.formatTaka(r.rent)})</option>`).join('') :
      `<option value="" disabled>কোনো খালি রুম নেই</option>`;
  },

  openAssignModal(roomId) {
    document.getElementById('tenantEditId').value = '';
    document.getElementById('tenantForm').reset();
    document.getElementById('tenantModalTitle').textContent = 'নতুন ভাড়াটিয়া বরাদ্দ দিন';
    this.populateRoomSelect(roomId);
    AppHelpers.openModal('addTenantModal');
  },

  save(e) {
    e.preventDefault();
    const editId = document.getElementById('tenantEditId').value;
    const name = document.getElementById('tenantNameInput').value.trim();
    const roomId = document.getElementById('tenantRoomSelect').value;
    const phone = document.getElementById('tenantPhoneInput').value.trim();
    const nid = document.getElementById('tenantNidInput').value.trim();
    const profession = document.getElementById('tenantJobInput').value.trim();
    const members = Number(document.getElementById('tenantMembersInput').value) || 1;
    const advance = Number(document.getElementById('tenantAdvanceInput').value) || 0;
    const startDate = document.getElementById('tenantStartDateInput').value;
    const address = document.getElementById('tenantAddressInput').value.trim();

    if (!name || !roomId || !phone) {
      alert('দয়া করে নাম, রুম এবং মোবাইল নম্বর পূরণ করুন');
      return;
    }

    if (editId) {
      const tIndex = window.appData.tenants.findIndex(t => t.id === editId);
      if (tIndex !== -1) {
        const oldRoomId = window.appData.tenants[tIndex].roomId;
        if (oldRoomId !== roomId) {
          const oldRoom = window.appData.rooms.find(r => r.id === oldRoomId);
          if (oldRoom) oldRoom.status = 'vacant';
          const newRoom = window.appData.rooms.find(r => r.id === roomId);
          if (newRoom) newRoom.status = 'occupied';
        }

        window.appData.tenants[tIndex] = {
          ...window.appData.tenants[tIndex],
          name, roomId, phone, nid, profession, members, advance, startDate, address
        };
        AppHelpers.showToast('ভাড়াটিয়ার তথ্য সফলভাবে সংরক্ষিত হয়েছে', 'success');
      }
    } else {
      const newTenant = {
        id: 'T-' + Date.now().toString().slice(-4),
        name,
        roomId,
        phone,
        nid,
        profession,
        members,
        advance,
        startDate: startDate || new Date().toISOString().split('T')[0],
        address,
        status: 'active'
      };
      window.appData.tenants.push(newTenant);

      const targetRoom = window.appData.rooms.find(r => r.id === roomId);
      if (targetRoom) targetRoom.status = 'occupied';

      AppHelpers.showToast('নতুন ভাড়াটিয়া এন্ট্রি সফল হয়েছে!', 'success');
    }

    StorageService.save(window.appData);
    AppHelpers.closeModal('addTenantModal');
    document.getElementById('tenantForm').reset();
    document.getElementById('tenantEditId').value = '';
    window.renderAllApp();
  },

  edit(tenantId) {
    const tenant = window.appData.tenants.find(t => t.id === tenantId);
    if (!tenant) return;

    document.getElementById('tenantEditId').value = tenant.id;
    document.getElementById('tenantNameInput').value = tenant.name;
    this.populateRoomSelect(tenant.roomId);
    document.getElementById('tenantRoomSelect').value = tenant.roomId;
    document.getElementById('tenantPhoneInput').value = tenant.phone;
    document.getElementById('tenantNidInput').value = tenant.nid || '';
    document.getElementById('tenantJobInput').value = tenant.profession || '';
    document.getElementById('tenantMembersInput').value = tenant.members || 1;
    document.getElementById('tenantAdvanceInput').value = tenant.advance || 0;
    document.getElementById('tenantStartDateInput').value = tenant.startDate || '';
    document.getElementById('tenantAddressInput').value = tenant.address || '';
    document.getElementById('tenantModalTitle').textContent = 'ভাড়াটিয়ার তথ্য এডিট করুন';

    AppHelpers.openModal('addTenantModal');
  },

  release(tenantId) {
    const tenant = window.appData.tenants.find(t => t.id === tenantId);
    if (!tenant) return;

    const room = window.appData.rooms.find(r => r.id === tenant.roomId);
    const roomName = room ? room.number : 'রুম';

    if (confirm(`আপনি কি "${tenant.name}" কে ${roomName} থেকে রিলিজ (রুম খালি) করতে চান?`)) {
      tenant.status = 'past';
      tenant.leaveDate = new Date().toISOString().split('T')[0];

      if (room) room.status = 'vacant';

      StorageService.save(window.appData);
      AppHelpers.showToast(`"${tenant.name}" সফলভাবে রিলিজ হয়েছেন এবং রুম খালি হয়েছে`, 'info');
      window.renderAllApp();
    }
  }
};
