/**
 * Rooms Module
 * Manages Room and Flat listing, CRUD operations, and status filtering
 */

const RoomsModule = {
  currentFilter: 'all',

  filter(status) {
    this.currentFilter = status;
    document.querySelectorAll('.room-filter-btn').forEach(btn => btn.classList.remove('active'));
    const target = document.getElementById(`room-filter-${status}`);
    if (target) target.classList.add('active');
    this.render(window.appData);
  },

  render(data) {
    const container = document.getElementById('roomsGrid');
    if (!container) return;

    let rooms = data.rooms;
    if (this.currentFilter === 'occupied') {
      rooms = rooms.filter(r => r.status === 'occupied');
    } else if (this.currentFilter === 'vacant') {
      rooms = rooms.filter(r => r.status === 'vacant');
    }

    if (rooms.length === 0) {
      container.innerHTML = `
        <div class="col-span-full text-center py-12 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
          <i class="fa-solid fa-door-closed text-4xl text-slate-300 mb-3"></i>
          <h4 class="font-bold text-slate-600 dark:text-slate-300">কোনো রুম খুঁজে পাওয়া যায়নি</h4>
          <p class="text-xs text-slate-400 mt-1">নতুন রুম যোগ করতে উপরের বাটনে ক্লিক করুন</p>
        </div>
      `;
      return;
    }

    container.innerHTML = rooms.map(room => {
      const isOccupied = room.status === 'occupied';
      const tenant = data.tenants.find(t => t.roomId === room.id && t.status === 'active');

      return `
        <div class="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow relative overflow-hidden group">
          
          <div class="flex items-center justify-between mb-3">
            <span class="px-2.5 py-1 text-xs font-bold rounded-lg ${isOccupied ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400' : 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'}">
              <i class="fa-solid ${isOccupied ? 'fa-user-check' : 'fa-door-open'} mr-1"></i>
              ${isOccupied ? 'ভাড়া দেওয়া' : 'খালি রুম'}
            </span>
            <div class="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
              <button onclick="RoomsModule.edit('${room.id}')" title="এডিট করুন" class="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
                <i class="fa-solid fa-pen-to-square text-xs"></i>
              </button>
              <button onclick="RoomsModule.delete('${room.id}')" title="ডিলিট করুন" class="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
                <i class="fa-solid fa-trash-can text-xs"></i>
              </button>
            </div>
          </div>

          <div>
            <h3 class="text-lg font-extrabold text-slate-900 dark:text-white">${room.number}</h3>
            <p class="text-xs text-slate-500 font-medium">${room.floor} &bull; ${room.type}</p>
            <p class="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">${room.description || 'কোনো বর্ণনা নেই'}</p>
          </div>

          <div class="my-4 py-3 px-3.5 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-800">
            <div class="text-xs text-slate-400 font-medium">মাসিক মূল ভাড়া</div>
            <div class="text-xl font-black text-indigo-600 dark:text-indigo-400">${AppHelpers.formatTaka(room.rent)}</div>
          </div>

          <div class="mt-auto pt-2 border-t border-slate-100 dark:border-slate-700/60 text-xs">
            ${isOccupied && tenant ? `
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-slate-400 text-[11px]">বর্তমান ভাড়াটিয়া:</p>
                  <p class="font-bold text-slate-800 dark:text-slate-200">${tenant.name}</p>
                  <p class="text-[11px] text-slate-500"><i class="fa-solid fa-phone mr-1"></i>${tenant.phone}</p>
                </div>
                <button onclick="TenantsModule.release('${tenant.id}')" title="রুম খালি করুন" class="px-2.5 py-1 text-rose-600 bg-rose-50 dark:bg-rose-950/60 rounded-lg font-bold text-xs hover:bg-rose-100">
                  রিলিজ
                </button>
              </div>
            ` : `
              <button onclick="TenantsModule.openAssignModal('${room.id}')" class="w-full py-2 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300 font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5">
                <i class="fa-solid fa-user-plus"></i> ভাড়াটিয়া বরাদ্দ দিন
              </button>
            `}
          </div>

        </div>
      `;
    }).join('');
  },

  save(e) {
    e.preventDefault();
    const editId = document.getElementById('roomEditId').value;
    const number = document.getElementById('roomNumberInput').value.trim();
    const floor = document.getElementById('roomFloorInput').value.trim();
    const type = document.getElementById('roomTypeInput').value;
    const rent = Number(document.getElementById('roomRentInput').value) || 0;
    const desc = document.getElementById('roomDescInput').value.trim();

    if (!number) return;

    if (editId) {
      const roomIndex = window.appData.rooms.findIndex(r => r.id === editId);
      if (roomIndex !== -1) {
        window.appData.rooms[roomIndex] = {
          ...window.appData.rooms[roomIndex],
          number, floor, type, rent, description: desc
        };
        AppHelpers.showToast('রুমের তথ্য সফলভাবে আপডেট হয়েছে', 'success');
      }
    } else {
      const newRoom = {
        id: 'R-' + Date.now().toString().slice(-4),
        number,
        floor: floor || '১ম তলা',
        type: type || 'সিঙ্গেল রুম',
        rent,
        description: desc,
        status: 'vacant'
      };
      window.appData.rooms.push(newRoom);
      AppHelpers.showToast('নতুন রুম সফলভাবে যুক্ত করা হয়েছে', 'success');
    }

    StorageService.save(window.appData);
    AppHelpers.closeModal('addRoomModal');
    document.getElementById('roomForm').reset();
    document.getElementById('roomEditId').value = '';
    window.renderAllApp();
  },

  edit(roomId) {
    const room = window.appData.rooms.find(r => r.id === roomId);
    if (!room) return;

    document.getElementById('roomEditId').value = room.id;
    document.getElementById('roomNumberInput').value = room.number;
    document.getElementById('roomFloorInput').value = room.floor;
    document.getElementById('roomTypeInput').value = room.type;
    document.getElementById('roomRentInput').value = room.rent;
    document.getElementById('roomDescInput').value = room.description || '';
    document.getElementById('roomModalTitle').textContent = 'রুম এডিট করুন';

    AppHelpers.openModal('addRoomModal');
  },

  delete(roomId) {
    const room = window.appData.rooms.find(r => r.id === roomId);
    if (!room) return;

    if (room.status === 'occupied') {
      alert('এই রুমে বর্তমানে ভাড়াটিয়া রয়েছে। প্রথমে ভাড়াটিয়াকে রিলিজ করুন।');
      return;
    }

    if (confirm(`আপনি কি সত্যিই "${room.number}" মুছে ফেলতে চান?`)) {
      window.appData.rooms = window.appData.rooms.filter(r => r.id !== roomId);
      StorageService.save(window.appData);
      AppHelpers.showToast('রুম সফলভাবে মুছে ফেলা হয়েছে', 'info');
      window.renderAllApp();
    }
  }
};
