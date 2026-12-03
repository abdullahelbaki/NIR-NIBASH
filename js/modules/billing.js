/**
 * Billing Module
 * Handles Monthly Invoicing, Payment Collection, Batch Generation & Money Receipts
 */

const BillingModule = {
  render(data) {
    const tbody = document.getElementById('billingTableBody');
    const monthFilter = document.getElementById('billMonthFilter');
    const statusFilter = document.getElementById('billStatusFilter');

    if (!tbody) return;

    // Populate Month Selector Filter
    const months = [...new Set(data.bills.map(b => b.month))].sort().reverse();
    if (monthFilter && monthFilter.options.length <= 1) {
      monthFilter.innerHTML = `<option value="all">সকল মাস</option>` + 
        months.map(m => `<option value="${m}">${AppHelpers.formatMonthName(m)}</option>`).join('');
    }

    const selectedMonth = monthFilter ? monthFilter.value : 'all';
    const selectedStatus = statusFilter ? statusFilter.value : 'all';

    let filtered = data.bills;
    if (selectedMonth && selectedMonth !== 'all') {
      filtered = filtered.filter(b => b.month === selectedMonth);
    }
    if (selectedStatus && selectedStatus !== 'all') {
      filtered = filtered.filter(b => b.status === selectedStatus);
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="11" class="text-center py-8 text-slate-400">
            কোনো বিলিং রেকর্ড পাওয়া যায়নি।
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(bill => {
      const room = data.rooms.find(r => r.id === bill.roomId);
      const tenant = data.tenants.find(t => t.id === bill.tenantId);
      const utilitySum = (Number(bill.electricity) || 0) + (Number(bill.gas) || 0) + (Number(bill.water) || 0) + (Number(bill.serviceCharge) || 0);

      const statusBadge = bill.status === 'paid' ? 
        `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">পরিশোধিত</span>` :
        bill.status === 'partial' ?
        `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">আংশিক</span>` :
        `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">বকেয়া</span>`;

      return `
        <tr class="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition-colors">
          <td class="py-3.5 px-4 font-mono font-bold text-xs text-slate-500">
            ${bill.id}
          </td>
          <td class="py-3.5 px-4 font-medium text-xs">
            ${AppHelpers.formatMonthName(bill.month)}
          </td>
          <td class="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">
            ${room ? room.number : '-'}
          </td>
          <td class="py-3.5 px-4 font-semibold text-indigo-600 dark:text-indigo-400">
            ${tenant ? tenant.name : 'অজ্ঞাত'}
          </td>
          <td class="py-3.5 px-4 font-mono text-xs">
            ${AppHelpers.formatTaka(bill.baseRent)}
          </td>
          <td class="py-3.5 px-4 font-mono text-xs text-slate-500">
            ${AppHelpers.formatTaka(utilitySum)}
          </td>
          <td class="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
            ${AppHelpers.formatTaka(bill.total)}
          </td>
          <td class="py-3.5 px-4 font-bold text-emerald-600 dark:text-emerald-400">
            ${AppHelpers.formatTaka(bill.paidAmount)}
          </td>
          <td class="py-3.5 px-4 font-bold ${bill.dueAmount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'}">
            ${AppHelpers.formatTaka(bill.dueAmount)}
          </td>
          <td class="py-3.5 px-4">
            ${statusBadge}
          </td>
          <td class="py-3.5 px-4 text-right">
            <div class="flex items-center justify-end gap-1.5">
              <button onclick="BillingModule.openReceiptModal('${bill.id}')" title="মানি রিসিট প্রিন্ট করুন" class="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-lg flex items-center gap-1 transition-colors">
                <i class="fa-solid fa-receipt text-indigo-500"></i> রসিদ
              </button>
              ${bill.dueAmount > 0 ? `
                <button onclick="BillingModule.quickPayModal('${bill.id}')" title="পেমেন্ট জমা করুন" class="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg">
                  জমা
                </button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  populateRoomSelect() {
    const billSelect = document.getElementById('billRoomSelect');
    if (!billSelect) return;

    const occupiedRooms = window.appData.rooms.filter(r => r.status === 'occupied');
    billSelect.innerHTML = occupiedRooms.length > 0 ?
      occupiedRooms.map(r => {
        const tenant = window.appData.tenants.find(t => t.roomId === r.id && t.status === 'active');
        return `<option value="${r.id}">${r.number} - ${tenant ? tenant.name : ''}</option>`;
      }).join('') :
      `<option value="" disabled>কোনো ভাড়াটিয়া বিশিষ্ট রুম নেই</option>`;
  },

  autoFillRoomDetails() {
    const roomId = document.getElementById('billRoomSelect').value;
    const room = window.appData.rooms.find(r => r.id === roomId);
    const tenant = window.appData.tenants.find(t => t.roomId === roomId && t.status === 'active');

    if (tenant) {
      document.getElementById('billTenantNameInput').value = tenant.name;
    } else {
      document.getElementById('billTenantNameInput').value = 'কোনো ভাড়াটিয়া পাওয়া যায়নি';
    }

    if (room) {
      document.getElementById('billRentAmount').value = room.rent;
    }

    if (!document.getElementById('billMonthInput').value) {
      const today = new Date();
      const ym = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
      document.getElementById('billMonthInput').value = ym;
    }

    this.calculateTotal();
  },

  calculateTotal() {
    const rent = Number(document.getElementById('billRentAmount').value) || 0;
    const elect = Number(document.getElementById('billElectricityAmount').value) || 0;
    const gas = Number(document.getElementById('billGasAmount').value) || 0;
    const water = Number(document.getElementById('billWaterAmount').value) || 0;
    const service = Number(document.getElementById('billServiceAmount').value) || 0;

    const total = rent + elect + gas + water + service;
    document.getElementById('billTotalDisplay').textContent = AppHelpers.formatTaka(total);
    return total;
  },

  save(e) {
    e.preventDefault();
    const roomId = document.getElementById('billRoomSelect').value;
    const month = document.getElementById('billMonthInput').value;
    const tenant = window.appData.tenants.find(t => t.roomId === roomId && t.status === 'active');

    if (!roomId || !month || !tenant) {
      alert('রুম এবং মাস সঠিকভাবে নির্বাচন করুন');
      return;
    }

    const baseRent = Number(document.getElementById('billRentAmount').value) || 0;
    const electricity = Number(document.getElementById('billElectricityAmount').value) || 0;
    const gas = Number(document.getElementById('billGasAmount').value) || 0;
    const water = Number(document.getElementById('billWaterAmount').value) || 0;
    const serviceCharge = Number(document.getElementById('billServiceAmount').value) || 0;
    const paidAmount = Number(document.getElementById('billPaidAmount').value) || 0;
    const paymentMethod = document.getElementById('billPaymentMethod').value;

    const total = baseRent + electricity + gas + water + serviceCharge;
    const dueAmount = Math.max(0, total - paidAmount);

    let status = 'unpaid';
    if (paidAmount >= total) status = 'paid';
    else if (paidAmount > 0) status = 'partial';

    const newBill = {
      id: `INV-${month.replace('-', '')}-${Date.now().toString().slice(-4)}`,
      month,
      roomId,
      tenantId: tenant.id,
      baseRent,
      electricity,
      gas,
      water,
      serviceCharge,
      total,
      paidAmount,
      dueAmount,
      status,
      paymentMethod,
      date: new Date().toISOString().split('T')[0]
    };

    window.appData.bills.unshift(newBill);
    StorageService.save(window.appData);
    AppHelpers.closeModal('createBillModal');
    AppHelpers.showToast('বিল সফলভাবে তৈরি করা হয়েছে', 'success');
    window.renderAllApp();
  },

  quickPayModal(billId) {
    const bill = window.appData.bills.find(b => b.id === billId);
    if (!bill) return;

    const payStr = prompt(`বকেয়া টাকা জমা নিন:\nসর্বমোট বাকি: ${bill.dueAmount} টাকা\nকত টাকা জমা করতে চান?`, bill.dueAmount);
    if (payStr === null) return;

    const addPay = Number(payStr) || 0;
    if (addPay <= 0) return;

    bill.paidAmount = (bill.paidAmount || 0) + addPay;
    bill.dueAmount = Math.max(0, bill.total - bill.paidAmount);

    if (bill.paidAmount >= bill.total) {
      bill.status = 'paid';
    } else {
      bill.status = 'partial';
    }

    StorageService.save(window.appData);
    AppHelpers.showToast(`টাকা জমা সম্পন্ন হয়েছে! বর্তমান বকেয়া: ${bill.dueAmount} টাকা`, 'success');
    window.renderAllApp();
  },

  batchGeneratePrompt() {
    const today = new Date();
    const currentMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
    const inputMonth = prompt('কোন মাসের জন্য সব ভাড়াটিয়ার বিল তৈরি করতে চান? (YYYY-MM):', currentMonth);
    if (!inputMonth) return;

    const activeTenants = window.appData.tenants.filter(t => t.status === 'active');
    let count = 0;

    activeTenants.forEach(tenant => {
      const exists = window.appData.bills.some(b => b.roomId === tenant.roomId && b.month === inputMonth);
      if (!exists) {
        const room = window.appData.rooms.find(r => r.id === tenant.roomId);
        const rent = room ? room.rent : 0;
        const gas = 1080;
        const water = 500;
        const service = 1000;
        const total = rent + gas + water + service;

        window.appData.bills.unshift({
          id: `INV-${inputMonth.replace('-', '')}-${Date.now().toString().slice(-4)}-${count}`,
          month: inputMonth,
          roomId: tenant.roomId,
          tenantId: tenant.id,
          baseRent: rent,
          electricity: 0,
          gas,
          water,
          serviceCharge: service,
          total,
          paidAmount: 0,
          dueAmount: total,
          status: 'unpaid',
          paymentMethod: 'বকেয়া',
          date: new Date().toISOString().split('T')[0]
        });
        count++;
      }
    });

    if (count > 0) {
      StorageService.save(window.appData);
      AppHelpers.showToast(`${AppHelpers.toBengaliNumber(count)}টি নতুন মাসিক ইনভয়েস জেনারেট হয়েছে!`, 'success');
      window.renderAllApp();
    } else {
      AppHelpers.showToast('নির্বাচিত মাসের সব ভাড়াটিয়ার বিল ইতিমধ্যে তৈরি করা আছে!', 'info');
    }
  },

  openReceiptModal(billId) {
    const bill = window.appData.bills.find(b => b.id === billId);
    if (!bill) return;

    const room = window.appData.rooms.find(r => r.id === bill.roomId);
    const tenant = window.appData.tenants.find(t => t.id === bill.tenantId);

    document.getElementById('receiptInvoiceNo').textContent = bill.id;
    document.getElementById('receiptDate').textContent = AppHelpers.toBengaliNumber(bill.date || '২০২৬-১০-১০');
    document.getElementById('receiptMonth').textContent = AppHelpers.formatMonthName(bill.month);
    
    const statusEl = document.getElementById('receiptStatusBadge');
    if (bill.status === 'paid') {
      statusEl.textContent = 'পরিশোধিত (PAID)';
      statusEl.className = 'font-bold text-emerald-600';
    } else if (bill.status === 'partial') {
      statusEl.textContent = 'আংশিক পরিশোধ (PARTIAL)';
      statusEl.className = 'font-bold text-amber-600';
    } else {
      statusEl.textContent = 'বকেয়া (UNPAID)';
      statusEl.className = 'font-bold text-rose-600';
    }

    document.getElementById('receiptTenantName').textContent = tenant ? tenant.name : 'ভাড়াটিয়া';
    document.getElementById('receiptTenantPhone').textContent = tenant ? tenant.phone : '-';
    document.getElementById('receiptRoomNumber').textContent = room ? `${room.number} (${room.floor})` : '-';
    document.getElementById('receiptPaymentMethod').textContent = `মাধ্যম: ${bill.paymentMethod || 'নগদ'}`;

    const items = [
      { label: 'মূল ঘর ভাড়া (Base Rent)', amount: bill.baseRent },
      { label: 'বিদ্যুৎ বিল (Electricity Bill)', amount: bill.electricity },
      { label: 'গ্যাস বিল (Gas Bill)', amount: bill.gas },
      { label: 'পানি ও স্যুয়ারেজ বিল (Water Bill)', amount: bill.water },
      { label: 'বিল্ডিং সার্ভিস চার্জ (Service Charge)', amount: bill.serviceCharge },
    ].filter(i => i.amount > 0);

    const tbody = document.getElementById('receiptItemsBody');
    tbody.innerHTML = items.map(item => `
      <tr>
        <td class="py-2 px-3">${item.label}</td>
        <td class="py-2 px-3 text-right font-medium">${AppHelpers.formatTaka(item.amount)}</td>
      </tr>
    `).join('');

    document.getElementById('receiptTotalAmount').textContent = AppHelpers.formatTaka(bill.total);
    document.getElementById('receiptPaidAmount').textContent = AppHelpers.formatTaka(bill.paidAmount);
    document.getElementById('receiptDueAmount').textContent = AppHelpers.formatTaka(bill.dueAmount);

    AppHelpers.openModal('receiptModal');
  }
};
