/**
 * Dashboard Module
 * Handles KPIs, Chart.js trends, Due bill warnings and Maintenance previews
 */

const DashboardModule = {
  monthlyChart: null,
  occupancyChart: null,

  render(data) {
    this.renderKPIs(data);
    this.renderCharts(data);
    this.renderDueList(data);
    this.renderMaintenanceList(data);
  },

  renderKPIs(data) {
    const totalRooms = data.rooms.length;
    const occupiedRooms = data.rooms.filter(r => r.status === 'occupied').length;
    const vacantRooms = totalRooms - occupiedRooms;

    const activeTenants = data.tenants.filter(t => t.status === 'active');
    const totalMembers = activeTenants.reduce((acc, t) => acc + (Number(t.members) || 1), 0);

    const currentMonth = "2026-10";
    const currentMonthBills = data.bills.filter(b => b.month === currentMonth);

    const collectedRent = currentMonthBills.reduce((acc, b) => acc + (Number(b.paidAmount) || 0), 0);
    const dueRent = currentMonthBills.reduce((acc, b) => acc + (Number(b.dueAmount) || 0), 0);
    const dueCount = currentMonthBills.filter(b => b.status === 'unpaid' || b.status === 'partial').length;

    // DOM Updates
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setVal('kpi-total-rooms', AppHelpers.toBengaliNumber(totalRooms));
    setVal('kpi-occupied-rooms', AppHelpers.toBengaliNumber(occupiedRooms));
    setVal('kpi-vacant-rooms', AppHelpers.toBengaliNumber(vacantRooms));

    setVal('kpi-total-tenants', AppHelpers.toBengaliNumber(activeTenants.length));
    setVal('kpi-total-members', AppHelpers.toBengaliNumber(totalMembers));

    setVal('kpi-collected-rent', AppHelpers.formatTaka(collectedRent));
    setVal('kpi-due-rent', AppHelpers.formatTaka(dueRent));
    setVal('kpi-due-count', AppHelpers.toBengaliNumber(dueCount));
  },

  renderCharts(data) {
    const isDark = document.documentElement.classList.contains('dark');
    const textColor = isDark ? '#94a3b8' : '#64748b';
    const gridColor = isDark ? '#334155' : '#f1f5f9';

    // 1. Monthly Bar Chart
    const months = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10'];
    const monthLabels = ['জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর'];

    const collectedData = months.map(m => {
      return data.bills
        .filter(b => b.month === m)
        .reduce((acc, b) => acc + (Number(b.paidAmount) || 0), 0) || (m === '2026-08' ? 78000 : m === '2026-07' ? 76500 : m === '2026-06' ? 75000 : 0);
    });

    const dueData = months.map(m => {
      return data.bills
        .filter(b => b.month === m)
        .reduce((acc, b) => acc + (Number(b.dueAmount) || 0), 0);
    });

    const ctxMonthly = document.getElementById('monthlyRentChart');
    if (ctxMonthly && typeof Chart !== 'undefined') {
      if (this.monthlyChart) this.monthlyChart.destroy();
      this.monthlyChart = new Chart(ctxMonthly, {
        type: 'bar',
        data: {
          labels: monthLabels,
          datasets: [
            {
              label: 'আদায়কৃত টাকা (৳)',
              data: collectedData,
              backgroundColor: '#4f46e5',
              borderRadius: 6,
            },
            {
              label: 'বকেয়া টাকা (৳)',
              data: dueData,
              backgroundColor: '#f43f5e',
              borderRadius: 6,
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: { color: textColor, font: { family: 'Hind Siliguri', size: 12 } }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: textColor, font: { family: 'Hind Siliguri' } }
            },
            y: {
              grid: { color: gridColor },
              ticks: {
                color: textColor,
                callback: val => '৳ ' + val.toLocaleString('en-IN')
              }
            }
          }
        }
      });
    }

    // 2. Room Occupancy Donut Chart
    const total = data.rooms.length;
    const occupied = data.rooms.filter(r => r.status === 'occupied').length;
    const vacant = total - occupied;
    const rate = total > 0 ? Math.round((occupied / total) * 100) : 0;

    const occupancyBadge = document.getElementById('occupancyRateBadge');
    if (occupancyBadge) {
      occupancyBadge.textContent = `${AppHelpers.toBengaliNumber(rate)}% পূর্ণ`;
    }
    const chartOccVal = document.getElementById('chart-occupied-val');
    const chartVacVal = document.getElementById('chart-vacant-val');
    if (chartOccVal) chartOccVal.textContent = AppHelpers.toBengaliNumber(occupied);
    if (chartVacVal) chartVacVal.textContent = AppHelpers.toBengaliNumber(vacant);

    const ctxOcc = document.getElementById('occupancyChart');
    if (ctxOcc && typeof Chart !== 'undefined') {
      if (this.occupancyChart) this.occupancyChart.destroy();
      this.occupancyChart = new Chart(ctxOcc, {
        type: 'doughnut',
        data: {
          labels: ['ভাড়া দেওয়া', 'খালি'],
          datasets: [{
            data: [occupied, vacant],
            backgroundColor: ['#10b981', '#f59e0b'],
            borderWidth: 0,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '72%',
          plugins: { legend: { display: false } }
        }
      });
    }
  },

  renderDueList(data) {
    const container = document.getElementById('dashboardDueList');
    if (!container) return;

    const dueBills = data.bills.filter(b => b.dueAmount > 0 && b.month === "2026-10");

    if (dueBills.length === 0) {
      container.innerHTML = `
        <div class="text-center py-8 text-slate-400">
          <i class="fa-solid fa-circle-check text-4xl text-emerald-500 mb-2"></i>
          <p class="text-sm">চলতি মাসের কোনো বকেয়া নেই! সব ভাড়া পরিশোধিত।</p>
        </div>
      `;
      return;
    }

    container.innerHTML = dueBills.map(bill => {
      const room = data.rooms.find(r => r.id === bill.roomId);
      const tenant = data.tenants.find(t => t.id === bill.tenantId);
      return `
        <div class="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-700/40 rounded-xl border border-slate-100 dark:border-slate-700">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 flex items-center justify-center font-bold text-xs">
              ${room ? room.number.slice(0, 7) : 'রুম'}
            </div>
            <div>
              <h4 class="text-sm font-bold">${tenant ? tenant.name : 'অজ্ঞাত ভাড়াটিয়া'}</h4>
              <p class="text-xs text-slate-500">${room ? room.number : ''} &bull; মোবাইল: ${tenant ? tenant.phone : '-'}</p>
            </div>
          </div>
          <div class="text-right">
            <div class="text-sm font-extrabold text-rose-600">${AppHelpers.formatTaka(bill.dueAmount)} বাকি</div>
            <button onclick="BillingModule.quickPayModal('${bill.id}')" class="text-xs text-indigo-600 hover:text-indigo-700 font-bold underline mt-0.5">
              জমা নিন &rarr;
            </button>
          </div>
        </div>
      `;
    }).join('');
  },

  renderMaintenanceList(data) {
    const container = document.getElementById('dashboardMaintenanceList');
    if (!container) return;

    const pendingRequests = data.maintenance.filter(m => m.status !== 'সম্পন্ন');

    if (pendingRequests.length === 0) {
      container.innerHTML = `
        <div class="text-center py-8 text-slate-400">
          <i class="fa-solid fa-screwdriver-wrench text-3xl text-emerald-500 mb-2"></i>
          <p class="text-sm">বর্তমানে কোনো পেন্ডিং মেরামত বা সার্ভিস নেই।</p>
        </div>
      `;
      return;
    }

    container.innerHTML = pendingRequests.slice(0, 4).map(item => {
      const room = data.rooms.find(r => r.id === item.roomId);
      const priorityColor = item.priority === 'অতি জরুরি' ? 'text-rose-600 bg-rose-50 dark:bg-rose-950' : 
                            item.priority === 'জরুরি' ? 'text-amber-600 bg-amber-50 dark:bg-amber-950' : 
                            'text-blue-600 bg-blue-50 dark:bg-blue-950';
      return `
        <div class="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-700/40 rounded-xl border border-slate-100 dark:border-slate-700">
          <div>
            <div class="flex items-center gap-2">
              <span class="text-xs font-semibold px-2 py-0.5 rounded-full ${priorityColor}">
                ${item.priority}
              </span>
              <h4 class="text-xs sm:text-sm font-bold">${item.title}</h4>
            </div>
            <p class="text-xs text-slate-500 mt-1">${room ? room.number : 'সাধারণ এলাকা'} &bull; আনুমানিক খরচ: ${AppHelpers.formatTaka(item.cost)}</p>
          </div>
          <button onclick="MaintenanceModule.markDone('${item.id}')" class="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-sm">
            সম্পন্ন
          </button>
        </div>
      `;
    }).join('');
  }
};
