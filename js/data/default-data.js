/**
 * Default Initial Dataset for Room & Flat Management (নীড়নিবাস)
 */

const DEFAULT_USERS = [
  {
    id: 'u-1',
    name: 'আব্দুল্লাহ এল বাকী',
    email: 'admin@example.com',
    username: 'admin',
    password: 'password123', // In a real backend this is hashed; client-side localStorage handles verification
    role: 'বাড়িওয়ালা (Admin)'
  },
  {
    id: 'u-2',
    name: 'ম্যানেজার করিম',
    email: 'manager@example.com',
    username: 'manager',
    password: 'password123',
    role: 'ম্যানেজার (Manager)'
  }
];

const DEFAULT_DATA = {
  rooms: [
    {
      id: "R-101",
      number: "ফ্ল্যাট ১-এ",
      floor: "১ম তলা",
      type: "সম্পূর্ণ ফ্ল্যাট",
      rent: 18000,
      description: "৩ বেডরুম, ২ বাথ, ডাইনিং ও ১ বারান্দা",
      status: "occupied"
    },
    {
      id: "R-102",
      number: "ফ্ল্যাট ১-বি",
      floor: "১ম তলা",
      type: "সম্পূর্ণ ফ্ল্যাট",
      rent: 16000,
      description: "২ বেডরুম, ২ বাথ, ড্রয়িং ও বারান্দা",
      status: "occupied"
    },
    {
      id: "R-201",
      number: "রুম ২০১",
      floor: "২য় তলা",
      type: "মাস্টার বেড",
      rent: 9500,
      description: "সংযুক্ত বাথরুম ও প্রশস্ত বারান্দা, দক্ষিণমুখী",
      status: "occupied"
    },
    {
      id: "R-202",
      number: "রুম ২০২",
      floor: "২য় তলা",
      type: "সিঙ্গেল রুম",
      rent: 6500,
      description: "কমন বাথরুম, সিঙ্গেল ব্যাচেলর বা ছাত্রী উপযোগী",
      status: "vacant"
    },
    {
      id: "R-301",
      number: "ফ্ল্যাট ৩-এ",
      floor: "৩য় তলা",
      type: "সম্পূর্ণ ফ্ল্যাট",
      rent: 22000,
      description: "লাক্সারি ৩ বেড, লিফট সুবিধা, গ্যাস লাইন সংযোগ",
      status: "occupied"
    },
    {
      id: "R-302",
      number: "ফ্ল্যাট ৩-বি",
      floor: "৩য় তলা",
      type: "সম্পূর্ণ ফ্ল্যাট",
      rent: 20000,
      description: "নতুন রং করা ২ বেড, পশ্চিমমুখী আলো-বাতাসপূর্ণ",
      status: "vacant"
    }
  ],

  tenants: [
    {
      id: "T-101",
      name: "তানভীর আহমেদ",
      roomId: "R-101",
      phone: "01711223344",
      nid: "19922695500012",
      profession: "সফটওয়্যার ইঞ্জিনিয়ার",
      members: 3,
      advance: 36000,
      startDate: "2025-01-01",
      address: "গ্রাম: শিবপুর, জেলা: নরসিংদী",
      status: "active"
    },
    {
      id: "T-102",
      name: "রাকিবুল হাসান",
      roomId: "R-102",
      phone: "01822334455",
      nid: "19883456789012",
      profession: "ব্যাংকার (প্রাইভেট ব্যাংক)",
      members: 4,
      advance: 32000,
      startDate: "2025-03-15",
      address: "মিরপুর-১০, ঢাকা",
      status: "active"
    },
    {
      id: "T-201",
      name: "মাহমুদুর রহমান",
      roomId: "R-201",
      phone: "01933445566",
      nid: "19965678901234",
      profession: "অ্যাকাউন্ট্যান্ট",
      members: 1,
      advance: 10000,
      startDate: "2025-06-01",
      address: "কোতোয়ালী, চট্টগ্রাম",
      status: "active"
    },
    {
      id: "T-301",
      name: "ফারহানা ইয়াসমিন",
      roomId: "R-301",
      phone: "01644556677",
      nid: "19854567890123",
      profession: "কলেজ শিক্ষিকা",
      members: 4,
      advance: 44000,
      startDate: "2024-11-01",
      address: "সদর, ময়মনসিংহ",
      status: "active"
    }
  ],

  bills: [
    {
      id: "INV-202610-01",
      month: "2026-10",
      roomId: "R-101",
      tenantId: "T-101",
      baseRent: 18000,
      electricity: 1650,
      gas: 1080,
      water: 500,
      serviceCharge: 1500,
      total: 22730,
      paidAmount: 22730,
      dueAmount: 0,
      status: "paid",
      paymentMethod: "বিকাশ (bKash)",
      date: "2026-10-05"
    },
    {
      id: "INV-202610-02",
      month: "2026-10",
      roomId: "R-102",
      tenantId: "T-102",
      baseRent: 16000,
      electricity: 1420,
      gas: 1080,
      water: 500,
      serviceCharge: 1500,
      total: 20500,
      paidAmount: 15000,
      dueAmount: 5500,
      status: "partial",
      paymentMethod: "নগদ (Cash)",
      date: "2026-10-07"
    },
    {
      id: "INV-202610-03",
      month: "2026-10",
      roomId: "R-201",
      tenantId: "T-201",
      baseRent: 9500,
      electricity: 650,
      gas: 0,
      water: 300,
      serviceCharge: 500,
      total: 10950,
      paidAmount: 0,
      dueAmount: 10950,
      status: "unpaid",
      paymentMethod: "বকেয়া",
      date: "2026-10-01"
    },
    {
      id: "INV-202610-04",
      month: "2026-10",
      roomId: "R-301",
      tenantId: "T-301",
      baseRent: 22000,
      electricity: 2100,
      gas: 1080,
      water: 600,
      serviceCharge: 2000,
      total: 27780,
      paidAmount: 27780,
      dueAmount: 0,
      status: "paid",
      paymentMethod: "ব্যাংক ট্রান্সফার",
      date: "2026-10-06"
    },
    {
      id: "INV-202609-01",
      month: "2026-09",
      roomId: "R-101",
      tenantId: "T-101",
      baseRent: 18000,
      electricity: 1850,
      gas: 1080,
      water: 500,
      serviceCharge: 1500,
      total: 22930,
      paidAmount: 22930,
      dueAmount: 0,
      status: "paid",
      paymentMethod: "বিকাশ (bKash)",
      date: "2026-09-05"
    },
    {
      id: "INV-202609-02",
      month: "2026-09",
      roomId: "R-102",
      tenantId: "T-102",
      baseRent: 16000,
      electricity: 1500,
      gas: 1080,
      water: 500,
      serviceCharge: 1500,
      total: 20580,
      paidAmount: 20580,
      dueAmount: 0,
      status: "paid",
      paymentMethod: "নগদ (Cash)",
      date: "2026-09-06"
    }
  ],

  maintenance: [
    {
      id: "M-101",
      title: "বেসিন ও পানির লাইনের লিকেজ মেরামত",
      roomId: "R-102",
      cost: 850,
      priority: "জরুরি",
      status: "পেন্ডিং",
      notes: "প্ল্যাম্বার ডেকে পাইপ পরিবর্তন করতে হবে",
      date: "2026-10-08"
    },
    {
      id: "M-102",
      title: "মেইন সার্কিট ব্রেকার ও সুইচ বোর্ড চেক",
      roomId: "R-202",
      cost: 500,
      priority: "সাধারণ",
      status: "চলমান",
      notes: "ইলেকট্রিশিয়ানকে জানানো হয়েছে",
      date: "2026-10-09"
    },
    {
      id: "M-103",
      title: "রুম ২০২ খালি হওয়ার পর নতুন রং ও ওয়াশ",
      roomId: "R-202",
      cost: 4500,
      priority: "সাধারণ",
      status: "সম্পন্ন",
      notes: "বার্জার প্লাস্টিক পেইন্ট করা হয়েছে",
      date: "2026-09-28"
    }
  ]
};
