/* نُول — لوحة التحكم: بيانات تجريبية ثابتة (بذرة ثابتة، نفس الأرقام في كل تحميل) */
(function () {
  'use strict';

  const IMG = 'https://bluener-dotcom.github.io/nool-store/assets/img/';

  const PRODUCTS = [
    { id: 'bed-400',        name: 'طقم ملاءات قطن مصري 400 خيط',  cat: 'bedroom', price: 2450, cost: 1420, stock: 34, variants: ['مفرد 160×240', 'مزدوج 200×240', 'كينج 220×240'], img: 'bed-400.jpg',        sku: 'NL-BED-400' },
    { id: 'bed-800',        name: 'طقم ملاءات ساتان قطن 800 خيط',  cat: 'bedroom', price: 5600, cost: 3300, stock: 9,  variants: ['مزدوج 200×240', 'كينج 220×240'], img: 'bed-800.jpg',        sku: 'NL-BED-800' },
    { id: 'duvet',          name: 'لحاف قطن مبطّن خفيف',           cat: 'bedroom', price: 4200, cost: 2650, stock: 12, variants: ['مفرد', 'مزدوج', 'كينج'], img: 'duvet.jpg',          sku: 'NL-DUV-001' },
    { id: 'pillow-2',       name: 'طقم كيس مخدة — قطعتان',         cat: 'bedroom', price: 480,  cost: 240,  stock: 58, variants: ['عاجي', 'رمادي'], img: 'pillow-2.jpg',       sku: 'NL-PIL-002' },
    { id: 'throw',          name: 'غطاء سرير مطرّز يدويًا',         cat: 'bedroom', price: 1890, cost: 1100, stock: 7,  variants: ['زيتوني', 'طيني'], img: 'throw.jpg',          sku: 'NL-THR-001' },
    { id: 'towel-600',      name: 'بشكير قطن مصري 600 جم',         cat: 'bath',    price: 390,  cost: 190,  stock: 96, variants: ['70×140', '90×160'], img: 'towel-600.jpg',      sku: 'NL-TWL-600' },
    { id: 'towel-set4',     name: 'طقم بشاكير 4 قطع',              cat: 'bath',    price: 1290, cost: 720,  stock: 21, variants: ['أربعة ألوان'], img: 'towel-set4.jpg',     sku: 'NL-TWS-004' },
    { id: 'robe',           name: 'روب حمام وافل',                 cat: 'bath',    price: 1450, cost: 820,  stock: 5,  variants: ['M', 'L', 'XL'], img: 'robe.jpg',           sku: 'NL-ROB-001' },
    { id: 'bathmat',        name: 'سجادة حمام قطنية',              cat: 'bath',    price: 520,  cost: 260,  stock: 44, variants: ['50×80', '60×100'], img: 'bathmat.jpg',        sku: 'NL-BMT-001' },
    { id: 'table-cloth',    name: 'مفرش سفرة كتان',                cat: 'table',   price: 1650, cost: 950,  stock: 16, variants: ['4 أفراد', '6 أفراد', '8 أفراد'], img: 'table-cloth.jpg',    sku: 'NL-TBC-001' },
    { id: 'kitchen-towels', name: 'طقم فوط مطبخ — 3 قطع',          cat: 'table',   price: 340,  cost: 165,  stock: 3,  variants: ['كريمي', 'زيتوني'], img: 'kitchen-towels.jpg', sku: 'NL-KTW-003' },
    { id: 'kids-set',       name: 'طقم سرير أطفال قطن',            cat: 'kids',    price: 1950, cost: 1150, stock: 18, variants: ['مفرد 120×200'], img: 'kids-set.jpg',       sku: 'NL-KDS-001' },
    { id: 'kids-blanket',   name: 'بطانية أطفال مبطنة',            cat: 'kids',    price: 890,  cost: 480,  stock: 26, variants: ['120×150'], img: 'kids-blanket.jpg',   sku: 'NL-KDB-001' }
  ];

  const CUSTOMERS = [
    { id: 'C-1041', name: 'منى حسن',        phone: '01122334455', gov: 'الإسكندرية', since: '2025-03-14', orders: 6, spent: 8420 },
    { id: 'C-1042', name: 'أحمد الشريف',    phone: '01098765432', gov: 'القاهرة',    since: '2025-05-02', orders: 4, spent: 6180 },
    { id: 'C-1043', name: 'سارة عبد العال', phone: '01233445566', gov: 'الجيزة',     since: '2025-07-21', orders: 3, spent: 3270 },
    { id: 'C-1044', name: 'خالد منصور',     phone: '01555667788', gov: 'المنصورة',   since: '2025-08-09', orders: 2, spent: 2840 },
    { id: 'C-1045', name: 'ياسمين فؤاد',    phone: '01199887766', gov: 'القاهرة',    since: '2025-09-30', orders: 5, spent: 9460 },
    { id: 'C-1046', name: 'عمر الجندي',     phone: '01066554433', gov: 'طنطا',       since: '2025-11-11', orders: 1, spent: 1290 },
    { id: 'C-1047', name: 'نور الهدى',      phone: '01277889900', gov: 'الإسكندرية', since: '2025-12-01', orders: 2, spent: 2410 },
    { id: 'C-1048', name: 'مصطفى كامل',     phone: '01011223344', gov: 'أسيوط',      since: '2026-01-18', orders: 3, spent: 5120 },
    { id: 'C-1049', name: 'هبة سمير',       phone: '01144332211', gov: 'القاهرة',    since: '2026-02-07', orders: 1, spent: 890 },
    { id: 'C-1050', name: 'طارق عبد الله',  phone: '01288990011', gov: 'بورسعيد',    since: '2026-03-25', orders: 2, spent: 3680 },
    { id: 'C-1051', name: 'ريم مصطفى',      phone: '01566778899', gov: 'الجيزة',     since: '2026-05-16', orders: 1, spent: 2450 },
    { id: 'C-1052', name: 'كريم سليمان',    phone: '01033221100', gov: 'المنيا',     since: '2026-08-03', orders: 2, spent: 1740 }
  ];

  const TEAM = [
    { name: 'هدى عبد الرحمن', role: 'admin',   email: 'hoda@nool.example',   last: 'اليوم 09:12' },
    { name: 'محمود رشدي',     role: 'ops',     email: 'mahmoud@nool.example', last: 'اليوم 08:40' },
    { name: 'دعاء فتحي',      role: 'support', email: 'doaa@nool.example',    last: 'أمس 18:05' },
    { name: 'سيف الدين',      role: 'stock',   email: 'saif@nool.example',    last: 'أمس 16:22' }
  ];

  const STATUS = {
    new:        { ar: 'جديد',       cls: 'new' },
    processing: { ar: 'قيد التجهيز', cls: 'processing' },
    shipped:    { ar: 'تم الشحن',   cls: 'shipped' },
    delivered:  { ar: 'تم التسليم', cls: 'delivered' },
    cancelled:  { ar: 'ملغي',       cls: 'cancelled' },
    returned:   { ar: 'مرتجع',      cls: 'returned' }
  };

  const GOV_FEE = { 'القاهرة': 60, 'الجيزة': 65, 'الإسكندرية': 70, 'المنصورة': 75, 'طنطا': 75, 'أسيوط': 95, 'بورسعيد': 80, 'المنيا': 95 };

  /* مولد أرقام ثابت: نفس الطلبات في كل تحميل */
  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function buildOrders() {
    const r = rng(20261209);
    const orders = [];
    const today = new Date('2026-12-09T18:00:00+02:00');
    let n = 0;
    for (let d = 44; d >= 0; d--) {
      const day = new Date(today.getTime() - d * 86400000);
      const dow = day.getDay(); // 5 = الجمعة
      let count = 1 + Math.floor(r() * 3);
      if (dow === 5) count = Math.max(1, count - 1);
      if (d > 30) count = Math.max(1, count - 1);
      for (let k = 0; k < count; k++) {
        n++;
        const cust = CUSTOMERS[Math.floor(r() * CUSTOMERS.length)];
        const items = [];
        const itemCount = r() < 0.55 ? 1 : (r() < 0.8 ? 2 : 3);
        const used = {};
        for (let i = 0; i < itemCount; i++) {
          let p = PRODUCTS[Math.floor(r() * PRODUCTS.length)];
          let guard = 0;
          while (used[p.id] && guard++ < 6) p = PRODUCTS[Math.floor(r() * PRODUCTS.length)];
          used[p.id] = true;
          items.push({
            productId: p.id,
            variant: p.variants[Math.floor(r() * p.variants.length)],
            qty: r() < 0.78 ? 1 : 2,
            price: p.price
          });
        }
        const sub = items.reduce((a, it) => a + it.price * it.qty, 0);
        const ship = sub >= 2000 ? 0 : (GOV_FEE[cust.gov] || 70);
        let status;
        if (d === 0) status = r() < 0.55 ? 'new' : 'processing';
        else if (d <= 2) status = r() < 0.4 ? 'processing' : 'shipped';
        else if (d <= 6) status = r() < 0.55 ? 'shipped' : 'delivered';
        else status = r() < 0.88 ? 'delivered' : (r() < 0.6 ? 'cancelled' : 'returned');
        const stamp = new Date(day.getTime());
        stamp.setHours(9 + Math.floor(r() * 10), Math.floor(r() * 60), 0, 0);
        orders.push({
          id: 'NOOL-2026-' + (3100 + n),
          customerId: cust.id,
          customer: cust.name,
          phone: cust.phone,
          gov: cust.gov,
          address: 'شارع ' + (3 + Math.floor(r() * 40)) + '، ' + cust.gov,
          date: stamp.toISOString(),
          items: items,
          subtotal: sub,
          shipping: ship,
          total: sub + ship,
          status: status,
          payment: 'الدفع عند الاستلام',
          note: ''
        });
      }
    }
    return orders.reverse();
  }

  const ORDERS = buildOrders();

  const money = (n) => new Intl.NumberFormat('en-US').format(Math.round(n)) + ' ج.م';
  const num = (n) => new Intl.NumberFormat('en-US').format(n);
  const dateAr = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
  };
  const timeAr = (iso) => new Date(iso).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  const dayKey = (iso) => new Date(iso).toISOString().slice(0, 10);

  window.NOOL = {
    PRODUCTS, CUSTOMERS, ORDERS, TEAM, STATUS, GOV_FEE, IMG,
    money, num, dateAr, timeAr, dayKey
  };
})();
