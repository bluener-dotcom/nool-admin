/* نُول — لوحة التحكم: الحالة، الصلاحيات، الهيكل العام */
(function () {
  'use strict';
  const N = window.NOOL;
  const KEY = 'nool-admin-v1';

  /* ---------------- الحالة ---------------- */
  const DEFAULTS = {
    session: null,
    orderStatus: {},   // {orderId: status}
    products: {},      // {id: {price, stock, name}}
    activity: []       // [{ts, who, what}]
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULTS));
      const s = JSON.parse(raw);
      return Object.assign(JSON.parse(JSON.stringify(DEFAULTS)), s);
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULTS));
    }
  }
  let state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function resetAll() { state = JSON.parse(JSON.stringify(DEFAULTS)); save(); }

  /* ---------------- المنتجات مع التعديلات ---------------- */
  function products() {
    return N.PRODUCTS.map(function (p) {
      const o = state.products[p.id] || {};
      return Object.assign({}, p, {
        name: o.name || p.name,
        price: o.price != null ? o.price : p.price,
        stock: o.stock != null ? o.stock : p.stock,
        edited: !!(o.name || o.price != null || o.stock != null)
      });
    });
  }
  function product(id) { return products().filter(function (p) { return p.id === id; })[0]; }

  function updateProduct(id, patch) {
    state.products[id] = Object.assign({}, state.products[id] || {}, patch);
    log('عدّل المنتج ' + (product(id) || {}).name);
    save();
  }

  /* ---------------- الطلبات مع التعديلات ---------------- */
  function orders() {
    return N.ORDERS.map(function (o) {
      return Object.assign({}, o, { status: state.orderStatus[o.id] || o.status });
    });
  }
  function order(id) { return orders().filter(function (o) { return o.id === id; })[0]; }

  function setStatus(id, status) {
    state.orderStatus[id] = status;
    log('غيّر حالة الطلب ' + id + ' إلى ' + N.STATUS[status].ar);
    save();
  }

  function log(what) {
    state.activity.unshift({ ts: new Date().toISOString(), who: (state.session || {}).name || '—', what: what });
    state.activity = state.activity.slice(0, 40);
  }

  /* ---------------- الجلسة والصلاحيات ---------------- */
  const ROLES = {
    admin:   { ar: 'مدير المتجر',   perms: ['overview', 'orders', 'products', 'inventory', 'customers', 'team', 'money', 'edit-price', 'edit-status'] },
    ops:     { ar: 'مسؤول تشغيل',   perms: ['overview', 'orders', 'products', 'inventory', 'customers', 'money', 'edit-status'] },
    support: { ar: 'خدمة العملاء',  perms: ['overview', 'orders', 'customers', 'edit-status'] },
    stock:   { ar: 'مسؤول مخزون',   perms: ['overview', 'products', 'inventory', 'edit-stock'] }
  };

  const USERS = {
    'hoda@nool.example':   { pw: 'nool2026', name: 'هدى عبد الرحمن', role: 'admin' },
    'mahmoud@nool.example':{ pw: 'nool2026', name: 'محمود رشدي',     role: 'ops' },
    'saif@nool.example':   { pw: 'nool2026', name: 'سيف الدين',      role: 'stock' }
  };

  function signIn(email, pw) {
    const u = USERS[(email || '').trim().toLowerCase()];
    if (!u || u.pw !== pw) return false;
    state.session = { email: email.trim().toLowerCase(), name: u.name, role: u.role, at: new Date().toISOString() };
    log('سجّل الدخول');
    save();
    return true;
  }
  function signOut() { state.session = null; save(); location.replace('index.html'); }
  function session() { return state.session; }
  function can(perm) {
    const s = session();
    if (!s) return false;
    return ROLES[s.role].perms.indexOf(perm) !== -1;
  }
  function guard() {
    if (!session()) { location.replace('index.html'); return false; }
    return true;
  }

  /* ---------------- الحسابات ---------------- */
  function metrics() {
    const os = orders();
    const live = os.filter(function (o) { return o.status !== 'cancelled' && o.status !== 'returned'; });
    const revenue = live.reduce(function (a, o) { return a + o.total; }, 0);
    const paidDelivered = os.filter(function (o) { return o.status === 'delivered'; })
                            .reduce(function (a, o) { return a + o.total; }, 0);
    const aov = live.length ? revenue / live.length : 0;
    const byStatus = {};
    Object.keys(N.STATUS).forEach(function (k) { byStatus[k] = 0; });
    os.forEach(function (o) { byStatus[o.status] = (byStatus[o.status] || 0) + 1; });

    // الإيراد اليومي لآخر 14 يومًا
    const days = [];
    const today = new Date('2026-12-09T23:59:59+02:00');
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      days.push({ key: key, date: d, value: 0, count: 0 });
    }
    const idx = {};
    days.forEach(function (d, i) { idx[d.key] = i; });
    live.forEach(function (o) {
      const k = N.dayKey(o.date);
      if (idx[k] != null) { days[idx[k]].value += o.total; days[idx[k]].count += 1; }
    });

    // الأكثر بيعًا
    const units = {};
    live.forEach(function (o) {
      o.items.forEach(function (it) {
        units[it.productId] = (units[it.productId] || 0) + it.qty;
      });
    });
    const best = Object.keys(units).map(function (id) {
      return { product: product(id), units: units[id], revenue: units[id] * (product(id) || { price: 0 }).price };
    }).sort(function (a, b) { return b.units - a.units; }).slice(0, 5);

    const low = products().filter(function (p) { return p.stock <= 10; })
      .sort(function (a, b) { return a.stock - b.stock; });

    const pending = os.filter(function (o) { return o.status === 'new' || o.status === 'processing'; }).length;

    return {
      orders: os, revenue: revenue, paidDelivered: paidDelivered, aov: aov,
      byStatus: byStatus, days: days, best: best, low: low, pending: pending,
      count: os.length, customers: N.CUSTOMERS.length
    };
  }

  /* ---------------- الهيكل ---------------- */
  const ICONS = {
    overview: '<path d="M3 12h6V3H3v9Zm8 9h6V9h-6v12Zm8-6h6V6h-6v9Z"/>',
    orders:   '<path d="M6 2h9l5 5v15H6V2Zm8 1.5V8h4.5"/>',
    products: '<path d="M4 7h16v13H4V7Zm4-4h8v4H8V3Z"/>',
    inventory:'<path d="M3 8h18v12H3V8Zm3-4h12v4H6V4Z"/><path d="M9 13h6"/>',
    customers:'<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    team:     '<path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm8 1a3 3 0 1 0 0-6"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M17 21a6 6 0 0 1 5-5.9"/>'
  };

  const NAV = [
    { id: 'overview',  href: 'overview.html',  label: 'نظرة عامة',     icon: 'overview' },
    { id: 'orders',    href: 'orders.html',    label: 'الطلبات',         icon: 'orders' },
    { id: 'products',  href: 'products.html',  label: 'المنتجات',        icon: 'products' },
    { id: 'inventory', href: 'inventory.html', label: 'المخزون',         icon: 'inventory' },
    { id: 'customers', href: 'customers.html', label: 'العملاء',         icon: 'customers' },
    { id: 'team',      href: 'team.html',      label: 'الفريق والصلاحيات', icon: 'team' }
  ];

  const BRAND_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#F3EEE4"/><g stroke="#3D4A3A" stroke-width="1.6" stroke-linecap="round"><path d="M13 11v18"/><path d="M20 9v22"/><path d="M27 11v18"/><path d="M10 17h20"/><path d="M10 24h20"/></g></svg>';

  function ribbon() {
    return '<div class="demo-ribbon">لوحة تحكم تجريبية ببيانات وهمية — عرض من تنفيذ <b>Bluener Technologies</b> لعلامة نُول الافتراضية. لا خادم ولا قاعدة بيانات: البيانات ثابتة، والدخول تجريبي.</div>';
  }

  function shell(active, title, subtitle) {
    const s = session();
    const role = ROLES[s.role].ar;
    const links = NAV.filter(function (n) { return can(n.id); }).map(function (n) {
      return '<a class="side__link' + (n.id === active ? ' is-active' : '') + '" href="' + n.href + '">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + ICONS[n.icon] + '</svg>' +
        '<span>' + n.label + '</span></a>';
    }).join('');

    const m = metrics();
    const pendingBadge = m.pending ? '<span class="side__badge">' + m.pending + '</span>' : '';

    document.body.insertAdjacentHTML('afterbegin',
      ribbon() +
      '<div class="shell">' +
        '<aside class="side" id="side">' +
          '<div class="side__brand">' + BRAND_SVG + '<div><b>نُول</b><span>NOOL ADMIN</span></div></div>' +
          '<div class="side__group">إدارة المتجر</div>' +
          links.replace('الطلبات</span>', 'الطلبات</span>' + pendingBadge) +
          '<div class="side__foot">' +
            '<div class="side__user">' +
              '<div class="avatar">' + s.name.split(' ')[0].slice(0, 2) + '</div>' +
              '<div><b>' + s.name + '</b><span>' + role + '</span></div>' +
            '</div>' +
            '<button class="side__link" type="button" id="signOut" style="width:100%">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M15 17l5-5-5-5"/><path d="M20 12H9"/><path d="M12 4H5v16h7"/></svg>' +
              '<span>تسجيل الخروج</span></button>' +
          '</div>' +
        '</aside>' +
        '<div class="main">' +
          '<div class="topbar">' +
            '<button class="side__toggle" id="sideToggle" aria-label="القائمة">☰</button>' +
            '<div><h1>' + title + '</h1><div class="topbar__sub">' + subtitle + '</div></div>' +
            '<div class="topbar__spacer"></div>' +
            '<label class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>' +
              '<input type="search" id="globalSearch" placeholder="ابحث برقم الطلب أو اسم العميل" aria-label="بحث"></label>' +
            '<span class="badge badge--role">' + role + '</span>' +
          '</div>' +
          '<div class="page" id="page"></div>' +
        '</div>' +
      '</div>' +
      '<div class="toast" id="toast" role="status" aria-live="polite"></div>'
    );

    document.getElementById('signOut').addEventListener('click', signOut);
    document.getElementById('sideToggle').addEventListener('click', function () {
      document.getElementById('side').classList.toggle('is-open');
    });
    const gs = document.getElementById('globalSearch');
    if (gs) gs.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && gs.value.trim()) {
        location.href = 'orders.html?q=' + encodeURIComponent(gs.value.trim());
      }
    });
  }

  function toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }

  /* ---------------- الرسوم ---------------- */
  function areaChart(el, series, opts) {
    opts = opts || {};
    const w = 640, h = opts.height || 190, pad = { t: 12, r: 8, b: 26, l: 8 };
    const max = Math.max.apply(null, series.map(function (d) { return d.value; }).concat([1]));
    const step = (w - pad.l - pad.r) / Math.max(1, series.length - 1);
    const y = function (v) { return pad.t + (h - pad.t - pad.b) * (1 - v / max); };
    const pts = series.map(function (d, i) { return [pad.l + i * step, y(d.value)]; });
    const line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    const area = line + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (h - pad.b) + ' L' + pts[0][0].toFixed(1) + ' ' + (h - pad.b) + ' Z';
    const grid = [0, 0.5, 1].map(function (f) {
      const yy = pad.t + (h - pad.t - pad.b) * f;
      return '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + yy + '" y2="' + yy + '" stroke="#EFE7D9" stroke-width="1"/>';
    }).join('');
    const labels = series.map(function (d, i) {
      if (i % 2 !== 0 && i !== series.length - 1) return '';
      return '<text x="' + (pad.l + i * step) + '" y="' + (h - 8) + '" text-anchor="middle">' + new Date(d.date).toLocaleDateString('ar-EG', { day: 'numeric', month: 'numeric' }) + '</text>';
    }).join('');
    const dots = pts.map(function (p, i) {
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === pts.length - 1 ? 4 : 0) + '" fill="#3D4A3A"/>';
    }).join('');
    el.innerHTML = '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" role="img" aria-label="الإيراد اليومي">' +
      grid +
      '<path d="' + area + '" fill="rgba(85,101,79,.14)"/>' +
      '<path d="' + line + '" fill="none" stroke="#3D4A3A" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' +
      dots + labels + '</svg>';
  }

  function donut(el, parts) {
    const total = parts.reduce(function (a, p) { return a + p.value; }, 0) || 1;
    const R = 54, C = 2 * Math.PI * R;
    let offset = 0;
    const segs = parts.map(function (p) {
      const len = (p.value / total) * C;
      const seg = '<circle r="' + R + '" cx="70" cy="70" fill="none" stroke="' + p.color + '" stroke-width="18" ' +
        'stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 70 70)"/>';
      offset += len;
      return seg;
    }).join('');
    el.innerHTML = '<svg viewBox="0 0 140 140" width="140" height="140" role="img" aria-label="الطلبات حسب الحالة">' + segs +
      '<text x="70" y="66" text-anchor="middle" style="font-size:19px;font-weight:600;fill:#221E19">' + total + '</text>' +
      '<text x="70" y="84" text-anchor="middle" style="font-size:10px;fill:#7A7065">طلب</text></svg>';
  }

  function spark(el, values, color) {
    const w = 120, h = 34;
    const max = Math.max.apply(null, values.concat([1]));
    const step = w / Math.max(1, values.length - 1);
    const d = values.map(function (v, i) { return (i ? 'L' : 'M') + (i * step).toFixed(1) + ' ' + (h - 3 - (h - 6) * (v / max)).toFixed(1); }).join(' ');
    el.innerHTML = '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' +
      '<path d="' + d + '" fill="none" stroke="' + (color || '#55654F') + '" stroke-width="1.8" stroke-linecap="round"/></svg>';
  }

  window.ADMIN = {
    state: function () { return state; },
    save: save, resetAll: resetAll,
    products: products, product: product, updateProduct: updateProduct,
    orders: orders, order: order, setStatus: setStatus,
    session: session, can: can, guard: guard, signIn: signIn, signOut: signOut,
    ROLES: ROLES, USERS: USERS, TEAM: N.TEAM,
    metrics: metrics, shell: shell, ribbon: ribbon, toast: toast,
    areaChart: areaChart, donut: donut, spark: spark,
    money: N.money, num: N.num, dateAr: N.dateAr, timeAr: N.timeAr, STATUS: N.STATUS
  };
})();

/* ---------- ملاحظة صغيرة أسفل المحتوى: كل شيء قابل للتغيير ---------- */
(function () {
  'use strict';
  var KEY = 'nool-admin-note-dismissed';
  var CSS = '.brand-note{max-width:900px;margin:30px 28px 8px}' +
    '.brand-note__inner{display:flex;align-items:center;gap:16px;flex-wrap:wrap;background:#F5EEE2;border:1px solid #E6DCCC;border-radius:16px;padding:13px 18px}' +
    '.brand-note__text{flex:1;min-width:240px;margin:0;font-size:13.5px;line-height:1.65;color:#4B433A}' +
    '.brand-note__text b{font-weight:600;color:#221E19}' +
    '.brand-note__cta{flex:none;display:inline-flex;align-items:center;gap:7px;background:#3D4A3A;color:#fff;border-radius:999px;padding:8px 16px;font-size:13px;font-weight:500;text-decoration:none}' +
    '.brand-note__cta:hover{background:#33402F}' +
    '.brand-note__close{flex:none;width:30px;height:30px;border-radius:50%;border:1px solid #D3C7B4;background:transparent;color:#7A7065;font-size:17px;line-height:1;display:grid;place-items:center;cursor:pointer}' +
    '.brand-note__close:hover{border-color:#3D4A3A;color:#3D4A3A}' +
    '@media(max-width:860px){.brand-note{margin:22px 16px 8px}.brand-note__inner{padding:12px 14px;gap:10px}.brand-note__cta{width:100%;justify-content:center}}';

  function build() {
    try { if (sessionStorage.getItem(KEY) === '1') return; } catch (e) {}
    var main = document.querySelector('.main');
    if (!main || document.querySelector('.brand-note')) return;

    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    var note = document.createElement('aside');
    note.className = 'brand-note';
    note.setAttribute('aria-label', 'ملاحظة عن هذه النسخة التجريبية');
    note.innerHTML = '<div class="brand-note__inner">' +
      '<p class="brand-note__text"><b>هذه نسخة تجريبية.</b> الألوان والاسم والشعار والمنتجات قابلة للتغيير لعلامتك، أو اطلب نموذجًا مختلفًا تمامًا من الصفر على ذوقك.</p>' +
      '<a class="brand-note__cta" href="https://bluener-dotcom.github.io/bluener-technologies/contact.html?project=nool-admin#project-form">اطلب نموذجك</a>' +
      '<button class="brand-note__close" type="button" aria-label="إغلاق الملاحظة">&times;</button>' +
      '</div>';

    main.appendChild(note);

    note.querySelector('.brand-note__close').addEventListener('click', function () {
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      note.remove();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();

/* ------------------------------------------------------------------
   ملصق البيانات التجريبية عند الأرقام نفسها: شريحة على رأس كل بطاقة
   تحمل جدول أرقام، فلا يظهر رقم في جدول بلا ملصق.
   ------------------------------------------------------------------ */
(function () {
  var CHIP = '<span class="sample-chip">بيانات تجريبية</span>';
  function tag() {
    var heads = document.querySelectorAll('.card__head h3:not([data-smp])');
    Array.prototype.forEach.call(heads, function (h) {
      var card = h.closest('.card');
      if (card && card.querySelector('table')) {
        h.setAttribute('data-smp', '1');
        h.insertAdjacentHTML('beforeend', ' ' + CHIP);
      }
    });
  }
  var timer;
  function schedule() { clearTimeout(timer); timer = setTimeout(tag, 60); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule);
  else schedule();
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
})();

/* ---------------------------------------------------------------
   شريط التنبيه يبقى مثبتًا أثناء التمرير: نقيس ارتفاعه ليجلس
   الترويسة تحته مباشرة بدل أن تختفي أو تتغطى.
   --------------------------------------------------------------- */
(function () {
  function sync() {
    var b = document.querySelector('.demo-bar, .demo-ribbon');
    if (!b) return;
    document.documentElement.style.setProperty('--demo-h', b.offsetHeight + 'px');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  else sync();
  window.addEventListener('load', sync);
  window.addEventListener('resize', sync);
})();
