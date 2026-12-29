/* AboutMoney — Local-First Personal Finance Frontend */
(() => {
  "use strict";

  const KEYS = {
    tx: "@PaymentTransactions",
    budget: "@MonthlyBudget",
    groups: "@SplitwiseProjects",
    splits: "@SplitwiseSplits",
    goals: "@SavingsGoals",
    recurring: "@EmiPlans",
    lent: "@LentBorrowRecords",
    theme: "@DarkMode",
    privacy: "@AppLockPrivacyScreen",
    user: "@User",
    upi: "@UserUpiId",
    currency: "@Currency",
    impulses: "@ImpulseGuardItems",
    impulseSaved: "@ImpulseSavedTotal",
  };

  const CATEGORIES = {
    Food: { color: "#ff7a59", bg: "rgba(255,122,89,0.16)", icon: '<path d="M4 11h16a8 8 0 0 1-16 0ZM12 3v3m-4-2v2m8-2v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' },
    Shopping: { color: "#a78bfa", bg: "rgba(167,139,250,0.16)", icon: '<path d="M6 7h12l1 13H5L6 7Zm3 0a3 3 0 1 1 6 0" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' },
    Travel: { color: "#38bdf8", bg: "rgba(56,189,248,0.16)", icon: '<path d="M5 17h14l1-6-3-4H7L4 11l1 6Zm2 0v2m10-2v2M8 12h.01M16 12h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' },
    Rent: { color: "#0d9488", bg: "rgba(13,148,136,0.18)", icon: '<path d="M4 11l8-6 8 6v9H4v-9Zm5 9v-5h6v5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' },
    Subscriptions: { color: "#f472b6", bg: "rgba(244,114,182,0.16)", icon: '<rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M10 9.5l5 2.5-5 2.5v-5Z" fill="currentColor"/>' },
    Health: { color: "#34c759", bg: "rgba(52,199,89,0.16)", icon: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' },
    EMI: { color: "#ff9f0a", bg: "rgba(255,159,10,0.16)", icon: '<rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M7 15h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' },
    Investments: { color: "#2dd4bf", bg: "rgba(45,212,191,0.16)", icon: '<path d="M4 17l5-5 4 3 7-8m0 0h-5m5 0v5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' },
    Home: { color: "#60a5fa", bg: "rgba(96,165,250,0.16)", icon: '<path d="M12 3v18M5 10h14M7 15h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' },
    Salary: { color: "#34c759", bg: "rgba(52,199,89,0.18)", icon: '<path d="M12 4v16m4-12.5c0-1.4-1.8-2.5-4-2.5s-4 1.1-4 2.5 1.8 2.5 4 2.5 4 1.1 4 2.5-1.8 2.5-4 2.5-4-1.1-4-2.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' },
    Refund: { color: "#4ade80", bg: "rgba(74,222,128,0.16)", icon: '<path d="M4 12a8 8 0 1 0 2.5-5.8L4 9m0-5v5h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' },
    Other: { color: "#94a3b8", bg: "rgba(148,163,184,0.16)", icon: '<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.8"/><path d="M9.5 12h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' },
  };

  const METHODS = ["GPay", "PhonePe", "Paytm", "Amazon Pay", "UPI", "Credit Card", "Debit Card", "Cash", "Bank"];
  const CURRENCY_META = {
    INR: { locale: "en-IN", symbol: "₹" },
    USD: { locale: "en-US", symbol: "$" },
    EUR: { locale: "de-DE", symbol: "€" },
    GBP: { locale: "en-GB", symbol: "£" },
  };
  const TAB_ORDER = ["home", "history", "splits", "insights", "money"];
  const TAB_TITLES = {
    home: "Today",
    history: "History",
    splits: "Splits",
    insights: "Insights",
    money: "Money",
  };

  const ICONS = {
    sun: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.8"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none"><path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6S2 12 2 12Z" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="2.8" stroke="currentColor" stroke-width="1.8"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" fill="none"><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M6.5 6.8C3.9 8.5 2 12 2 12s3.8 6 10 6c2 0 3.7-.6 5.2-1.5m2.3-2C21.1 13.1 22 12 22 12s-3.8-6-10-6c-.7 0-1.4.1-2 .2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  };

  // Strict completed-payment filter (blocks loan ads, cashback promos, recharge offers, OTPs)
  const PROMO_BLOCK_RE = /\b(pre[\s-]?approved|instant\s+loan|personal\s+loan|loan\s+(?:of|up\s*to|upto)|eligible\s+for|credit\s+limit|apply\s+now|cashback\s+up\s*to|win\s+up\s*to|earn\s+up\s*to|save\s+up\s*to|up\s*to\s*(?:₹|rs\.?|inr)|upto\s*(?:₹|rs\.?|inr)|discount|voucher|coupon|scratch\s*card|offer|limited\s+time|congrats|congratulations|recharge\s+(?:now|today|plan|pack|before)|validity|gb\s*\/\s*day|unlimited\s+calls?|days?\s+validity|will\s+be\s+debited|due\s+on|reminder|otp|one[\s-]?time[\s-]?password|upi\s+pin|failed|declined|unsuccessful|pending|collect\s+request|payment\s+request|requested\s+you|no[\s-]?cost\s+emi|mutual\s+fund|insurance)\b/i;
  const SMS_PAY_RE = /(?:debited|credited|withdrawn|spent|deducted|deposited|refunded)\b|\b(?:paid|sent|received|transferred)\b[^;\n]{0,40}(?:₹|INR|Rs\.?|[0-9])/i;

  // Helpers
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const daysAgoIso = (n) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return isoDay(d);
  };
  const addDaysIso = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return isoDay(d);
  };
  const addMonthsIso = (m) => {
    const d = new Date();
    d.setMonth(d.getMonth() + m);
    return isoDay(d);
  };
  function dueCountdownInfo(dueDateStr) {
    if (!dueDateStr) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dueDateStr + "T00:00:00");
    const days = Math.round((target - today) / 86400000);
    if (days < 0) return { label: `Overdue ${Math.abs(days)}d`, cls: "is-overdue", days };
    if (days === 0) return { label: "Due today", cls: "is-overdue", days };
    if (days <= 3) return { label: `Due in ${days}d`, cls: "is-soon", days };
    if (days >= 45) return { label: `Due in ~${Math.round(days / 30)} mo`, cls: "is-ok", days };
    return { label: `Due in ${days}d`, cls: "is-ok", days };
  }
  const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
  function udharRemaining(l) {
    if (!l || l.settled) return 0;
    const total = Math.max(0, Number(l.amount) || 0);
    const paid = Math.max(0, Number(l.paidAmount) || 0);
    return Math.max(0, round2(total - paid));
  }
  const escapeHtml = (str) => String(str ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function readStore(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  function writeStore(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (err) {
      toast("Storage limit reached. Try exporting a backup.");
      console.error(err);
    }
  }

  function buildDemoData() {
    return {
      tx: [
        { id: uid(), title: "Monthly Salary", amount: 85000, category: "Salary", method: "Bank", date: daysAgoIso(12), type: "income", time: "09:15" },
        { id: uid(), title: "House Rent", amount: 18000, category: "Rent", method: "UPI", date: daysAgoIso(10), type: "expense", time: "10:02" },
        { id: uid(), title: "NIFTY 50 Index SIP", amount: 5000, category: "Investments", method: "Bank", date: daysAgoIso(8), type: "expense", time: "08:30" },
        { id: uid(), title: "Swiggy Dinner", amount: 540, category: "Food", method: "GPay", date: daysAgoIso(0), type: "expense", time: "20:42" },
        { id: uid(), title: "Blue Tokai Coffee", amount: 280, category: "Food", method: "PhonePe", date: daysAgoIso(0), type: "expense", time: "11:18" },
        { id: uid(), title: "Metro Card Recharge", amount: 400, category: "Travel", method: "Paytm", date: daysAgoIso(1), type: "expense", time: "08:55" },
        { id: uid(), title: "Blinkit Groceries", amount: 1120, category: "Food", method: "GPay", date: daysAgoIso(1), type: "expense", time: "19:10" },
        { id: uid(), title: "Spotify Duo", amount: 149, category: "Subscriptions", method: "Credit Card", date: daysAgoIso(2), type: "expense", time: "06:00" },
        { id: uid(), title: "Uber Airport Ride", amount: 790, category: "Travel", method: "PhonePe", date: daysAgoIso(3), type: "expense", time: "17:35" },
        { id: uid(), title: "Myntra Running Shoes", amount: 2899, category: "Shopping", method: "Credit Card", date: daysAgoIso(4), type: "expense", time: "15:22" },
        { id: uid(), title: "Apollo Pharmacy", amount: 640, category: "Health", method: "GPay", date: daysAgoIso(5), type: "expense", time: "14:05" },
        { id: uid(), title: "Electricity Bill", amount: 1420, category: "Home", method: "Paytm", date: daysAgoIso(6), type: "expense", time: "12:40" },
        { id: uid(), title: "Freelance UI Bonus", amount: 12000, category: "Salary", method: "Bank", date: daysAgoIso(6), type: "income", time: "18:00" },
        { id: uid(), title: "Cashback Refund", amount: 250, category: "Refund", method: "Paytm", date: daysAgoIso(3), type: "income", time: "13:12" },
      ],
      groups: [
        { id: "grp-goa", name: "Goa Trip", members: ["You", "Riya", "Kabir", "Dev"] },
        { id: "grp-flat", name: "Flat 402", members: ["You", "Rohan"] },
      ],
      splits: [
        { id: uid(), groupId: "grp-goa", title: "Beach Villa Booking", amount: 12000, paidBy: "You", participants: ["You", "Riya", "Kabir", "Dev"], date: daysAgoIso(7) },
        { id: uid(), groupId: "grp-goa", title: "Scooty Rentals", amount: 2400, paidBy: "Riya", participants: ["You", "Riya", "Kabir", "Dev"], date: daysAgoIso(6) },
        { id: uid(), groupId: "grp-goa", title: "Seafood Dinner", amount: 3600, paidBy: "Kabir", participants: ["You", "Riya", "Kabir", "Dev"], date: daysAgoIso(5) },
        { id: uid(), groupId: "grp-flat", title: "JioFiber Wi-Fi", amount: 1179, paidBy: "You", participants: ["You", "Rohan"], date: daysAgoIso(4) },
        { id: uid(), groupId: "grp-flat", title: "Water Can & Cleaning", amount: 850, paidBy: "Rohan", participants: ["You", "Rohan"], date: daysAgoIso(2) },
      ],
      goals: [
        { id: uid(), name: "Emergency Fund", saved: 62000, target: 150000, deadline: "2027-06-30" },
        { id: uid(), name: "Japan Trip", saved: 28000, target: 120000, deadline: "2027-11-15" },
      ],
      recurring: [
        { id: uid(), name: "Laptop EMI", amount: 4850, day: 5, kind: "EMI", paidThisMonth: false },
        { id: uid(), name: "Netflix Standard", amount: 499, day: 18, kind: "Subscription", paidThisMonth: true },
        { id: uid(), name: "iCloud+ 200GB", amount: 219, day: 21, kind: "Subscription", paidThisMonth: false },
      ],
      lent: [
        { id: uid(), person: "Ananya", amount: 2500, direction: "lent", note: "Concert tickets", date: daysAgoIso(9), dueDate: addDaysIso(90), promiseLabel: "3 months", settled: false },
        { id: uid(), person: "Karan", amount: 800, direction: "borrowed", note: "Cab share", date: daysAgoIso(3), dueDate: addDaysIso(5), promiseLabel: "This week", settled: false },
      ],
    };
  }

  // State
  const now = new Date();
  let state = {
    tab: "home",
    viewYear: now.getFullYear(),
    viewMonth: now.getMonth(),
    tx: readStore(KEYS.tx, null),
    budget: Number(readStore(KEYS.budget, 45000)) || 45000,
    groups: readStore(KEYS.groups, null),
    splits: readStore(KEYS.splits, null),
    goals: readStore(KEYS.goals, null),
    recurring: readStore(KEYS.recurring, null),
    lent: readStore(KEYS.lent, null),
    impulses: readStore(KEYS.impulses, []),
    impulseSaved: Number(readStore(KEYS.impulseSaved, 0)) || 0,
    theme: readStore(KEYS.theme, "dark"),
    privacy: Boolean(readStore(KEYS.privacy, false)),
    user: readStore(KEYS.user, "Personal"),
    upi: readStore(KEYS.upi, "you@okaxis"),
    currency: readStore(KEYS.currency, "INR"),
    activeGroupId: null,
    historyFilterType: "all",
    historyFilterMethod: "all",
    historyQuery: "",
    askMessages: [
      { role: "bot", text: "Ask anything about your spending this month — e.g. food total, biggest expense, or how much went via GPay." },
    ],
    wrappedIndex: 0,
    pendingSmsTx: null,
  };

  if (!state.tx) {
    const demo = buildDemoData();
    state.tx = demo.tx;
    state.groups = demo.groups;
    state.splits = demo.splits;
    state.goals = demo.goals;
    state.recurring = demo.recurring;
    state.lent = demo.lent;
    persistAll();
  } else {
    state.groups = state.groups || [];
    state.splits = state.splits || [];
    state.goals = state.goals || [];
    state.recurring = state.recurring || [];
    state.lent = state.lent || [];
    state.impulses = Array.isArray(state.impulses) ? state.impulses : [];
    state.impulseSaved = Number(state.impulseSaved) || 0;
  }
  state.activeGroupId = state.groups[0]?.id || null;

  function persistAll() {
    writeStore(KEYS.tx, state.tx);
    writeStore(KEYS.budget, state.budget);
    writeStore(KEYS.groups, state.groups);
    writeStore(KEYS.splits, state.splits);
    writeStore(KEYS.goals, state.goals);
    writeStore(KEYS.recurring, state.recurring);
    writeStore(KEYS.lent, state.lent);
    writeStore(KEYS.impulses, state.impulses);
    writeStore(KEYS.impulseSaved, state.impulseSaved);
    writeStore(KEYS.theme, state.theme);
    writeStore(KEYS.privacy, state.privacy);
    writeStore(KEYS.user, state.user);
    writeStore(KEYS.upi, state.upi);
    writeStore(KEYS.currency, state.currency);
  }

  function fmtMoney(amount, decimals = 0) {
    const meta = CURRENCY_META[state.currency] || CURRENCY_META.INR;
    return new Intl.NumberFormat(meta.locale, {
      style: "currency",
      currency: state.currency,
      maximumFractionDigits: decimals,
      minimumFractionDigits: decimals,
    }).format(Math.abs(Number(amount) || 0));
  }

  function fmtSigned(amount, type) {
    return `${type === "income" ? "+" : "-"}${fmtMoney(amount)}`;
  }

  function monthTx() {
    return state.tx.filter((t) => {
      const [y, m] = t.date.split("-").map(Number);
      return y === state.viewYear && m - 1 === state.viewMonth;
    });
  }

  function fmtMonthLabel() {
    return new Date(state.viewYear, state.viewMonth, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" });
  }

  function computeStreak() {
    const days = new Set(state.tx.map((t) => t.date));
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      if (days.has(daysAgoIso(i))) streak++;
      else if (i > 0) break;
    }
    return streak;
  }

  function fmtDayHeading(dateStr) {
    if (dateStr === isoDay()) return "Today";
    if (dateStr === daysAgoIso(1)) return "Yesterday";
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" });
  }

  function toast(msg) {
    const host = document.getElementById("toast-host");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  let wavesCtrl = null;
  let txGooey = null;
  let wipeGooey = null;
  let calSelectedDate = isoDay();
  let pendingVoiceTx = null;
  const openGoalHistory = new Set();
  const openUdharHistory = new Set();

  function syncAndroidBridges() {
    if (!window.AndroidBridge) return;
    if (typeof window.AndroidBridge.syncEmisData === "function") {
      try { window.AndroidBridge.syncEmisData(JSON.stringify(state.recurring || [])); } catch { }
    }
    if (typeof window.AndroidBridge.syncPlanningData === "function") {
      try {
        const lentForNative = (state.lent || []).map((l) => ({
          ...l,
          amount: l.settled ? 0 : udharRemaining(l),
        }));
        window.AndroidBridge.syncPlanningData(JSON.stringify(state.goals || []), JSON.stringify(lentForNative));
      } catch { }
    }
    if (typeof window.AndroidBridge.syncCalendarWidget === "function") {
      try {
        const y = now.getFullYear();
        const m = now.getMonth();
        const days = {};
        const events = {};
        const addEv = (day, kind) => {
          const k = String(day);
          if (!events[k]) events[k] = [];
          if (!events[k].includes(kind)) events[k].push(kind);
        };
        let monthTotal = 0;
        state.tx.forEach((t) => {
          if (t.type !== "expense") return;
          const [ty, tm, td] = (t.date || "").split("-").map(Number);
          if (ty === y && tm - 1 === m && td) {
            days[String(td)] = (days[String(td)] || 0) + t.amount;
            monthTotal += t.amount;
          }
        });
        state.goals.forEach((g) => {
          if (!g.deadline) return;
          const [gy, gm, gd] = g.deadline.split("-").map(Number);
          if (gy === y && gm - 1 === m && gd) addEv(gd, "goal");
        });
        state.lent.forEach((l) => {
          if (l.settled || !l.dueDate) return;
          const [ly, lm, ld] = l.dueDate.split("-").map(Number);
          if (ly === y && lm - 1 === m && ld) addEv(ld, "udhar");
        });
        state.recurring.forEach((r) => {
          if (!r.paidThisMonth && r.day) addEv(r.day, "emi");
        });
        const label = new Date(y, m, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" });
        window.AndroidBridge.syncCalendarWidget(JSON.stringify({ year: y, month: m, monthLabel: label, monthTotal, days, events }));
      } catch { }
    }
  }

  // Theme & Privacy
  function applyThemeAndPrivacy() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", state.theme === "dark" ? "#09090B" : "#F4F4F5");
    if (wavesCtrl) wavesCtrl.setTheme(state.theme === "dark");
    if (window.AndroidBridge && typeof window.AndroidBridge.setTheme === "function") {
      try { window.AndroidBridge.setTheme(state.theme === "dark"); } catch { }
    }
    const themeIcon = state.theme === "dark" ? ICONS.sun : ICONS.moon;
    document.getElementById("theme-toggle-side").innerHTML = themeIcon;
    document.getElementById("theme-toggle-top").innerHTML = themeIcon;

    document.body.classList.toggle("privacy-on", state.privacy);
    const eyeIcon = state.privacy ? ICONS.eyeOff : ICONS.eye;
    document.getElementById("privacy-toggle-side").innerHTML = eyeIcon;
    document.getElementById("privacy-toggle-top").innerHTML = eyeIcon;
    document.getElementById("sidebar-user-label").textContent = state.user || "Personal";
  }

  // Render All
  function renderAll() {
    applyThemeAndPrivacy();
    document.getElementById("month-label").textContent = fmtMonthLabel();
    document.getElementById("page-title").textContent = TAB_TITLES[state.tab];
    document.getElementById("streak-count").textContent = `${computeStreak()}d`;

    renderHome();
    renderHistory();
    renderSplits();
    renderInsights();
    renderMoneyTools();
    syncAndroidBridges();
  }

  // Render Ledger helper
  function buildLedgerHtml(list, emptyTitle, emptySub) {
    if (!list.length) {
      return `<div class="empty-state"><strong>${escapeHtml(emptyTitle)}</strong>${escapeHtml(emptySub)}</div>`;
    }
    const sorted = [...list].sort((a, b) => (b.date + (b.time || "")).localeCompare(a.date + (a.time || "")));
    const grouped = new Map();
    sorted.forEach((t) => {
      if (!grouped.has(t.date)) grouped.set(t.date, []);
      grouped.get(t.date).push(t);
    });

    let html = "";
    grouped.forEach((items, date) => {
      const net = items.reduce((s, t) => s + (t.type === "income" ? t.amount : -t.amount), 0);
      const netText = `${net >= 0 ? "+" : "-"}${fmtMoney(net)}`;
      const rows = items
        .map((t) => {
          const cat = CATEGORIES[t.category] || CATEGORIES.Other;
          return `
            <button type="button" class="tx-row" data-edit-tx="${escapeHtml(t.id)}">
              <span class="tx-icon" style="color:${cat.color};background:${cat.bg}" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">${cat.icon}</svg>
              </span>
              <span class="tx-main">
                <div class="tx-title">${escapeHtml(t.title)}</div>
                <div class="tx-sub">
                  <span>${escapeHtml(t.category)}</span>
                  <span class="method-pill">${escapeHtml(t.method)}${t.bank ? ` · ${escapeHtml(t.bank)}` : ""}</span>
                  ${t.source && ["sms", "upi", "screenshot"].includes(t.source) ? `<span class="source-pill">${escapeHtml(t.source === "screenshot" ? "Scan" : t.source.toUpperCase())}</span>` : ""}
                </div>
              </span>
              <span class="tx-right">
                <div class="tx-amt ${t.type === "income" ? "is-income" : "is-expense"} sensitive">${fmtSigned(t.amount, t.type)}</div>
                <div class="tx-time">${escapeHtml(t.time || "")}</div>
              </span>
            </button>
          `;
        })
        .join("");

      html += `
        <div class="day-group">
          <div class="day-header">
            <span>${escapeHtml(fmtDayHeading(date))}</span>
            <span class="tabular sensitive ${net >= 0 ? "is-income" : ""}">${netText}</span>
          </div>
          ${rows}
        </div>
      `;
    });
    return html;
  }

  // HOME
  function renderHome() {
    const items = monthTx();
    const spent = items.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const income = items.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const budget = Math.max(0, state.budget);
    const left = budget - spent;
    const pct = budget > 0 ? Math.min(1, spent / budget) : 0;

    const circumference = 2 * Math.PI * 74;
    const arc = document.getElementById("budget-ring-arc");
    arc.style.strokeDasharray = `${circumference}`;
    arc.style.strokeDashoffset = `${circumference * (1 - pct)}`;
    arc.classList.toggle("is-warn", pct >= 0.78 && pct < 1);
    arc.classList.toggle("is-over", budget > 0 && spent > budget);

    document.getElementById("hero-spent").textContent = fmtMoney(spent);
    document.getElementById("hero-budget-caption").textContent = `spent of ${fmtMoney(budget)}`;
    document.getElementById("home-income").textContent = fmtMoney(income);

    const leftLabel = document.getElementById("home-left-label");
    const leftEl = document.getElementById("home-left");
    leftLabel.textContent = left >= 0 ? "Left to spend" : "Over budget";
    leftEl.textContent = fmtMoney(Math.abs(left));
    leftEl.className = `metric-val tabular sensitive ${left >= 0 ? "is-income" : "is-expense"}`;

    const daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();
    const isCurrentMonth = state.viewYear === now.getFullYear() && state.viewMonth === now.getMonth();
    const daysLeft = isCurrentMonth ? Math.max(1, daysInMonth - now.getDate() + 1) : 1;
    document.getElementById("home-safe-day").textContent = left > 0 ? fmtMoney(left / daysLeft) : fmtMoney(0);

    const statusLine = document.getElementById("hero-status-line");
    if (budget === 0) statusLine.textContent = "Set a monthly budget to track pace";
    else if (spent > budget) statusLine.textContent = `Over monthly budget by ${fmtMoney(spent - budget)}`;
    else if (pct >= 0.8) statusLine.textContent = `${Math.round(pct * 100)}% used — tighten daily spend`;
    else statusLine.textContent = `${Math.round((1 - pct) * 100)}% budget remaining this month`;

    // Last 7 days bar chart
    const weekData = [];
    for (let i = 6; i >= 0; i--) {
      const dateStr = daysAgoIso(i);
      const total = state.tx.filter((t) => t.date === dateStr && t.type === "expense").reduce((s, t) => s + t.amount, 0);
      const d = new Date();
      d.setDate(d.getDate() - i);
      weekData.push({
        label: d.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2),
        total,
        isToday: i === 0,
      });
    }
    const maxVal = Math.max(1, ...weekData.map((d) => d.total));
    document.getElementById("week-bars").innerHTML = weekData
      .map((d) => {
        const h = d.total > 0 ? Math.max(8, Math.round((d.total / maxVal) * 100)) : 4;
        const isPeak = d.total > 0 && d.total === maxVal && maxVal > 0 && !d.isToday;
        const compact = d.total >= 1000 ? `${(d.total / 1000).toFixed(1)}k` : d.total > 0 ? `${Math.round(d.total)}` : "";
        return `
          <div class="week-col ${d.isToday ? "is-today" : ""} ${isPeak ? "is-peak" : ""}">
            <span class="week-amount sensitive">${compact}</span>
            <div class="week-bar-track">
              <div class="week-bar-fill" style="height:${h}%"></div>
            </div>
            <span class="week-day">${d.label}</span>
          </div>
        `;
      })
      .join("");

    const recent = [...items].sort((a, b) => (b.date + (b.time || "")).localeCompare(a.date + (a.time || ""))).slice(0, 7);
    document.getElementById("home-ledger").innerHTML = buildLedgerHtml(
      recent,
      "No entries for this month",
      "Tap Add Entry, paste a bank SMS, or use Voice Add to log your first transaction."
    );
  }

  // HISTORY
  function renderHistory() {
    const methodRow = document.getElementById("history-method-chips");
    methodRow.innerHTML = ["all", ...METHODS]
      .map((m) => `<button class="chip ${state.historyFilterMethod === m ? "is-active" : ""}" data-filter-method="${escapeHtml(m)}" type="button">${m === "all" ? "All methods" : escapeHtml(m)}</button>`)
      .join("");

    const items = monthTx().filter((t) => {
      if (state.historyFilterType !== "all" && t.type !== state.historyFilterType) return false;
      if (state.historyFilterMethod !== "all" && t.method !== state.historyFilterMethod) return false;
      if (state.historyQuery) {
        const q = state.historyQuery.toLowerCase();
        const hay = `${t.title} ${t.category} ${t.method}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const totalExp = items.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const totalInc = items.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    document.getElementById("history-summary").innerHTML = `
      <div class="summary-cell"><span>Matching entries</span><strong>${items.length}</strong></div>
      <div class="summary-cell"><span>Total spent</span><strong class="is-expense sensitive">${fmtMoney(totalExp)}</strong></div>
      <div class="summary-cell"><span>Total income</span><strong class="is-income sensitive">${fmtMoney(totalInc)}</strong></div>
    `;

    const hasFilters = state.historyFilterType !== "all" || state.historyFilterMethod !== "all" || state.historyQuery !== "";
    document.getElementById("clear-filtered-info").hidden = !hasFilters;
    document.getElementById("history-heading").textContent = hasFilters ? "Filtered transactions" : `All ${fmtMonthLabel()} transactions`;
    document.getElementById("history-ledger").innerHTML = buildLedgerHtml(
      items,
      "No matching transactions",
      "Try clearing your search or switching the payment method filter."
    );
  }

  // SPLITS — exact paise math; settlements never inflate tripTotal, paid, or share
  function isSettlementEntry(entry) {
    return Boolean(entry && (entry.isSettlement || /^Settlement\s*\(/i.test(entry.title || "")));
  }

  function computeGroupBalances(group) {
    const netPaise = {};
    const paidPaise = {};
    const sharePaise = {};
    let tripTotalPaise = 0;

    const ensureMember = (m) => {
      if (netPaise[m] === undefined) {
        netPaise[m] = 0;
        paidPaise[m] = 0;
        sharePaise[m] = 0;
      }
    };
    group.members.forEach(ensureMember);

    const exps = state.splits.filter((s) => s.groupId === group.id);
    exps.forEach((e) => {
      const amountPaise = Math.max(0, Math.round((Number(e.amount) || 0) * 100));
      if (!amountPaise) return;
      const membersInBill = Array.isArray(e.participants) && e.participants.length
        ? e.participants
        : group.members;
      ensureMember(e.paidBy);
      membersInBill.forEach(ensureMember);

      if (isSettlementEntry(e)) {
        // Transfer between members: adjusts net only, never trip spend/paid/share
        const receiver = membersInBill[0];
        if (receiver && receiver !== e.paidBy) {
          netPaise[e.paidBy] += amountPaise;
          netPaise[receiver] -= amountPaise;
        }
        return;
      }

      tripTotalPaise += amountPaise;
      paidPaise[e.paidBy] += amountPaise;
      netPaise[e.paidBy] += amountPaise;

      const count = Math.max(1, membersInBill.length);
      const baseShare = Math.floor(amountPaise / count);
      let rem = amountPaise - baseShare * count;
      membersInBill.forEach((p) => {
        const extra = rem > 0 ? 1 : 0;
        if (rem > 0) rem--;
        const s = baseShare + extra;
        sharePaise[p] += s;
        netPaise[p] -= s;
      });
    });

    const net = {};
    const paid = {};
    const share = {};
    Object.keys(netPaise).forEach((m) => {
      net[m] = netPaise[m] / 100;
      paid[m] = paidPaise[m] / 100;
      share[m] = sharePaise[m] / 100;
    });

    // Greedy settlement pairs in integer paise (zero rounding drift)
    const debtors = [];
    const creditors = [];
    Object.entries(netPaise).forEach(([person, bal]) => {
      if (bal < -1) debtors.push({ person, amt: -bal });
      else if (bal > 1) creditors.push({ person, amt: bal });
    });
    debtors.sort((a, b) => b.amt - a.amt);
    creditors.sort((a, b) => b.amt - a.amt);
    const settlements = [];
    let i = 0;
    let j = 0;
    while (i < debtors.length && j < creditors.length) {
      const pay = Math.min(debtors[i].amt, creditors[j].amt);
      if (pay > 1) {
        settlements.push({ from: debtors[i].person, to: creditors[j].person, amount: round2(pay / 100) });
      }
      debtors[i].amt -= pay;
      creditors[j].amt -= pay;
      if (debtors[i].amt <= 1) i++;
      if (creditors[j].amt <= 1) j++;
    }
    return {
      net,
      paid,
      share,
      tripTotal: round2(tripTotalPaise / 100),
      settlements,
      exps,
      billCount: exps.filter((e) => !isSettlementEntry(e)).length,
    };
  }

  function fmtSplitMoney(amount) {
    const val = Math.abs(Number(amount) || 0);
    const hasPaise = Math.abs(val - Math.round(val)) >= 0.01;
    return fmtMoney(val, hasPaise ? 2 : 0);
  }

  function renderSplits() {
    let totalOwed = 0;
    let totalOwe = 0;
    const youLines = [];

    const listHtml = state.groups
      .map((g) => {
        const { net, tripTotal, settlements } = computeGroupBalances(g);
        const myBal = net["You"] || 0;
        if (myBal > 0.01) totalOwed += myBal;
        if (myBal < -0.01) totalOwe += -myBal;

        const mySettles = settlements.filter((s) => s.from === "You" || s.to === "You");
        mySettles.forEach((s) => {
          youLines.push({ groupId: g.id, groupName: g.name, ...s });
        });

        const active = g.id === state.activeGroupId;
        const caption = Math.abs(myBal) < 0.02 ? "Status" : myBal > 0 ? "You get" : "You owe";
        const valText = Math.abs(myBal) < 0.02 ? "Settled" : fmtSplitMoney(Math.abs(myBal));
        const cls = Math.abs(myBal) < 0.02 ? "" : myBal > 0 ? "is-income" : "is-expense";

        const subHint = mySettles.length
          ? mySettles.slice(0, 2).map((s) => s.from === "You" ? `Pay ${escapeHtml(s.to)} ${fmtSplitMoney(s.amount)}` : `${escapeHtml(s.from)} pays you ${fmtSplitMoney(s.amount)}`).join(" · ")
          : "All clear for you";

        return `
          <button type="button" class="group-item ${active ? "is-active" : ""}" data-select-group="${escapeHtml(g.id)}">
            <span style="min-width:0">
              <div class="group-name">${escapeHtml(g.name)}</div>
              <div class="group-members">${escapeHtml(g.members.join(", "))}</div>
              <div class="trip-total-pill sensitive">Trip total: ${fmtSplitMoney(tripTotal)}</div>
              <div class="group-sub-you ${cls}">${subHint}</div>
            </span>
            <span class="group-net-wrap">
              <span class="group-net-caption">${caption}</span>
              <span class="group-net sensitive ${cls}">${valText}</span>
            </span>
          </button>
        `;
      })
      .join("");

    document.getElementById("split-total-owed").textContent = fmtSplitMoney(totalOwed);
    document.getElementById("split-total-owe").textContent = fmtSplitMoney(totalOwe);
    const netAll = round2(totalOwed - totalOwe);
    const netEl = document.getElementById("split-total-net");
    netEl.textContent = `${netAll >= 0 ? "+" : "-"}${fmtSplitMoney(netAll)}`;
    netEl.className = `split-stat-value tabular sensitive ${netAll > 0.01 ? "is-income" : netAll < -0.01 ? "is-expense" : ""}`;

    // Cross-group personal summary: who YOU need to pay & who owes YOU
    const youCard = document.getElementById("split-you-summary");
    if (youCard) {
      if (youLines.length > 0) {
        const youPayFirst = [...youLines].sort((a, b) => (a.from === "You" ? -1 : 1) - (b.from === "You" ? -1 : 1));
        youCard.hidden = false;
        youCard.innerHTML = `
          <div class="split-you-head">Your pending splits (across all groups)</div>
          <div class="split-you-list">
            ${youPayFirst.map((s) => {
              const iOwe = s.from === "You";
              return `<div class="split-you-row ${iOwe ? "is-owe" : "is-get"}">
                <span>${iOwe ? `<strong>You pay ${escapeHtml(s.to)}</strong>` : `<strong>${escapeHtml(s.from)} owes you</strong>`} · <span class="muted-meta">${escapeHtml(s.groupName)}</span></span>
                <strong class="tabular sensitive ${iOwe ? "is-expense" : "is-income"}">${fmtSplitMoney(s.amount)}</strong>
              </div>`;
            }).join("")}
          </div>
        `;
      } else {
        youCard.hidden = true;
      }
    }

    document.getElementById("split-groups-list").innerHTML = listHtml || `<div class="empty-state"><strong>No groups yet</strong>Create a group to split trips, rent, or dinners.</div>`;

    const activeGroup = state.groups.find((g) => g.id === state.activeGroupId) || state.groups[0];
    const detail = document.getElementById("active-group-detail");
    if (!activeGroup) {
      document.getElementById("active-group-title").textContent = "Balances & expenses";
      detail.innerHTML = `<div class="empty-state"><strong>Select or create a group</strong>Your trip total, personal balance, who to pay, and bills appear here.</div>`;
      return;
    }

    state.activeGroupId = activeGroup.id;
    document.getElementById("active-group-title").textContent = activeGroup.name;
    const { net, paid, share, tripTotal, settlements, exps, billCount } = computeGroupBalances(activeGroup);

    const myPaid = paid["You"] || 0;
    const myShare = share["You"] || 0;
    const myNet = net["You"] || 0;
    const myNetLabel = Math.abs(myNet) < 0.02 ? "Settled" : myNet > 0 ? `+${fmtSplitMoney(myNet)}` : `-${fmtSplitMoney(-myNet)}`;
    const myNetCls = Math.abs(myNet) < 0.02 ? "" : myNet > 0 ? "is-income" : "is-expense";
    const myNetCap = Math.abs(myNet) < 0.02 ? "Your status" : myNet > 0 ? "You get back" : "You owe";

    const myStripHtml = `
      <div class="my-group-strip is-four">
        <div class="my-group-cell"><span>Trip total</span><strong class="sensitive">${fmtSplitMoney(tripTotal)}</strong></div>
        <div class="my-group-cell"><span>You paid</span><strong class="sensitive">${fmtSplitMoney(myPaid)}</strong></div>
        <div class="my-group-cell"><span>Your share</span><strong class="sensitive">${fmtSplitMoney(myShare)}</strong></div>
        <div class="my-group-cell"><span>${myNetCap}</span><strong class="sensitive ${myNetCls}">${myNetLabel}</strong></div>
      </div>
    `;

    // Split settlements into YOURS first vs other members
    const yourSettles = settlements.filter((s) => s.from === "You" || s.to === "You");
    const otherSettles = settlements.filter((s) => s.from !== "You" && s.to !== "You");

    const yourSettleHtml = yourSettles.length
      ? `<div class="split-section-label">Your payments</div><div class="settlement-list">${yourSettles.map((s) => {
          const iOwe = s.from === "You";
          return `<div class="settlement-row ${iOwe ? "is-you-owe" : "is-you-get"}">
            <span>${iOwe ? `<strong>You</strong> pay <strong>${escapeHtml(s.to)}</strong>` : `<strong>${escapeHtml(s.from)}</strong> pays <strong>You</strong>`}</span>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end">
              <strong class="tabular sensitive ${iOwe ? "is-expense" : "is-income"}">${fmtSplitMoney(s.amount)}</strong>
              ${iOwe ? "" : `<button class="pill-btn" data-remind-split="${escapeHtml(activeGroup.name)}|${escapeHtml(s.from)}|${s.amount}" type="button">Remind</button>`}
              <button class="pill-btn" data-partial-settle="${escapeHtml(activeGroup.id)}|${escapeHtml(s.from)}|${escapeHtml(s.to)}|${s.amount}" type="button">Settle</button>
            </div>
          </div>`;
        }).join("")}</div>`
      : `<div class="settlement-row" style="margin-bottom:12px"><span>You are all settled up in ${escapeHtml(activeGroup.name)}.</span></div>`;

    const otherSettleHtml = otherSettles.length
      ? `<div class="split-section-label">Between other members</div><div class="settlement-list">${otherSettles.map((s) => `
          <div class="settlement-row">
            <span><strong>${escapeHtml(s.from)}</strong> pays <strong>${escapeHtml(s.to)}</strong></span>
            <div style="display:flex;align-items:center;gap:8px">
              <strong class="tabular sensitive">${fmtSplitMoney(s.amount)}</strong>
              <button class="pill-btn" data-partial-settle="${escapeHtml(activeGroup.id)}|${escapeHtml(s.from)}|${escapeHtml(s.to)}|${s.amount}" type="button">Settle</button>
            </div>
          </div>
        `).join("")}</div>`
      : "";

    // Every member's Paid / Share / Net (with "You" pinned at top)
    const orderedMembers = ["You", ...Object.keys(net).filter((m) => m !== "You")];
    const memberBalHtml = `
      <div class="split-section-label">Member balances</div>
      <div class="member-bal-list">
        ${orderedMembers.map((m) => {
          const mb = net[m] || 0;
          const mp = paid[m] || 0;
          const ms = share[m] || 0;
          const mCls = Math.abs(mb) < 0.02 ? "" : mb > 0 ? "is-income" : "is-expense";
          const mLbl = Math.abs(mb) < 0.02 ? "Settled" : mb > 0 ? `Gets ${fmtSplitMoney(mb)}` : `Owes ${fmtSplitMoney(-mb)}`;
          return `<div class="member-bal-row ${m === "You" ? "is-me" : ""}">
            <div>
              <strong>${escapeHtml(m)}</strong>
              <div class="member-bal-sub sensitive">Paid ${fmtSplitMoney(mp)} · Share ${fmtSplitMoney(ms)}</div>
            </div>
            <strong class="tabular sensitive ${mCls}">${mLbl}</strong>
          </div>`;
        }).join("")}
      </div>
    `;

    const expHtml = exps.length
      ? `<div class="split-section-label">Bills (${billCount}) &amp; activity (${exps.length})</div>` + [...exps]
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((e) => {
            const parts = Array.isArray(e.participants) && e.participants.length ? e.participants : activeGroup.members;
            const settledRow = isSettlementEntry(e);
            const each = e.amount / Math.max(1, parts.length);
            const inBill = parts.includes("You");
            let youTag = "";
            if (settledRow) {
              youTag = `<div class="split-exp-tag sensitive">Settlement transfer · excluded from trip total</div>`;
            } else if (e.paidBy === "You") {
              const youGet = inBill ? e.amount - each : e.amount;
              youTag = `<div class="split-exp-tag is-income sensitive">You get ${fmtSplitMoney(youGet)} back</div>`;
            } else if (inBill) {
              youTag = `<div class="split-exp-tag is-expense sensitive">Your share: ${fmtSplitMoney(each)} (owe ${escapeHtml(e.paidBy)})</div>`;
            }
            return `
              <div class="split-exp-item">
                <div style="min-width:0">
                  <strong>${escapeHtml(e.title)}</strong>
                  <div class="split-exp-sub">${settledRow ? `From <strong>${escapeHtml(e.paidBy)}</strong> to <strong>${escapeHtml(parts[0] || "")}</strong>` : `Paid by <strong>${escapeHtml(e.paidBy)}</strong> · Split ${parts.length} way${parts.length === 1 ? "" : "s"}`} · ${escapeHtml(fmtDayHeading(e.date))}</div>
                  ${youTag}
                </div>
                <div style="display:flex;align-items:center;gap:10px;flex-shrink:0">
                  <strong class="tabular sensitive">${fmtSplitMoney(e.amount)}</strong>
                  <button class="text-action is-danger" data-del-split="${escapeHtml(e.id)}" type="button">Remove</button>
                </div>
              </div>
            `;
          })
          .join("")
      : `<div class="empty-state"><strong>No split expenses yet</strong>Tap Add Split Expense to divide a bill.</div>`;

    const delGroupBar = `<div class="group-del-bar"><button class="text-action is-danger" data-del-group="${escapeHtml(activeGroup.id)}" type="button">Delete group</button></div>`;

    detail.innerHTML = myStripHtml + yourSettleHtml + otherSettleHtml + memberBalHtml + expHtml + delGroupBar;
  }

  // INSIGHTS
  function renderInsights() {
    const expenses = monthTx().filter((t) => t.type === "expense");
    const total = expenses.reduce((s, t) => s + t.amount, 0);
    document.getElementById("waffle-total-label").textContent = fmtMoney(total);

    const catMap = {};
    const methodMap = {};
    expenses.forEach((t) => {
      catMap[t.category] = (catMap[t.category] || 0) + t.amount;
      methodMap[t.method] = (methodMap[t.method] || 0) + t.amount;
    });
    const catEntries = Object.entries(catMap).sort((a, b) => b[1] - a[1]);
    const methodEntries = Object.entries(methodMap).sort((a, b) => b[1] - a[1]);

    // 100-square Waffle Grid
    const cells = [];
    if (total > 0) {
      catEntries.forEach(([cat, val]) => {
        const count = Math.round((val / total) * 100);
        const color = (CATEGORIES[cat] || CATEGORIES.Other).color;
        for (let i = 0; i < count && cells.length < 100; i++) cells.push({ color, cat });
      });
    }
    while (cells.length < 100) cells.push({ color: null, cat: "" });
    document.getElementById("waffle-grid").innerHTML = cells
      .map((c) => `<div class="waffle-cell" ${c.color ? `style="background:${c.color}" title="${escapeHtml(c.cat)}"` : ""}></div>`)
      .join("");

    document.getElementById("waffle-legend").innerHTML = catEntries.length
      ? catEntries
        .slice(0, 6)
        .map(([cat, val]) => {
          const pct = Math.round((val / Math.max(1, total)) * 100);
          const color = (CATEGORIES[cat] || CATEGORIES.Other).color;
          return `<span class="legend-item"><span class="legend-swatch" style="background:${color}"></span>${escapeHtml(cat)} ${pct}%</span>`;
        })
        .join("")
      : `<span class="muted-meta">Add expenses to populate the grid.</span>`;

    // Category bars
    document.getElementById("category-bars").innerHTML = catEntries.length
      ? catEntries
        .map(([cat, val]) => {
          const pct = Math.round((val / Math.max(1, total)) * 100);
          const color = (CATEGORIES[cat] || CATEGORIES.Other).color;
          return `
              <div>
                <div class="bar-row-top">
                  <span class="bar-row-label"><span class="legend-swatch" style="background:${color}"></span>${escapeHtml(cat)}</span>
                  <span class="tabular sensitive">${fmtMoney(val)} · ${pct}%</span>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${color}"></div></div>
              </div>
            `;
        })
        .join("")
      : `<div class="empty-state"><strong>No spending data yet</strong>Add expenses to see your category breakdown.</div>`;

    // Method bars
    document.getElementById("method-bars").innerHTML = methodEntries.length
      ? methodEntries
        .map(([m, val]) => {
          const pct = Math.round((val / Math.max(1, total)) * 100);
          return `
              <div>
                <div class="bar-row-top">
                  <span>${escapeHtml(m)}</span>
                  <span class="tabular sensitive">${fmtMoney(val)} · ${pct}%</span>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:var(--accent)"></div></div>
              </div>
            `;
        })
        .join("")
      : `<div class="empty-state"><strong>No payment apps tracked</strong>Log entries with GPay, PhonePe, Paytm, or Cards.</div>`;

    renderAskThread();
  }

  function renderAskThread() {
    const thread = document.getElementById("ask-thread");
    thread.innerHTML = state.askMessages
      .map((m) => `<div class="ask-msg ${m.role === "user" ? "is-user" : "is-bot"}">${escapeHtml(m.text)}</div>`)
      .join("");
    thread.scrollTop = thread.scrollHeight;
  }

  function answerMoneyQuestion(raw) {
    // Normalize common typos & Hinglish terms
    const q = raw.toLowerCase()
      .replace(/phone\s*pay/g, "phonepe")
      .replace(/google\s*pay|g\s*pay/g, "gpay")
      .replace(/pay\s*tm/g, "paytm")
      .replace(/\b(khana|swiggy|zomato|chai|coffee|dinner|lunch|breakfast)\b/g, "food")
      .replace(/\b(petrol|diesel|cab|uber|ola|metro|auto|bus|train|flight)\b/g, "travel")
      .replace(/\b(kapde|amazon|flipkart|myntra)\b/g, "shopping");
    const items = monthTx();
    const expenses = items.filter((t) => t.type === "expense");
    const income = items.filter((t) => t.type === "income");
    const totalExp = expenses.reduce((s, t) => s + t.amount, 0);
    const totalInc = income.reduce((s, t) => s + t.amount, 0);

    // Udhar / Goal / EMI queries
    if (q.includes("udhar") || q.includes("lent") || q.includes("borrow") || q.includes("owe")) {
      const toRecv = state.lent.filter((l) => !l.settled && l.direction === "lent").reduce((s, l) => s + udharRemaining(l), 0);
      const toPay = state.lent.filter((l) => !l.settled && l.direction === "borrowed").reduce((s, l) => s + udharRemaining(l), 0);
      return `Pending udhar — To receive: ${fmtMoney(toRecv)}, To return: ${fmtMoney(toPay)}.`;
    }
    if (q.includes("goal") || q.includes("saving plan")) {
      if (!state.goals.length) return "No savings goals added yet. Open Money tab to create one.";
      return state.goals.map((g) => `${g.name}: ${fmtMoney(g.saved)} / ${fmtMoney(g.target)}`).join(" · ");
    }
    if (q.includes("emi") || q.includes("subscription") || q.includes("bill")) {
      const totalEmi = state.recurring.reduce((s, r) => s + r.amount, 0);
      const pending = state.recurring.filter((r) => !r.paidThisMonth).length;
      return `Monthly EMIs & subscriptions: ${fmtMoney(totalEmi)} (${pending} upcoming this month).`;
    }

    // Match payment method (also checks all-time if current month is empty!)
    const matchedMethod = METHODS.find((m) => q.includes(m.toLowerCase()));
    if (matchedMethod) {
      const sumMonth = expenses.filter((t) => t.method === matchedMethod).reduce((s, t) => s + t.amount, 0);
      const countMonth = expenses.filter((t) => t.method === matchedMethod).length;
      if (countMonth > 0) {
        return `You paid ${fmtMoney(sumMonth)} via ${matchedMethod} in ${fmtMonthLabel()} (${countMonth} transaction${countMonth === 1 ? "" : "s"}).`;
      }
      const allExps = state.tx.filter((t) => t.type === "expense" && t.method === matchedMethod);
      const sumAll = allExps.reduce((s, t) => s + t.amount, 0);
      return allExps.length
        ? `No ${matchedMethod} spend in ${fmtMonthLabel()}. All-time ${matchedMethod} total: ${fmtMoney(sumAll)} (${allExps.length} transactions).`
        : `No ${matchedMethod} transactions recorded yet.`;
    }
    // Match category
    const matchedCat = Object.keys(CATEGORIES).find((c) => q.includes(c.toLowerCase()));
    if (matchedCat) {
      const sum = items.filter((t) => t.category === matchedCat && t.type === "expense").reduce((s, t) => s + t.amount, 0);
      const count = items.filter((t) => t.category === matchedCat && t.type === "expense").length;
      return `In ${fmtMonthLabel()}, you spent ${fmtMoney(sum)} on ${matchedCat} across ${count} entr${count === 1 ? "y" : "ies"}.`;
    }
    if (q.includes("biggest") || q.includes("largest") || q.includes("top") || q.includes("highest")) {
      const top = [...expenses].sort((a, b) => b.amount - a.amount)[0];
      return top
        ? `Your biggest expense in ${fmtMonthLabel()} is ${top.title} for ${fmtMoney(top.amount)} (${top.category}, via ${top.method}).`
        : "No expenses recorded in this month yet.";
    }
    if (q.includes("average") || q.includes("daily")) {
      const uniqueDays = Math.max(1, new Set(expenses.map((t) => t.date)).size);
      return `Your average spending per active day in ${fmtMonthLabel()} is ${fmtMoney(totalExp / uniqueDays)}.`;
    }
    if (q.includes("income") || q.includes("earn") || q.includes("save") || q.includes("balance")) {
      return `Income: ${fmtMoney(totalInc)}. Spent: ${fmtMoney(totalExp)}. Net savings: ${fmtMoney(totalInc - totalExp)}.`;
    }
    return `In ${fmtMonthLabel()}, you spent ${fmtMoney(totalExp)} across ${expenses.length} expenses and earned ${fmtMoney(totalInc)}. Try asking about GPay, PhonePe, Food, Travel, Udhar, or EMIs.`;
  }

  // Smart Auto Saving Plan calculator for each goal
  function computeGoalPlan(goal) {
    const remaining = Math.max(0, (goal.target || 0) - (goal.saved || 0));
    if (remaining <= 0) {
      return { remaining: 0, badge: "Completed", badgeCls: "is-good", summary: "Goal reached! Great discipline.", depositChunk: 0 };
    }
    const items = monthTx();
    const monthInc = items.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const monthExp = items.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const fixedEmis = state.recurring.filter((r) => !r.paidThisMonth).reduce((s, r) => s + r.amount, 0);
    const estSurplus = Math.max(2000, monthInc > 0 ? Math.max(0, monthInc - Math.max(state.budget, monthExp) - fixedEmis) : state.budget * 0.2);

    let daysLeft;
    let predictedDate = false;
    if (goal.deadline) {
      const target = new Date(goal.deadline + "T00:00:00");
      daysLeft = Math.max(1, Math.ceil((target - new Date()) / 86400000));
    } else {
      const monthsNeeded = Math.max(1, Math.ceil(remaining / Math.max(1000, estSurplus)));
      daysLeft = monthsNeeded * 30;
      predictedDate = true;
    }

    const perDay = remaining / daysLeft;
    const perWeek = Math.min(remaining, perDay * 7);
    const perMonth = Math.min(remaining, perDay * 30);

    let badge = "On track";
    let badgeCls = "is-good";
    if (perMonth > estSurplus * 1.15) {
      badge = "Tight — extend date";
      badgeCls = "is-tight";
    } else if (perMonth > estSurplus * 0.7) {
      badge = "Focused pace";
      badgeCls = "is-warn";
    }

    const targetLabel = predictedDate
      ? `Est. ${Math.ceil(daysLeft / 30)} mo at your pace`
      : `${daysLeft} day${daysLeft === 1 ? "" : "s"} left`;

    return {
      remaining,
      perDay,
      perWeek,
      perMonth,
      targetLabel,
      badge,
      badgeCls,
      depositChunk: Math.max(100, Math.round(perWeek / 100) * 100),
    };
  }

  // UNIQUE FEATURE: Impulse Guard — 48h Cool-Off Purchase Reality Check
  function computeImpulseRealityCheck(price) {
    const p = Math.max(0, Number(price) || 0);
    const items = monthTx();
    const spent = items.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const income = items.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const leftBudget = Math.max(0, state.budget - spent);
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1);
    const safeDaily = leftBudget > 0 ? leftBudget / daysLeft : 0;
    const budgetPct = leftBudget > 0 ? Math.round((p / leftBudget) * 100) : 999;
    const safeDaysCost = safeDaily > 0 ? (p / safeDaily).toFixed(1) : "∞";

    // Work-hour cost based on monthly income (160 hrs/mo), fallback ₹250/hr
    const hourlyRate = income > 0 ? Math.max(50, income / 160) : 250;
    const workHours = p / hourlyRate;
    const workLabel = workHours >= 8 ? `${(workHours / 8).toFixed(1)} work days` : `${workHours.toFixed(1)} work hrs`;

    // Active goal impact
    const activeGoal = state.goals.find((g) => (g.saved || 0) < (g.target || 0));
    let goalImpact = "No active goal";
    if (activeGoal) {
      const plan = computeGoalPlan(activeGoal);
      if (plan.perDay > 0) {
        const delayDays = Math.max(1, Math.round(p / plan.perDay));
        goalImpact = `+${delayDays}d on ${activeGoal.name}`;
      }
    }

    const daily30 = Math.ceil(p / 30);
    let verdict = "Fits budget";
    let verdictCls = "is-good";
    let tip = `This takes ${budgetPct}% of your remaining budget. Still worth waiting 48h?`;
    if (budgetPct > 50 || leftBudget < p) {
      verdict = "Wait 48h";
      verdictCls = "is-tight";
      tip = leftBudget < p
        ? `Exceeds remaining budget by ${fmtMoney(p - leftBudget)}. Cool off before buying.`
        : `Uses ${budgetPct}% of your remaining month budget. Try saving ${fmtMoney(daily30)}/day for 30 days instead.`;
    } else if (budgetPct >= 20) {
      verdict = "Think twice";
      verdictCls = "is-warn";
      tip = `Eats ${safeDaysCost} days of your safe daily spend. A 48h pause filters out impulse buys.`;
    }

    return { verdict, verdictCls, tip, budgetPct, safeDaysCost, workLabel, goalImpact, daily30 };
  }

  function formatCoolOffLeft(unlockAt) {
    const ms = unlockAt - Date.now();
    if (ms <= 0) return { ready: true, label: "48h complete — still want it?" };
    const hrs = Math.floor(ms / 3600000);
    const mins = Math.max(1, Math.floor((ms % 3600000) / 60000));
    return { ready: false, label: `Cool-off: ${hrs}h ${mins}m left` };
  }

  function renderImpulseGuard() {
    const badge = document.getElementById("impulse-saved-badge");
    if (badge) badge.textContent = `Saved ${fmtMoney(state.impulseSaved || 0)}`;

    const nameEl = document.getElementById("imp-name");
    const priceEl = document.getElementById("imp-price");
    const analysisEl = document.getElementById("imp-analysis");
    const actionsEl = document.getElementById("imp-actions");
    const listEl = document.getElementById("impulse-list");
    if (!analysisEl || !actionsEl || !listEl) return;

    const price = Number(priceEl?.value) || 0;
    const itemName = (nameEl?.value || "").trim() || "This item";
    if (price > 0) {
      const r = computeImpulseRealityCheck(price);
      analysisEl.hidden = false;
      actionsEl.hidden = false;
      analysisEl.innerHTML = `
        <div class="impulse-verdict">
          <strong>${escapeHtml(itemName)} · ${fmtMoney(price)}</strong>
          <span class="plan-badge ${r.verdictCls}">${escapeHtml(r.verdict)}</span>
        </div>
        <div class="muted-meta">${escapeHtml(r.tip)}</div>
        <div class="impulse-grid">
          <div class="impulse-metric"><span>Work cost</span><strong class="sensitive">${escapeHtml(r.workLabel)}</strong></div>
          <div class="impulse-metric"><span>Daily spend eq.</span><strong class="sensitive">${escapeHtml(r.safeDaysCost)} days</strong></div>
          <div class="impulse-metric"><span>Goal delay</span><strong>${escapeHtml(r.goalImpact)}</strong></div>
          <div class="impulse-metric"><span>30-day save plan</span><strong class="sensitive">${fmtMoney(r.daily30)}/day</strong></div>
        </div>
      `;
    } else {
      analysisEl.hidden = true;
      actionsEl.hidden = true;
    }

    const items = state.impulses || [];
    listEl.innerHTML = items.length
      ? items
        .map((it) => {
          const cf = formatCoolOffLeft(it.unlockAt);
          return `
            <div class="impulse-item">
              <div class="item-top">
                <span>${escapeHtml(it.name)}</span>
                <span class="tabular sensitive">${fmtMoney(it.amount)}</span>
              </div>
              <div class="item-sub">
                <span class="plan-badge ${cf.ready ? "is-good" : "is-warn"}">${escapeHtml(cf.label)}</span>
              </div>
              <div class="item-actions">
                <button class="pill-btn" data-imp-skip="${escapeHtml(it.id)}" type="button">Skip &amp; Save</button>
                <button class="pill-btn" data-imp-buy="${escapeHtml(it.id)}" type="button">Buy &amp; log</button>
                <button class="text-action is-danger" data-imp-del="${escapeHtml(it.id)}" type="button">Remove</button>
              </div>
            </div>
          `;
        })
        .join("")
      : `<div class="empty-state"><strong>No paused purchases</strong>Type any tempted buy above to check its real cost or lock it in a 48h cool-off.</div>`;
  }

  // MONEY TOOLS
  function renderMoneyTools() {
    // Goals with Auto Saving Plans + Custom Deposit/Withdraw + History
    const goalsEl = document.getElementById("goals-list");
    goalsEl.innerHTML = state.goals.length
      ? state.goals
        .map((g) => {
          const pct = Math.min(100, Math.round((g.saved / Math.max(1, g.target)) * 100));
          const plan = computeGoalPlan(g);
          const hist = Array.isArray(g.history) ? g.history : [];
          const showHist = openGoalHistory.has(g.id);
          const histHtml = showHist && hist.length
            ? `<div class="mini-history">${[...hist].reverse().map((h) => `
                <div class="mini-history-row">
                  <span>${escapeHtml(h.date || "")}${h.note ? ` · ${escapeHtml(h.note)}` : ""}</span>
                  <strong class="tabular sensitive ${h.kind === "withdraw" ? "is-expense" : "is-income"}">${h.kind === "withdraw" ? "-" : "+"}${fmtMoney(h.amount)}</strong>
                </div>`).join("")}</div>`
            : "";
          return `
              <div class="goal-item">
                <div class="item-top">
                  <span>${escapeHtml(g.name)}</span>
                  <span class="tabular sensitive">${pct}%</span>
                </div>
                <div class="item-sub sensitive">${fmtMoney(g.saved)} saved of ${fmtMoney(g.target)}${g.deadline ? ` · Target ${escapeHtml(g.deadline)}` : ""}</div>
                <div class="goal-bar-wrap"><div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:var(--income)"></div></div></div>
                <div class="goal-plan-box">
                  <div class="goal-plan-row">
                    <strong>Auto Saving Plan</strong>
                    <span class="plan-badge ${plan.badgeCls}">${escapeHtml(plan.badge)}</span>
                  </div>
                  ${plan.remaining > 0 ? `
                    <div class="goal-plan-row muted-meta">
                      <span>Save <strong class="sensitive" style="color:var(--text)">${fmtMoney(plan.perDay)}/day</strong> · <strong class="sensitive" style="color:var(--text)">${fmtMoney(plan.perWeek)}/wk</strong></span>
                      <span>${escapeHtml(plan.targetLabel)}</span>
                    </div>
                    <div class="muted-meta">Monthly target: <strong class="sensitive" style="color:var(--text)">${fmtMoney(plan.perMonth)}/mo</strong></div>
                  ` : `<div class="muted-meta">${escapeHtml(plan.summary)}</div>`}
                </div>
                <div class="item-actions">
                  ${plan.remaining > 0 ? `<button class="pill-btn" data-goal-deposit="${escapeHtml(g.id)}|${plan.depositChunk}" type="button">+ ${fmtMoney(plan.depositChunk)}</button>` : ""}
                  <button class="pill-btn" data-goal-custom="${escapeHtml(g.id)}" type="button">+ Custom</button>
                  ${hist.length ? `<button class="pill-btn" data-goal-hist="${escapeHtml(g.id)}" type="button">History (${hist.length})</button>` : ""}
                  <button class="text-action is-danger" data-goal-del="${escapeHtml(g.id)}" type="button">Delete</button>
                </div>
                ${histHtml}
              </div>
            `;
        })
        .join("")
      : `<div class="empty-state"><strong>No savings goals yet</strong>Add a goal to get an automatic daily, weekly &amp; monthly saving plan.</div>`;

    // Recurring
    const fixedTotal = state.recurring.reduce((s, r) => s + r.amount, 0);
    document.getElementById("recurring-total").innerHTML = `Fixed monthly total: <strong class="tabular sensitive">${fmtMoney(fixedTotal)}</strong>`;
    document.getElementById("recurring-list").innerHTML = state.recurring.length
      ? state.recurring
        .map(
          (r) => `
          <div class="recurring-item">
            <div class="item-top">
              <span>${escapeHtml(r.name)}</span>
              <span class="tabular sensitive">${fmtMoney(r.amount)}</span>
            </div>
            <div class="item-sub">${escapeHtml(r.kind)} · Due day ${r.day} · ${r.paidThisMonth ? "Paid" : "Upcoming"}</div>
            <div class="item-actions">
              <button class="pill-btn" data-rec-toggle="${escapeHtml(r.id)}" type="button">${r.paidThisMonth ? "Mark unpaid" : "Mark paid & log"}</button>
              <button class="text-action is-danger" data-rec-del="${escapeHtml(r.id)}" type="button">Remove</button>
            </div>
          </div>
        `
        )
        .join("")
      : `<div class="empty-state"><strong>No EMIs or subscriptions</strong>Add recurring payments to monitor monthly obligations.</div>`;

    // Udhar (Lent & Borrowed) with partial payments, progress bar, history, and updated reminder copy
    const toReceive = state.lent.filter((l) => !l.settled && l.direction === "lent").reduce((s, l) => s + udharRemaining(l), 0);
    const toPay = state.lent.filter((l) => !l.settled && l.direction === "borrowed").reduce((s, l) => s + udharRemaining(l), 0);
    const uSum = document.getElementById("udhar-summary");
    if (uSum) {
      uSum.innerHTML = `
        <div class="udhar-stat"><span>To receive</span><strong class="is-income sensitive">${fmtMoney(toReceive)}</strong></div>
        <div class="udhar-stat"><span>To return</span><strong class="is-expense sensitive">${fmtMoney(toPay)}</strong></div>
      `;
    }

    const orderedLent = [...state.lent].sort((a, b) => Number(a.settled) - Number(b.settled) || (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));
    document.getElementById("lent-list").innerHTML = orderedLent.length
      ? orderedLent
        .map((l) => {
          const paidAmt = round2(Number(l.paidAmount) || 0);
          const remAmt = udharRemaining(l);
          const totalAmt = round2(Number(l.amount) || 0);
          const pctPaid = totalAmt > 0 ? Math.min(100, Math.round((paidAmt / totalAmt) * 100)) : 0;
          const isPartial = !l.settled && paidAmt > 0 && remAmt > 0;
          const cd = !l.settled ? dueCountdownInfo(l.dueDate) : null;
          const hist = Array.isArray(l.history) ? l.history : [];
          const showHist = openUdharHistory.has(l.id);
          const histHtml = showHist && hist.length
            ? `<div class="mini-history">${[...hist].reverse().map((h) => `
                <div class="mini-history-row">
                  <span>${escapeHtml(h.date || "")}${h.note ? ` · ${escapeHtml(h.note)}` : ""}</span>
                  <strong class="tabular sensitive is-income">${fmtMoney(h.amount)}</strong>
                </div>`).join("")}</div>`
            : "";
          const amtDisplay = l.settled ? fmtMoney(totalAmt) : fmtMoney(remAmt);
          return `
          <div class="lent-item">
            <div class="item-top">
              <span>${escapeHtml(l.person)}</span>
              <span class="tabular sensitive ${l.direction === "lent" ? "is-income" : "is-expense"}">${l.direction === "lent" ? "+" : "-"}${amtDisplay}</span>
            </div>
            <div class="item-sub">
              ${l.direction === "lent" ? "You lent" : "You borrowed"} ${fmtMoney(totalAmt)}${isPartial ? ` · ${l.direction === "lent" ? "Received" : "Paid"} ${fmtMoney(paidAmt)} (${pctPaid}%)` : ""} · ${escapeHtml(l.note || "No note")}${l.dueDate ? ` · Return ${escapeHtml(l.dueDate)}` : ""}${l.settled ? " · Settled" : ""}
              ${cd ? ` <span class="due-badge ${cd.cls}">${escapeHtml(cd.label)}</span>` : ""}
            </div>
            ${isPartial ? `<div class="goal-bar-wrap" style="margin-top:6px"><div class="bar-track"><div class="bar-fill" style="width:${pctPaid}%;background:var(--income)"></div></div></div>` : ""}
            <div class="item-actions">
              ${l.settled ? "" : `<button class="pill-btn" data-lent-partial="${escapeHtml(l.id)}" type="button">+ Partial</button>`}
              ${l.settled ? "" : `<button class="pill-btn" data-lent-settle="${escapeHtml(l.id)}" type="button">Mark settled</button>`}
              ${l.settled || l.direction !== "lent" ? "" : `<button class="pill-btn" data-lent-remind="${escapeHtml(l.id)}" type="button">Remind</button>`}
              ${hist.length ? `<button class="pill-btn" data-lent-hist="${escapeHtml(l.id)}" type="button">History (${hist.length})</button>` : ""}
              <button class="text-action is-danger" data-lent-del="${escapeHtml(l.id)}" type="button">Remove</button>
            </div>
            ${histHtml}
          </div>
        `;
        })
        .join("")
      : `<div class="empty-state"><strong>No udhar pending</strong>Record who you lent money to, partial repayments, and promised return dates.</div>`;

    renderImpulseGuard();
    updateFdCalc();
    updateTaxCalc();
  }

  function updateFdCalc() {
    const p = Math.max(0, Number(document.getElementById("fd-principal").value) || 0);
    const r = Math.max(0, Number(document.getElementById("fd-rate").value) || 0) / 100;
    const t = Math.max(0, Number(document.getElementById("fd-years").value) || 0);
    const maturity = p * Math.pow(1 + r / 4, 4 * t);
    const interest = maturity - p;
    document.getElementById("fd-result").innerHTML = `
      <div>Maturity value: <strong class="is-income sensitive">${fmtMoney(maturity)}</strong></div>
      <div>Estimated interest (quarterly compounded): <strong class="sensitive">${fmtMoney(interest)}</strong></div>
    `;
  }

  function slabTax(taxable, slabs) {
    let tax = 0;
    let prev = 0;
    for (const [limit, rate] of slabs) {
      if (taxable <= prev) break;
      const chunk = Math.min(taxable, limit) - prev;
      tax += chunk * rate;
      prev = limit;
    }
    return tax * 1.04; // 4% cess
  }

  function updateTaxCalc() {
    const income = Math.max(0, Number(document.getElementById("tax-income").value) || 0);
    const ded = Math.max(0, Number(document.getElementById("tax-deductions").value) || 0);
    // Simplified Indian FY 2025-26/26-27 estimator
    const newTaxable = Math.max(0, income - 75000);
    const newTax =
      newTaxable <= 1200000
        ? 0
        : slabTax(newTaxable, [
          [400000, 0],
          [800000, 0.05],
          [1200000, 0.1],
          [1600000, 0.15],
          [2000000, 0.2],
          [2400000, 0.25],
          [Infinity, 0.3],
        ]);
    const oldTaxable = Math.max(0, income - 50000 - ded);
    const oldTax =
      oldTaxable <= 500000
        ? 0
        : slabTax(oldTaxable, [
          [250000, 0],
          [500000, 0.05],
          [1000000, 0.2],
          [Infinity, 0.3],
        ]);
    const winner = newTax <= oldTax ? "New Regime saves" : "Old Regime saves";
    document.getElementById("tax-result").innerHTML = `
      <div>New regime est.: <strong class="sensitive">${fmtMoney(newTax)}</strong></div>
      <div>Old regime est.: <strong class="sensitive">${fmtMoney(oldTax)}</strong></div>
      <div class="is-income"><strong>${winner} ${fmtMoney(Math.abs(oldTax - newTax))}</strong></div>
    `;
  }

  // Sheets helper
  function openSheet(id) {
    const dlg = document.getElementById(id);
    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "");
  }
  function closeSheet(dlg) {
    if (!dlg) return;
    if (typeof dlg.close === "function" && dlg.open) dlg.close();
    else dlg.removeAttribute("open");
  }

  // Add / Edit Transaction Sheet
  let activeTxType = "expense";
  function populateTxSelects() {
    document.getElementById("tx-category").innerHTML = Object.keys(CATEGORIES)
      .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
      .join("");
    document.getElementById("tx-method").innerHTML = METHODS.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join("");
    document.getElementById("tx-currency-symbol").textContent = (CURRENCY_META[state.currency] || CURRENCY_META.INR).symbol;
  }

  function setTxType(type) {
    activeTxType = type;
    document.querySelectorAll("[data-tx-type]").forEach((b) => b.classList.toggle("is-active", b.dataset.txType === type));
  }

  function openTxSheet(existing = null, prefill = null) {
    populateTxSelects();
    const src = existing || prefill || {};
    document.getElementById("tx-id").value = existing ? existing.id : "";
    document.getElementById("tx-sheet-title").textContent = existing ? "Edit transaction" : "Add transaction";
    const gooeySlot = document.getElementById("tx-gooey-delete");
    gooeySlot.hidden = !existing;
    if (existing && txGooey) txGooey.reset();
    setTxType(src.type || "expense");
    document.getElementById("tx-amount").value = src.amount || "";
    document.getElementById("tx-title").value = src.title || "";
    document.getElementById("tx-category").value = src.category && CATEGORIES[src.category] ? src.category : src.type === "income" ? "Salary" : "Food";
    document.getElementById("tx-method").value = src.method && METHODS.includes(src.method) ? src.method : "GPay";
    document.getElementById("tx-date").value = src.date || isoDay();
    openSheet("tx-sheet");
    if (!existing) setTimeout(() => document.getElementById("tx-amount").focus(), 100);
  }

  // SMS / Natural Text Parser
  function inferCategory(text, type) {
    if (type === "income") return /refund|cashback/i.test(text) ? "Refund" : "Salary";
    if (/swiggy|zomato|blinkit|zepto|starbucks|cafe|coffee|dinner|lunch|food|dominos|kfc/i.test(text)) return "Food";
    if (/uber|ola|rapido|metro|irctc|flight|petrol|fuel|diesel|cab/i.test(text)) return "Travel";
    if (/amazon|flipkart|myntra|ajio|nykaa|shoe|mall|shop/i.test(text)) return "Shopping";
    if (/netflix|spotify|prime|youtube|hotstar|icloud|subscription/i.test(text)) return "Subscriptions";
    if (/pharmacy|apollo|doctor|clinic|hospital|medicine|gym/i.test(text)) return "Health";
    if (/rent|landlord|flat/i.test(text)) return "Rent";
    if (/emi|loan/i.test(text)) return "EMI";
    if (/sip|mutual|stock|zerodha|groww|invest/i.test(text)) return "Investments";
    if (/electric|jio|airtel|wifi|fiber|broadband|bill|recharge/i.test(text)) return "Home";
    return "Other";
  }

  function inferMethod(text) {
    if (/gpay|google\s*pay/i.test(text)) return "GPay";
    if (/phonepe/i.test(text)) return "PhonePe";
    if (/paytm/i.test(text)) return "Paytm";
    if (/credit\s*card|cc\b/i.test(text)) return "Credit Card";
    if (/debit\s*card/i.test(text)) return "Debit Card";
    if (/cash/i.test(text)) return "Cash";
    if (/upi|vpa|@/i.test(text)) return "UPI";
    return "Bank";
  }

  // Enhanced Hinglish + English Natural Language Payment Parser
  function normalizeHindiNumbers(str) {
    return str
      .replace(/\bdhai\s+sau\b/gi, "250")
      .replace(/\bdedh\s+sau\b/gi, "150")
      .replace(/\bpachas\b/gi, "50")
      .replace(/\b(\d+)\s+haza+r\b/gi, (_, n) => String(Number(n) * 1000))
      .replace(/\b(\d+)\s+sau\b/gi, (_, n) => String(Number(n) * 100))
      .replace(/\bhaza+r\b/gi, "1000")
      .replace(/\bsau\b/gi, "100");
  }

  function parsePaymentText(raw) {
    const text = normalizeHindiNumbers((raw || "").trim());
    if (!text) return null;
    const amtMatch = text.match(/(?:₹|INR|Rs\.?|rupaye?|rupees?|spent|paid|received|credited|debited|kharch|diye?|bheja|aaya)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i)
      || text.match(/\b([0-9][0-9,]*(?:\.[0-9]{1,2})?)\b/);
    if (!amtMatch) return null;
    const amount = Number(amtMatch[1].replace(/,/g, ""));
    if (!amount || amount <= 0) return null;

    const isIncome = /\b(credited|received|salary|refund|cashback|deposited|bheja|aaya|mila|mile|income)\b/i.test(text);
    const type = isIncome && !/\b(debited|paid|spent|kharch|diya|diye)\b/i.test(text) ? "income" : "expense";
    const date = /\b(kal|yesterday)\b/i.test(text) ? daysAgoIso(1) : isoDay();

    const merchantMatch = text.match(/(?:to|at|for|on|from|pe|par|ka|ki|ke)\s+([A-Za-z][A-Za-z0-9 &._'-]{1,26})/i);
    let title = merchantMatch
      ? merchantMatch[1].replace(/\s+(via|on|se|ko|ne|ref|using|mein|me|kharch|diya|diye|bhara|bheja|aaya).*$/i, "").trim()
      : text.replace(/[0-9,₹.]+/g, " ")
        .replace(/\b(maine|mai|kal|yesterday|rupaye?|rupees?|rs|inr|spent|paid|via|from|to|on|pe|par|se|ne|me|mein|kharch|kiye?|diya|diye|bhara|bheja|aaya|gpay|google\s*pay|phonepe|paytm|upi|bank|cash|credit|debit|card|for|a|the)\b/gi, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 28);
    if (!title || title.length < 2) title = type === "income" ? "Received payment" : "UPI payment";
    title = title.charAt(0).toUpperCase() + title.slice(1);

    const category = inferCategory(text + " " + title, type);
    const method = inferMethod(text);
    return { title, amount, category, method, type, date };
  }

  // Interactive Month Expense Calendar
  function renderCalendarSheet() {
    const y = state.viewYear;
    const m = state.viewMonth;
    const label = new Date(y, m, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
    const todayBtn = document.getElementById("cal-today-btn");
    if (todayBtn) todayBtn.hidden = (y === now.getFullYear() && m === now.getMonth());
    document.getElementById("calendar-sheet-title").textContent = label;

    const firstDow = new Date(y, m, 1).getDay();
    const totalDays = new Date(y, m + 1, 0).getDate();
    const totals = {};
    const eventsByDay = {};
    const markEvent = (day, kind) => {
      if (!eventsByDay[day]) eventsByDay[day] = new Set();
      eventsByDay[day].add(kind);
    };

    state.tx.forEach((t) => {
      if (t.type !== "expense") return;
      const [ty, tm, td] = t.date.split("-").map(Number);
      if (ty === y && tm - 1 === m) totals[td] = (totals[td] || 0) + t.amount;
    });
    state.goals.forEach((g) => {
      if (!g.deadline) return;
      const [gy, gm, gd] = g.deadline.split("-").map(Number);
      if (gy === y && gm - 1 === m) markEvent(gd, "goal");
    });
    state.lent.forEach((l) => {
      if (l.settled || !l.dueDate) return;
      const [ly, lm, ld] = l.dueDate.split("-").map(Number);
      if (ly === y && lm - 1 === m) markEvent(ld, "udhar");
    });
    state.recurring.forEach((r) => {
      if (!r.paidThisMonth && r.day && r.day <= totalDays) markEvent(r.day, "emi");
    });

    const todayStr = isoDay();
    if (!calSelectedDate || !calSelectedDate.startsWith(`${y}-${String(m + 1).padStart(2, "0")}`)) {
      calSelectedDate = todayStr.startsWith(`${y}-${String(m + 1).padStart(2, "0")}`) ? todayStr : `${y}-${String(m + 1).padStart(2, "0")}-01`;
    }

    let cells = "";
    for (let i = 0; i < firstDow; i++) cells += `<div class="cal-cell is-empty"></div>`;
    for (let d = 1; d <= totalDays; d++) {
      const ds = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const amt = totals[d] || 0;
      const lvl = amt >= 2000 ? "lvl-3" : amt >= 500 ? "lvl-2" : amt > 0 ? "lvl-1" : "";
      const sel = ds === calSelectedDate ? "is-selected" : "";
      const td = ds === todayStr ? "is-today" : "";
      const shortAmt = amt >= 1000 ? `${(amt / 1000).toFixed(1)}k` : amt > 0 ? `${Math.round(amt)}` : "";
      const dots = eventsByDay[d]
        ? `<span class="cal-dots">${[...eventsByDay[d]].map((k) => `<i class="cal-dot is-${k}"></i>`).join("")}</span>`
        : "";
      cells += `<button type="button" class="cal-cell ${lvl} ${sel} ${td}" data-cal-day="${ds}">
        <span class="cal-num">${d}</span>
        ${shortAmt ? `<span class="cal-amt sensitive">${shortAmt}</span>` : ""}
        ${dots}
      </button>`;
    }
    document.getElementById("cal-grid").innerHTML = cells;

    // Render milestones (Goals, Udhar return dates, EMIs) for the selected day
    const selDayNum = Number(calSelectedDate.split("-")[2]);
    const msHtml = [];
    state.goals.forEach((g) => {
      if (g.deadline === calSelectedDate) {
        const pct = Math.min(100, Math.round((g.saved / Math.max(1, g.target)) * 100));
        msHtml.push(`<div class="milestone-card"><div class="milestone-meta"><i class="cal-dot is-goal"></i><div><strong>Goal: ${escapeHtml(g.name)}</strong><span>${fmtMoney(g.saved)} / ${fmtMoney(g.target)} (${pct}%)</span></div></div><span class="plan-badge is-good">Target</span></div>`);
      }
    });
    state.lent.forEach((l) => {
      if (!l.settled && l.dueDate === calSelectedDate) {
        const rem = udharRemaining(l);
        const paid = round2(Number(l.paidAmount) || 0);
        const partialTxt = paid > 0 ? ` (${fmtMoney(paid)} paid)` : "";
        msHtml.push(`<div class="milestone-card"><div class="milestone-meta"><i class="cal-dot is-udhar"></i><div><strong>Udhar: ${escapeHtml(l.person)}</strong><span>${l.direction === "lent" ? "Will return" : "You return"} ${fmtMoney(rem)}${partialTxt}${l.note ? ` · ${escapeHtml(l.note)}` : ""}</span></div></div><span class="plan-badge is-warn">Due</span></div>`);
      }
    });
    state.recurring.forEach((r) => {
      if (!r.paidThisMonth && r.day === selDayNum) {
        msHtml.push(`<div class="milestone-card"><div class="milestone-meta"><i class="cal-dot is-emi"></i><div><strong>${escapeHtml(r.kind)}: ${escapeHtml(r.name)}</strong><span>Due every month on day ${r.day}</span></div></div><strong class="sensitive">${fmtMoney(r.amount)}</strong></div>`);
      }
    });
    document.getElementById("cal-milestones").innerHTML = msHtml.join("");

    const dayItems = state.tx.filter((t) => t.date === calSelectedDate);
    document.getElementById("cal-selected-label").textContent = fmtDayHeading(calSelectedDate);
    document.getElementById("cal-day-list").innerHTML = buildLedgerHtml(
      dayItems,
      "No entries on this day",
      "Tap + Add entry to log a payment on this date."
    );
  }

  function openCalendarSheet() {
    renderCalendarSheet();
    openSheet("calendar-sheet");
  }

  // Dynamic Mini Sheets
  function openDynamicSheet(title, html, onBind) {
    document.getElementById("dynamic-sheet-title").textContent = title;
    const body = document.getElementById("dynamic-sheet-body");
    body.innerHTML = html;
    openSheet("dynamic-sheet");
    onBind(body, () => closeSheet(document.getElementById("dynamic-sheet")));
  }

  // Weekly Wrapped Story
  function buildWrappedSlides() {
    const last7 = [];
    for (let i = 6; i >= 0; i--) last7.push(daysAgoIso(i));
    const weekExp = state.tx.filter((t) => t.type === "expense" && last7.includes(t.date));
    const total = weekExp.reduce((s, t) => s + t.amount, 0);
    const catTotals = {};
    const dayTotals = {};
    weekExp.forEach((t) => {
      catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
      dayTotals[t.date] = (dayTotals[t.date] || 0) + t.amount;
    });
    const topCat = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0];
    const bigDay = Object.entries(dayTotals).sort((a, b) => b[1] - a[1])[0];
    const streak = computeStreak();
    return [
      { stat: fmtMoney(total), heading: "Spent in the last 7 days", copy: `Across ${weekExp.length} logged expense${weekExp.length === 1 ? "" : "s"}. Staying aware beats guessing every single time.` },
      { stat: topCat ? topCat[0] : "—", heading: "Your top category", copy: topCat ? `${fmtMoney(topCat[1])} (${Math.round((topCat[1] / Math.max(1, total)) * 100)}% of weekly spending).` : "Log more entries to reveal your top category." },
      { stat: bigDay ? fmtMoney(bigDay[1]) : fmtMoney(0), heading: "Your biggest spend day", copy: bigDay ? `${fmtDayHeading(bigDay[0])} was the heaviest day this week.` : "Zero spending recorded this week." },
      { stat: `${streak} days`, heading: "Logging streak", copy: "Consistency makes monthly budgets effortless. Keep the chain going tomorrow." },
    ];
  }

  function renderWrappedSlide() {
    const slides = buildWrappedSlides();
    const idx = Math.max(0, Math.min(slides.length - 1, state.wrappedIndex));
    state.wrappedIndex = idx;
    const s = slides[idx];
    document.getElementById("wrapped-card").setAttribute("data-slide", String(idx));
    document.getElementById("wrapped-bars").innerHTML = slides
      .map((_, i) => `<div class="wrapped-bar ${i <= idx ? "is-done" : ""}"></div>`)
      .join("");
    document.getElementById("wrapped-slide").innerHTML = `
      <div class="wrapped-stat sensitive">${escapeHtml(s.stat)}</div>
      <div class="wrapped-heading">${escapeHtml(s.heading)}</div>
      <p class="wrapped-copy">${escapeHtml(s.copy)}</p>
    `;
    document.getElementById("wrapped-prev").disabled = idx === 0;
    document.getElementById("wrapped-next").textContent = idx === slides.length - 1 ? "Done" : "Next";
  }

  // Instagram-Style Horizontal Slide Tab Switcher
  function switchTab(tab, instant = false) {
    const idx = TAB_ORDER.indexOf(tab);
    if (idx === -1) return;
    state.tab = tab;

    document.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("is-active", b.dataset.tab === tab));
    const moreBtn = document.getElementById("mobile-more-btn");
    if (moreBtn) moreBtn.classList.toggle("is-active", tab === "insights" || tab === "money");

    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("is-active", p.dataset.panel === tab));
    document.getElementById("page-title").textContent = TAB_TITLES[tab];

    const track = document.getElementById("tabs-track");
    if (track) {
      if (instant) track.classList.add("is-dragging");
      track.style.transform = `translate3d(-${idx * 100}%, 0, 0)`;
      if (instant) requestAnimationFrame(() => track.classList.remove("is-dragging"));
    }
    window.scrollTo(0, 0);
    document.documentElement.scrollLeft = 0;
    document.body.scrollLeft = 0;
  }

  function bindSwipeTabs() {
    const viewport = document.getElementById("tabs-viewport");
    const track = document.getElementById("tabs-track");
    if (!viewport || !track) return;

    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let dx = 0;
    let tracking = false;
    let lockedHorizontal = false;
    let lockedVertical = false;

    const shouldIgnore = (target) => {
      if (document.querySelector("dialog[open]")) return true;
      return Boolean(target.closest("input, textarea, select, .chip-row, .waffle-grid, .ask-thread, .month-switcher"));
    };

    viewport.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1 || shouldIgnore(e.target)) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      startTime = performance.now();
      dx = 0;
      tracking = true;
      lockedHorizontal = false;
      lockedVertical = false;
    }, { passive: true });

    viewport.addEventListener("touchmove", (e) => {
      if (!tracking || e.touches.length !== 1) return;
      const curX = e.touches[0].clientX;
      const curY = e.touches[0].clientY;
      const diffX = curX - startX;
      const diffY = curY - startY;

      if (!lockedHorizontal && !lockedVertical) {
        if (Math.abs(diffX) > 10 && Math.abs(diffX) > Math.abs(diffY) * 1.25) {
          lockedHorizontal = true;
          track.classList.add("is-dragging");
        } else if (Math.abs(diffY) > 10) {
          lockedVertical = true;
          return;
        } else {
          return;
        }
      }
      if (!lockedHorizontal) return;

      const idx = TAB_ORDER.indexOf(state.tab);
      let adj = diffX;
      // Rubber-band resistance at first/last tab
      if ((idx === 0 && diffX > 0) || (idx === TAB_ORDER.length - 1 && diffX < 0)) {
        adj = diffX * 0.25;
      }
      dx = adj;
      const pct = -idx * 100 + (adj / Math.max(1, viewport.clientWidth)) * 100;
      track.style.transform = `translate3d(${pct}%, 0, 0)`;
    }, { passive: true });

    const finishSwipe = () => {
      if (!tracking) return;
      tracking = false;
      if (!lockedHorizontal) return;
      track.classList.remove("is-dragging");
      const elapsed = Math.max(1, performance.now() - startTime);
      const velocity = dx / elapsed; // px/ms
      const w = Math.max(1, viewport.clientWidth);
      const idx = TAB_ORDER.indexOf(state.tab);
      let nextIdx = idx;

      if (dx < -w * 0.22 || velocity < -0.38) nextIdx = Math.min(TAB_ORDER.length - 1, idx + 1);
      else if (dx > w * 0.22 || velocity > 0.38) nextIdx = Math.max(0, idx - 1);

      switchTab(TAB_ORDER[nextIdx]);
    };

    viewport.addEventListener("touchend", finishSwipe, { passive: true });
    viewport.addEventListener("touchcancel", finishSwipe, { passive: true });
  }

  // Open Settings
  function refreshNativeStatus() {
    const block = document.getElementById("auto-capture-block");
    if (!block) return;
    if (!window.AndroidBridge || typeof window.AndroidBridge.getCaptureStatus !== "function") {
      document.getElementById("ac-summary").textContent = "Install the Android APK to enable automatic SMS, UPI notification, and screenshot capture.";
      document.getElementById("ac-sms-state").textContent = "Android app only";
      document.getElementById("ac-upi-state").textContent = "Android app only";
      document.getElementById("ac-sms-perm-btn").disabled = true;
      document.getElementById("ac-upi-perm-btn").disabled = true;
      const np = document.getElementById("ac-notif-perm-btn");
      if (np) np.disabled = true;
      return;
    }
    try {
      const st = JSON.parse(window.AndroidBridge.getCaptureStatus() || "{}");
      const smsState = document.getElementById("ac-sms-state");
      smsState.textContent = st.smsGranted ? "Permission active" : "Permission required";
      smsState.classList.toggle("is-ok", Boolean(st.smsGranted));
      document.getElementById("ac-sms-perm-btn").hidden = Boolean(st.smsGranted);
      document.getElementById("ac-sms-toggle").checked = st.smsEnabled !== false;

      const upiState = document.getElementById("ac-upi-state");
      upiState.textContent = st.upiGranted ? "Listener active" : "Access required";
      upiState.classList.toggle("is-ok", Boolean(st.upiGranted));
      document.getElementById("ac-upi-perm-btn").hidden = Boolean(st.upiGranted);
      document.getElementById("ac-upi-toggle").checked = st.upiEnabled !== false;

      const notifState = document.getElementById("ac-notif-state");
      if (notifState) {
        notifState.textContent = st.notifGranted ? "4x/day + 3d before EMI" : "Permission required";
        notifState.classList.toggle("is-ok", Boolean(st.notifGranted));
        document.getElementById("ac-notif-perm-btn").hidden = Boolean(st.notifGranted);
        document.getElementById("ac-notif-toggle").checked = st.notifEnabled !== false;
      }

      const count = Number(st.totalCaptured) || 0;
      document.getElementById("ac-summary").textContent = count > 0
        ? `${count} payment${count === 1 ? "" : "s"} auto-captured on this phone.`
        : "Auto-add expenses from bank SMS, UPI notifications, or shared payment screenshots.";
    } catch { }
  }

  function openSettings() {
    document.getElementById("set-name").value = state.user;
    document.getElementById("set-upi").value = state.upi;
    document.getElementById("set-budget").value = state.budget;
    document.getElementById("set-currency").value = state.currency;
    document.getElementById("set-privacy").checked = state.privacy;
    document.querySelectorAll("[data-set-theme]").forEach((b) => b.classList.toggle("is-active", b.dataset.setTheme === state.theme));
    refreshNativeStatus();
    if (wipeGooey) wipeGooey.reset();
    openSheet("settings-sheet");
  }

  // Export helpers
  function downloadFile(name, content, mime) {
    if (window.AndroidBridge && typeof window.AndroidBridge.saveFile === "function") {
      try {
        window.AndroidBridge.saveFile(name, content, mime);
        return;
      } catch { }
    }
    const blob = new Blob([content], { type: mime });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  // Event Binding
  function bindEvents() {
    // Tabs + Calendar + More sheet
    document.querySelectorAll("[data-tab]").forEach((btn) => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
    document.getElementById("see-all-history").addEventListener("click", () => switchTab("history"));
    document.getElementById("open-calendar-btn").addEventListener("click", openCalendarSheet);
    document.getElementById("cal-prev").addEventListener("click", () => {
      state.viewMonth--;
      if (state.viewMonth < 0) { state.viewMonth = 11; state.viewYear--; }
      renderAll();
      renderCalendarSheet();
    });
    document.getElementById("cal-next").addEventListener("click", () => {
      state.viewMonth++;
      if (state.viewMonth > 11) { state.viewMonth = 0; state.viewYear++; }
      renderAll();
      renderCalendarSheet();
    });
    document.getElementById("cal-grid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cal-day]");
      if (!btn) return;
      calSelectedDate = btn.dataset.calDay;
      renderCalendarSheet();
    });
    document.getElementById("cal-add-btn").addEventListener("click", () => {
      closeSheet(document.getElementById("calendar-sheet"));
      openTxSheet(null, { date: calSelectedDate });
    });
    const calTodayBtn = document.getElementById("cal-today-btn");
    if (calTodayBtn) {
      calTodayBtn.addEventListener("click", () => {
        state.viewYear = now.getFullYear();
        state.viewMonth = now.getMonth();
        calSelectedDate = isoDay();
        renderAll();
        renderCalendarSheet();
      });
    }

    document.getElementById("mobile-more-btn").addEventListener("click", () => openSheet("more-sheet"));
    document.querySelectorAll("[data-more-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dest = btn.dataset.moreGo;
        closeSheet(document.getElementById("more-sheet"));
        if (dest === "insights" || dest === "money") switchTab(dest);
        else if (dest === "impulse") {
          switchTab("money");
          setTimeout(() => document.getElementById("impulse-section")?.scrollIntoView({ behavior: "smooth", block: "start" }), 180);
        }
        else if (dest === "calendar") openCalendarSheet();
        else if (dest === "wrapped") { state.wrappedIndex = 0; renderWrappedSlide(); openSheet("wrapped-dialog"); }
        else if (dest === "sms") openSheet("sms-sheet");
        else if (dest === "settings") openSettings();
      });
    });

    // Quick preset chips in Add Transaction sheet
    document.getElementById("quick-presets").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-preset]");
      if (!chip) return;
      const [amt, title, cat] = chip.dataset.preset.split("|");
      setTxType("expense");
      document.getElementById("tx-amount").value = amt;
      document.getElementById("tx-title").value = title;
      document.getElementById("tx-category").value = cat;
    });

    // Month switcher
    document.getElementById("month-prev").addEventListener("click", () => {
      state.viewMonth--;
      if (state.viewMonth < 0) {
        state.viewMonth = 11;
        state.viewYear--;
      }
      renderAll();
    });
    document.getElementById("month-next").addEventListener("click", () => {
      state.viewMonth++;
      if (state.viewMonth > 11) {
        state.viewMonth = 0;
        state.viewYear++;
      }
      renderAll();
    });

    // Global utility buttons
    ["theme-toggle-side", "theme-toggle-top"].forEach((id) =>
      document.getElementById(id).addEventListener("click", () => {
        state.theme = state.theme === "dark" ? "light" : "dark";
        writeStore(KEYS.theme, state.theme);
        applyThemeAndPrivacy();
      })
    );
    ["privacy-toggle-side", "privacy-toggle-top"].forEach((id) =>
      document.getElementById(id).addEventListener("click", () => {
        state.privacy = !state.privacy;
        writeStore(KEYS.privacy, state.privacy);
        applyThemeAndPrivacy();
      })
    );
    ["settings-open-side", "settings-open-top"].forEach((id) => document.getElementById(id).addEventListener("click", openSettings));
    ["sidebar-add-btn", "mobile-fab-btn"].forEach((id) => document.getElementById(id).addEventListener("click", () => openTxSheet()));

    // Quick capture
    document.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.dataset.action;
        if (act === "add-tx") openTxSheet();
        if (act === "sms-parse") {
          state.pendingSmsTx = null;
          document.getElementById("sms-input").value = "";
          document.getElementById("sms-preview").hidden = true;
          document.getElementById("sms-confirm-btn").disabled = true;
          openSheet("sms-sheet");
        }
        if (act === "voice-add") {
          pendingVoiceTx = null;
          document.getElementById("voice-transcript").value = "";
          document.getElementById("voice-preview").hidden = true;
          document.getElementById("voice-save-btn").disabled = true;
          document.getElementById("voice-edit-btn").disabled = true;
          document.getElementById("voice-status").textContent = "Tap mic and speak in English or Hinglish";
          openSheet("voice-sheet");
        }
        if (act === "goto-ask") {
          switchTab("insights");
          setTimeout(() => document.getElementById("ask-input").focus(), 120);
        }
      });
    });

    // Quick budget edit
    document.getElementById("edit-budget-quick").addEventListener("click", () => {
      openDynamicSheet(
        "Adjust monthly budget",
        `<form id="quick-budget-form" class="sheet-form">
          <label class="field"><span>Monthly budget (${escapeHtml(state.currency)})</span><input id="qb-val" type="number" min="0" step="500" value="${state.budget}" required /></label>
          <button class="btn-primary" type="submit">Update budget</button>
        </form>`,
        (body, close) => {
          body.querySelector("#quick-budget-form").addEventListener("submit", (e) => {
            e.preventDefault();
            state.budget = Math.max(0, Number(body.querySelector("#qb-val").value) || 0);
            writeStore(KEYS.budget, state.budget);
            close();
            renderAll();
            toast("Monthly budget updated");
          });
        }
      );
    });

    // Close sheets
    document.querySelectorAll("[data-close-sheet]").forEach((btn) => btn.addEventListener("click", () => closeSheet(btn.closest("dialog"))));
    document.querySelectorAll("dialog.sheet").forEach((dlg) => {
      dlg.addEventListener("click", (e) => {
        if (e.target === dlg) closeSheet(dlg);
      });
    });

    // Tx Form
    document.querySelectorAll("[data-tx-type]").forEach((btn) => btn.addEventListener("click", () => setTxType(btn.dataset.txType)));
    document.getElementById("tx-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const id = document.getElementById("tx-id").value;
      const amount = Number(document.getElementById("tx-amount").value);
      const title = document.getElementById("tx-title").value.trim();
      if (!amount || amount <= 0 || !title) return;
      const nowTime = `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`;
      const record = {
        id: id || uid(),
        title,
        amount,
        category: document.getElementById("tx-category").value,
        method: document.getElementById("tx-method").value,
        date: document.getElementById("tx-date").value,
        type: activeTxType,
        time: id ? state.tx.find((t) => t.id === id)?.time || nowTime : nowTime,
      };
      if (id) {
        state.tx = state.tx.map((t) => (t.id === id ? record : t));
        toast("Transaction updated");
      } else {
        state.tx.push(record);
        toast("Transaction saved");
      }
      writeStore(KEYS.tx, state.tx);
      closeSheet(document.getElementById("tx-sheet"));
      renderAll();
    });

    // Mount Gooey Delete Confirm button for editing transactions
    if (window.AboutMoneyFX) {
      txGooey = window.AboutMoneyFX.createGooeyDeleteButton(document.getElementById("tx-gooey-delete"), {
        accent: "#fa7319",
        confirmText: "Delete",
        cancelText: "Cancel",
        size: 46,
        onConfirm: () => {
          const id = document.getElementById("tx-id").value;
          if (!id) return;
          state.tx = state.tx.filter((t) => t.id !== id);
          writeStore(KEYS.tx, state.tx);
          closeSheet(document.getElementById("tx-sheet"));
          renderAll();
          toast("Transaction deleted");
        },
      });
      wipeGooey = window.AboutMoneyFX.createGooeyDeleteButton(document.getElementById("wipe-gooey-host"), {
        accent: "#fa7319",
        confirmText: "Clear",
        cancelText: "Cancel",
        size: 42,
        onConfirm: () => {
          state.tx = [];
          state.groups = [];
          state.splits = [];
          state.goals = [];
          state.recurring = [];
          state.lent = [];
          state.impulses = [];
          state.impulseSaved = 0;
          state.activeGroupId = null;
          persistAll();
          closeSheet(document.getElementById("settings-sheet"));
          renderAll();
          toast("All data cleared");
        },
      });
    }

    // Click transaction row to edit
    document.addEventListener("click", (e) => {
      const txBtn = e.target.closest("[data-edit-tx]");
      if (txBtn) {
        const found = state.tx.find((t) => t.id === txBtn.dataset.editTx);
        if (found) openTxSheet(found);
      }
    });

    // SMS Parser
    const updateSmsPreview = () => {
      const text = document.getElementById("sms-input").value;
      const preview = document.getElementById("sms-preview");
      const btn = document.getElementById("sms-confirm-btn");
      if (!text.trim()) {
        preview.hidden = true;
        btn.disabled = true;
        state.pendingSmsTx = null;
        return;
      }
      if (PROMO_BLOCK_RE.test(text)) {
        state.pendingSmsTx = null;
        preview.hidden = false;
        preview.textContent = "Skipped — looks like a promotional offer, loan ad, recharge plan, or reminder rather than a completed payment.";
        btn.disabled = true;
        return;
      }
      const looksPayment = SMS_PAY_RE.test(text);
      const parsed = parsePaymentText(text);
      if (parsed && looksPayment) {
        state.pendingSmsTx = parsed;
        preview.hidden = false;
        preview.innerHTML = `<strong>Detected ${parsed.type}</strong> · ${fmtMoney(parsed.amount)} · ${escapeHtml(parsed.title)}<br/>Category: ${escapeHtml(parsed.category)} · Method: ${escapeHtml(parsed.method)}`;
        btn.disabled = false;
      } else {
        state.pendingSmsTx = null;
        preview.hidden = false;
        preview.textContent = "No completed debit/credit payment detected. Paste a real bank or UPI confirmation message.";
        btn.disabled = true;
      }
    };
    document.getElementById("sms-input").addEventListener("input", updateSmsPreview);
    document.getElementById("sms-sample-1").addEventListener("click", () => {
      document.getElementById("sms-input").value = "Rs.649.00 debited from A/c XX4821 via UPI to Swiggy on GPay Ref 634120981234";
      updateSmsPreview();
    });
    document.getElementById("sms-sample-2").addEventListener("click", () => {
      document.getElementById("sms-input").value = "INR 15,000.00 credited to your A/c XX4821 - Freelance payout received via Bank";
      updateSmsPreview();
    });
    document.getElementById("sms-confirm-btn").addEventListener("click", () => {
      if (!state.pendingSmsTx) return;
      state.tx.push({ ...state.pendingSmsTx, id: uid(), time: `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}` });
      writeStore(KEYS.tx, state.tx);
      closeSheet(document.getElementById("sms-sheet"));
      renderAll();
      toast("Parsed transaction added");
    });

    // Voice Input (Uses Native Android RecognizerIntent when inside APK, Web Speech on desktop)
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    const micBtn = document.getElementById("voice-mic-btn");
    const voiceStatus = document.getElementById("voice-status");
    const voiceInput = document.getElementById("voice-transcript");
    const voicePreview = document.getElementById("voice-preview");
    const voiceSaveBtn = document.getElementById("voice-save-btn");
    const voiceEditBtn = document.getElementById("voice-edit-btn");

    const updateVoicePreview = () => {
      const parsed = parsePaymentText(voiceInput.value);
      pendingVoiceTx = parsed;
      if (parsed) {
        voicePreview.hidden = false;
        voicePreview.innerHTML = `<strong>${parsed.type === "income" ? "Income" : "Expense"} · ${fmtMoney(parsed.amount)}</strong> — ${escapeHtml(parsed.title)}<br/>${escapeHtml(parsed.category)} · ${escapeHtml(parsed.method)} · ${escapeHtml(fmtDayHeading(parsed.date))}`;
        voiceSaveBtn.disabled = false;
        voiceEditBtn.disabled = false;
      } else {
        voicePreview.hidden = true;
        voiceSaveBtn.disabled = true;
        voiceEditBtn.disabled = true;
      }
    };
    window.__onNativeVoiceResult = function (text) {
      voiceInput.value = text || "";
      voiceStatus.textContent = "Heard you! Review and tap Save entry.";
      updateVoicePreview();
    };
    voiceInput.addEventListener("input", updateVoicePreview);
    micBtn.addEventListener("click", () => {
      if (window.AndroidBridge && typeof window.AndroidBridge.startVoiceInput === "function") {
        window.AndroidBridge.startVoiceInput();
        return;
      }
      if (!SpeechRec) {
        voiceStatus.textContent = "Speech input isn't supported here — type or tap a sample phrase.";
        return;
      }
      if (recognition) {
        recognition.stop();
        return;
      }
      recognition = new SpeechRec();
      recognition.lang = "en-IN";
      recognition.interimResults = true;
      micBtn.classList.add("is-listening");
      voiceStatus.textContent = "Listening... say e.g. '250 Swiggy GPay'";
      recognition.onresult = (e) => {
        voiceInput.value = Array.from(e.results).map((r) => r[0].transcript).join(" ");
        updateVoicePreview();
      };
      recognition.onerror = () => {
        voiceStatus.textContent = "Could not capture audio. Try typing below.";
      };
      recognition.onend = () => {
        micBtn.classList.remove("is-listening");
        voiceStatus.textContent = pendingVoiceTx ? "Tap Save entry or Edit." : "Tap mic and try again.";
        recognition = null;
      };
      recognition.start();
    });
    document.querySelectorAll("[data-voice-sample]").forEach((b) =>
      b.addEventListener("click", () => {
        voiceInput.value = b.dataset.voiceSample;
        updateVoicePreview();
      })
    );
    voiceSaveBtn.addEventListener("click", () => {
      if (!pendingVoiceTx) return;
      const nowTime = `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`;
      state.tx.push({ ...pendingVoiceTx, id: uid(), time: nowTime });
      writeStore(KEYS.tx, state.tx);
      closeSheet(document.getElementById("voice-sheet"));
      renderAll();
      toast(`Added ${fmtMoney(pendingVoiceTx.amount)} (${pendingVoiceTx.title})`);
      pendingVoiceTx = null;
    });
    voiceEditBtn.addEventListener("click", () => {
      if (!pendingVoiceTx) return;
      closeSheet(document.getElementById("voice-sheet"));
      openTxSheet(null, pendingVoiceTx);
    });

    // History filters
    document.getElementById("history-search").addEventListener("input", (e) => {
      state.historyQuery = e.target.value.trim();
      renderHistory();
    });
    document.querySelectorAll("[data-filter-type]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.historyFilterType = btn.dataset.filterType;
        document.querySelectorAll("[data-filter-type]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderHistory();
      })
    );
    document.getElementById("history-method-chips").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter-method]");
      if (!btn) return;
      state.historyFilterMethod = btn.dataset.filterMethod;
      renderHistory();
    });
    document.getElementById("clear-filtered-info").addEventListener("click", () => {
      state.historyFilterType = "all";
      state.historyFilterMethod = "all";
      state.historyQuery = "";
      document.getElementById("history-search").value = "";
      document.querySelectorAll("[data-filter-type]").forEach((b) => b.classList.toggle("is-active", b.dataset.filterType === "all"));
      renderHistory();
    });
    document.getElementById("export-csv-btn").addEventListener("click", () => {
      const header = "Date,Time,Type,Title,Category,Method,Amount\n";
      const rows = monthTx()
        .map((t) => `${t.date},${t.time || ""},${t.type},"${t.title.replace(/"/g, '""')}",${t.category},${t.method},${t.amount}`)
        .join("\n");
      downloadFile(`hisaab-${state.viewYear}-${String(state.viewMonth + 1).padStart(2, "0")}.csv`, header + rows, "text/csv");
      toast("CSV exported");
    });

    // Splits events
    document.getElementById("split-groups-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-select-group]");
      if (!btn) return;
      state.activeGroupId = btn.dataset.selectGroup;
      renderSplits();
    });
    document.getElementById("active-group-detail").addEventListener("click", async (e) => {
      const delGrp = e.target.closest("[data-del-group]");
      if (delGrp) {
        if (!confirm("Delete this group and all its split expenses?")) return;
        const gid = delGrp.dataset.delGroup;
        state.groups = state.groups.filter((g) => g.id !== gid);
        state.splits = state.splits.filter((s) => s.groupId !== gid);
        state.activeGroupId = state.groups[0]?.id || null;
        writeStore(KEYS.groups, state.groups);
        writeStore(KEYS.splits, state.splits);
        renderSplits();
        toast("Group deleted");
        return;
      }
      const rem = e.target.closest("[data-remind-split]");
      if (rem) {
        const [gName, person, amt] = rem.dataset.remindSplit.split("|");
        const msg = `Hi ${person}, quick reminder from Hisaab: your share in ${gName} is ${fmtMoney(Number(amt))}. UPI: ${state.upi}`;
        if (window.AndroidBridge && window.AndroidBridge.copyText) {
          window.AndroidBridge.copyText(msg);
          toast("Reminder copied");
        } else {
          try { await navigator.clipboard.writeText(msg); toast("Reminder copied"); } catch { toast("Could not copy reminder"); }
        }
        return;
      }
      const del = e.target.closest("[data-del-split]");
      if (del) {
        state.splits = state.splits.filter((s) => s.id !== del.dataset.delSplit);
        writeStore(KEYS.splits, state.splits);
        renderSplits();
        toast("Split expense removed");
        return;
      }
      const settle = e.target.closest("[data-partial-settle]");
      if (settle) {
        const [groupId, from, to, amtStr] = settle.dataset.partialSettle.split("|");
        const maxAmt = round2(Number(amtStr) || 0);
        const halfAmt = round2(maxAmt / 2);
        openDynamicSheet(
          `Settle: ${from} → ${to}`,
          `<form id="partial-settle-form" class="sheet-form">
            <p class="sheet-desc">Pending amount: <strong class="sensitive">${fmtSplitMoney(maxAmt)}</strong>. Choose full settlement or a custom partial amount (excluded from trip total).</p>
            <div class="chip-row" id="ps-chips">
              <button type="button" class="chip" data-ps-amt="${halfAmt}">50% (${fmtSplitMoney(halfAmt)})</button>
              <button type="button" class="chip is-active" data-ps-amt="${maxAmt}">Full (${fmtSplitMoney(maxAmt)})</button>
            </div>
            <label class="field"><span>Amount paid</span><input id="ps-amt" type="number" min="0.01" max="${maxAmt}" step="0.01" value="${maxAmt}" required /></label>
            <button class="btn-primary" type="submit">Record settlement</button>
          </form>`,
          (body, close) => {
            body.querySelector("#ps-chips").addEventListener("click", (ev) => {
              const btn = ev.target.closest(".chip");
              if (!btn) return;
              body.querySelectorAll("#ps-chips .chip").forEach((c) => c.classList.toggle("is-active", c === btn));
              body.querySelector("#ps-amt").value = btn.dataset.psAmt;
            });
            body.querySelector("#partial-settle-form").addEventListener("submit", (ev) => {
              ev.preventDefault();
              const paidVal = round2(Math.min(maxAmt, Math.max(0, Number(body.querySelector("#ps-amt").value) || 0)));
              if (paidVal <= 0) return;
              state.splits.push({
                id: uid(),
                groupId,
                title: `Settlement (${from} → ${to})`,
                amount: paidVal,
                paidBy: from,
                participants: [to],
                isSettlement: true,
                date: isoDay(),
              });
              writeStore(KEYS.splits, state.splits);
              close();
              renderSplits();
              toast(paidVal >= maxAmt - 0.01 ? "Marked as settled" : `Recorded ${fmtSplitMoney(paidVal)} partial settlement`);
            });
          }
        );
      }
    });
    document.getElementById("add-group-btn").addEventListener("click", () => {
      openDynamicSheet(
        "New split group",
        `<form id="new-group-form" class="sheet-form">
          <label class="field"><span>Group name</span><input id="ng-name" type="text" placeholder="e.g. Manali Trip" required /></label>
          <label class="field"><span>Friends (comma separated)</span><input id="ng-members" type="text" placeholder="Riya, Kabir, Dev" required /></label>
          <p class="sheet-desc"><strong>You</strong> are automatically included in every group so your exact share &amp; net balance always stay tracked.</p>
          <button class="btn-primary" type="submit">Create group</button>
        </form>`,
        (body, close) => {
          body.querySelector("#new-group-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const name = body.querySelector("#ng-name").value.trim();
            const friends = body.querySelector("#ng-members").value.split(",").map((s) => s.trim()).filter(Boolean);
            const members = ["You", ...friends.filter((f) => f.toLowerCase() !== "you")];
            if (!name || members.length < 2) return;
            const grp = { id: uid(), name, members };
            state.groups.push(grp);
            state.activeGroupId = grp.id;
            writeStore(KEYS.groups, state.groups);
            close();
            renderSplits();
            toast("Group created");
          });
        }
      );
    });
    document.getElementById("add-split-expense-btn").addEventListener("click", () => {
      const grp = state.groups.find((g) => g.id === state.activeGroupId);
      if (!grp) {
        toast("Create a group first");
        return;
      }
      openDynamicSheet(
        `Add split to ${grp.name}`,
        `<form id="new-split-form" class="sheet-form">
          <label class="field"><span>Description</span><input id="ns-title" type="text" placeholder="e.g. Dinner bill" required /></label>
          <div class="form-two">
            <label class="field"><span>Total amount</span><input id="ns-amt" type="number" min="1" step="0.01" required /></label>
            <label class="field"><span>Paid by</span><select id="ns-payer">${grp.members.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join("")}</select></label>
          </div>
          <div class="field">
            <span>Split between (tap to toggle)</span>
            <div class="split-check-chips" id="ns-parts">
              ${grp.members.map((m) => `<label class="split-check-chip"><input type="checkbox" value="${escapeHtml(m)}" checked /><span>${escapeHtml(m)}</span></label>`).join("")}
            </div>
          </div>
          <div id="ns-preview" class="split-preview-line" hidden></div>
          <button class="btn-primary" type="submit">Add split expense</button>
        </form>`,
        (body, close) => {
          const updatePreview = () => {
            const amt = round2(Number(body.querySelector("#ns-amt").value) || 0);
            const parts = Array.from(body.querySelectorAll("#ns-parts input:checked")).map((cb) => cb.value);
            const pv = body.querySelector("#ns-preview");
            if (amt > 0 && parts.length > 0) {
              const paise = Math.round(amt * 100);
              const base = Math.floor(paise / parts.length);
              const rem = paise - base * parts.length;
              pv.hidden = false;
              pv.innerHTML = rem === 0
                ? `Each pays <strong class="sensitive">${fmtSplitMoney(base / 100)}</strong> (${parts.length} way${parts.length === 1 ? "" : "s"})`
                : `Split ${parts.length} ways: <strong>${rem}</strong> pay <strong class="sensitive">${fmtSplitMoney((base + 1) / 100)}</strong>, <strong>${parts.length - rem}</strong> pay <strong class="sensitive">${fmtSplitMoney(base / 100)}</strong>`;
            } else {
              pv.hidden = true;
            }
          };
          body.querySelector("#ns-amt").addEventListener("input", updatePreview);
          body.querySelector("#ns-parts").addEventListener("change", updatePreview);
          body.querySelector("#new-split-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const title = body.querySelector("#ns-title").value.trim();
            const amount = Number(body.querySelector("#ns-amt").value);
            const paidBy = body.querySelector("#ns-payer").value;
            const participants = Array.from(body.querySelectorAll("#ns-parts input:checked")).map((cb) => cb.value);
            if (!title || !amount || !participants.length) {
              toast("Pick at least 1 person to split with");
              return;
            }
            state.splits.push({ id: uid(), groupId: grp.id, title, amount, paidBy, participants, date: isoDay() });
            writeStore(KEYS.splits, state.splits);
            close();
            renderSplits();
            toast("Split added");
          });
        }
      );
    });
    document.getElementById("copy-settle-msg-btn").addEventListener("click", async () => {
      const grp = state.groups.find((g) => g.id === state.activeGroupId);
      if (!grp) return;
      const { settlements } = computeGroupBalances(grp);
      const lines = settlements.length
        ? settlements.map((s) => `• ${s.from} owes ${s.to} ${fmtMoney(s.amount)}`)
        : ["All settled up!"];
      const msg = `Hi! Settling up on Hisaab (${grp.name}):\n${lines.join("\n")}\nUPI: ${state.upi}`;
      if (window.AndroidBridge && typeof window.AndroidBridge.copyText === "function") {
        try {
          window.AndroidBridge.copyText(msg);
          toast("Settle message copied");
          return;
        } catch { }
      }
      try {
        await navigator.clipboard.writeText(msg);
        toast("Settle message copied");
      } catch {
        toast("Could not copy settle message");
      }
    });

    // Ask Money
    document.getElementById("ask-prompts").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ask]");
      if (!btn) return;
      const q = btn.dataset.ask;
      state.askMessages.push({ role: "user", text: q }, { role: "bot", text: answerMoneyQuestion(q) });
      renderAskThread();
    });
    document.getElementById("ask-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("ask-input");
      const q = input.value.trim();
      if (!q) return;
      input.value = "";
      state.askMessages.push({ role: "user", text: q }, { role: "bot", text: answerMoneyQuestion(q) });
      renderAskThread();
    });

    // Money Tools
    document.getElementById("add-goal-btn").addEventListener("click", () => {
      openDynamicSheet(
        "New savings goal",
        `<form id="goal-form" class="sheet-form">
          <label class="field"><span>Goal name</span><input id="gf-name" type="text" placeholder="e.g. New MacBook" required /></label>
          <div class="form-two">
            <label class="field"><span>Target amount</span><input id="gf-target" type="number" min="100" required /></label>
            <label class="field"><span>Saved so far</span><input id="gf-saved" type="number" min="0" value="0" /></label>
          </div>
          <label class="field"><span>Target date</span><input id="gf-date" type="date" /></label>
          <button class="btn-primary" type="submit">Save goal</button>
        </form>`,
        (body, close) => {
          body.querySelector("#goal-form").addEventListener("submit", (e) => {
            e.preventDefault();
            state.goals.push({
              id: uid(),
              name: body.querySelector("#gf-name").value.trim(),
              target: Number(body.querySelector("#gf-target").value) || 0,
              saved: Number(body.querySelector("#gf-saved").value) || 0,
              deadline: body.querySelector("#gf-date").value,
            });
            writeStore(KEYS.goals, state.goals);
            close();
            renderMoneyTools();
            toast("Goal added");
          });
        }
      );
    });
    document.getElementById("goals-list").addEventListener("click", (e) => {
      const dep = e.target.closest("[data-goal-deposit]");
      if (dep) {
        const [gid, chunk] = dep.dataset.goalDeposit.split("|");
        const amt = round2(Number(chunk) || 1000);
        const g = state.goals.find((x) => x.id === gid);
        if (g) {
          g.saved = round2((Number(g.saved) || 0) + amt);
          g.history = Array.isArray(g.history) ? g.history : [];
          g.history.push({ amount: amt, kind: "deposit", date: isoDay(), note: "Quick add" });
        }
        writeStore(KEYS.goals, state.goals);
        renderMoneyTools();
        toast(`Added ${fmtMoney(amt)} to goal`);
        return;
      }
      const custom = e.target.closest("[data-goal-custom]");
      if (custom) {
        const g = state.goals.find((x) => x.id === custom.dataset.goalCustom);
        if (!g) return;
        openDynamicSheet(
          `Update goal: ${g.name}`,
          `<form id="goal-custom-form" class="sheet-form">
            <div class="chip-row" id="gc-kind-chips">
              <button type="button" class="chip is-active" data-gc-kind="deposit">Add money (+)</button>
              <button type="button" class="chip" data-gc-kind="withdraw">Withdraw (−)</button>
            </div>
            <div class="chip-row" id="gc-amt-chips">
              <button type="button" class="chip" data-gc-amt="500">+${fmtMoney(500)}</button>
              <button type="button" class="chip" data-gc-amt="1000">+${fmtMoney(1000)}</button>
              <button type="button" class="chip" data-gc-amt="2000">+${fmtMoney(2000)}</button>
              <button type="button" class="chip" data-gc-amt="5000">+${fmtMoney(5000)}</button>
            </div>
            <label class="field"><span>Custom amount</span><input id="gc-amt" type="number" min="1" step="0.01" placeholder="Enter any amount" required /></label>
            <label class="field"><span>Note (optional)</span><input id="gc-note" type="text" placeholder="e.g. Salary bonus / Side gig" /></label>
            <button class="btn-primary" type="submit">Save update</button>
          </form>`,
          (body, close) => {
            let kind = "deposit";
            body.querySelector("#gc-kind-chips").addEventListener("click", (ev) => {
              const btn = ev.target.closest(".chip");
              if (!btn) return;
              kind = btn.dataset.gcKind;
              body.querySelectorAll("#gc-kind-chips .chip").forEach((c) => c.classList.toggle("is-active", c === btn));
            });
            body.querySelector("#gc-amt-chips").addEventListener("click", (ev) => {
              const btn = ev.target.closest(".chip");
              if (!btn) return;
              body.querySelector("#gc-amt").value = btn.dataset.gcAmt;
            });
            body.querySelector("#goal-custom-form").addEventListener("submit", (ev) => {
              ev.preventDefault();
              const amt = round2(Number(body.querySelector("#gc-amt").value) || 0);
              const note = body.querySelector("#gc-note").value.trim();
              if (amt <= 0) return;
              g.history = Array.isArray(g.history) ? g.history : [];
              if (kind === "withdraw") {
                const actual = Math.min(amt, Number(g.saved) || 0);
                g.saved = Math.max(0, round2((Number(g.saved) || 0) - actual));
                g.history.push({ amount: actual, kind: "withdraw", date: isoDay(), note: note || "Withdrawal" });
                toast(`Withdrew ${fmtMoney(actual)} from ${g.name}`);
              } else {
                g.saved = round2((Number(g.saved) || 0) + amt);
                g.history.push({ amount: amt, kind: "deposit", date: isoDay(), note: note || "Custom deposit" });
                toast(`Added ${fmtMoney(amt)} to ${g.name}`);
              }
              writeStore(KEYS.goals, state.goals);
              close();
              renderAll();
            });
          }
        );
        return;
      }
      const histBtn = e.target.closest("[data-goal-hist]");
      if (histBtn) {
        const gid = histBtn.dataset.goalHist;
        if (openGoalHistory.has(gid)) openGoalHistory.delete(gid);
        else openGoalHistory.add(gid);
        renderMoneyTools();
        return;
      }
      const del = e.target.closest("[data-goal-del]");
      if (del) {
        state.goals = state.goals.filter((x) => x.id !== del.dataset.goalDel);
        openGoalHistory.delete(del.dataset.goalDel);
        writeStore(KEYS.goals, state.goals);
        renderMoneyTools();
      }
    });

    document.getElementById("add-recurring-btn").addEventListener("click", () => {
      openDynamicSheet(
        "Add EMI or subscription",
        `<form id="rec-form" class="sheet-form">
          <label class="field"><span>Name</span><input id="rf-name" type="text" placeholder="e.g. Phone EMI" required /></label>
          <div class="form-two">
            <label class="field"><span>Amount</span><input id="rf-amt" type="number" min="1" required /></label>
            <label class="field"><span>Due day (1–31)</span><input id="rf-day" type="number" min="1" max="31" value="5" required /></label>
          </div>
          <label class="field"><span>Type</span><select id="rf-kind"><option value="EMI">EMI</option><option value="Subscription">Subscription</option></select></label>
          <button class="btn-primary" type="submit">Save recurring item</button>
        </form>`,
        (body, close) => {
          body.querySelector("#rec-form").addEventListener("submit", (e) => {
            e.preventDefault();
            state.recurring.push({
              id: uid(),
              name: body.querySelector("#rf-name").value.trim(),
              amount: Number(body.querySelector("#rf-amt").value) || 0,
              day: Number(body.querySelector("#rf-day").value) || 1,
              kind: body.querySelector("#rf-kind").value,
              paidThisMonth: false,
            });
            writeStore(KEYS.recurring, state.recurring);
            close();
            renderMoneyTools();
            toast("Recurring payment saved");
          });
        }
      );
    });
    document.getElementById("recurring-list").addEventListener("click", (e) => {
      const tog = e.target.closest("[data-rec-toggle]");
      if (tog) {
        const r = state.recurring.find((x) => x.id === tog.dataset.recToggle);
        if (r) {
          r.paidThisMonth = !r.paidThisMonth;
          if (r.paidThisMonth) {
            state.tx.push({ id: uid(), title: r.name, amount: r.amount, category: r.kind === "EMI" ? "EMI" : "Subscriptions", method: "Bank", date: isoDay(), type: "expense", time: "Auto" });
            writeStore(KEYS.tx, state.tx);
            toast("Marked paid & logged to expenses");
          }
          writeStore(KEYS.recurring, state.recurring);
          renderAll();
        }
      }
      const del = e.target.closest("[data-rec-del]");
      if (del) {
        state.recurring = state.recurring.filter((x) => x.id !== del.dataset.recDel);
        writeStore(KEYS.recurring, state.recurring);
        renderMoneyTools();
      }
    });

    document.getElementById("add-lent-btn").addEventListener("click", () => {
      openDynamicSheet(
        "Record udhar",
        `<form id="lent-form" class="sheet-form">
          <label class="field"><span>Person name</span><input id="lf-person" type="text" placeholder="e.g. Rohan" required /></label>
          <div class="form-two">
            <label class="field"><span>Amount</span><input id="lf-amt" type="number" min="1" required /></label>
            <label class="field"><span>Direction</span><select id="lf-dir"><option value="lent">You lent (Udhar diya)</option><option value="borrowed">You borrowed (Udhar liya)</option></select></label>
          </div>
          <div class="field">
            <span>Return timeline (quick pick)</span>
            <div class="chip-row" id="udhar-chips">
              <button type="button" class="chip" data-udhar-days="7">1 Week</button>
              <button type="button" class="chip" data-udhar-days="15">15 Days</button>
              <button type="button" class="chip" data-udhar-months="1">1 Month</button>
              <button type="button" class="chip" data-udhar-months="2">2 Months</button>
              <button type="button" class="chip is-active" data-udhar-months="3">3 Months</button>
              <button type="button" class="chip" data-udhar-months="6">6 Months</button>
            </div>
          </div>
          <label class="field"><span>Promised return date</span><input id="lf-due" type="date" value="${addMonthsIso(3)}" required /></label>
          <label class="field"><span>Note</span><input id="lf-note" type="text" placeholder="e.g. Bike repair / Trip" /></label>
          <button class="btn-primary" type="submit">Save udhar</button>
        </form>`,
        (body, close) => {
          body.querySelector("#udhar-chips").addEventListener("click", (e) => {
            const btn = e.target.closest(".chip");
            if (!btn) return;
            body.querySelectorAll("#udhar-chips .chip").forEach((c) => c.classList.toggle("is-active", c === btn));
            const dueInput = body.querySelector("#lf-due");
            if (btn.dataset.udharDays) dueInput.value = addDaysIso(Number(btn.dataset.udharDays));
            else if (btn.dataset.udharMonths) dueInput.value = addMonthsIso(Number(btn.dataset.udharMonths));
          });
          body.querySelector("#lent-form").addEventListener("submit", (e) => {
            e.preventDefault();
            state.lent.push({
              id: uid(),
              person: body.querySelector("#lf-person").value.trim(),
              amount: Number(body.querySelector("#lf-amt").value) || 0,
              direction: body.querySelector("#lf-dir").value,
              dueDate: body.querySelector("#lf-due").value,
              note: body.querySelector("#lf-note").value.trim(),
              date: isoDay(),
              settled: false,
            });
            writeStore(KEYS.lent, state.lent);
            close();
            renderAll();
            toast("Udhar saved & added to Calendar");
          });
        }
      );
    });
    document.getElementById("lent-list").addEventListener("click", async (e) => {
      const partial = e.target.closest("[data-lent-partial]");
      if (partial) {
        const l = state.lent.find((x) => x.id === partial.dataset.lentPartial);
        if (!l) return;
        const rem = udharRemaining(l);
        const q25 = round2(rem * 0.25);
        const q50 = round2(rem * 0.5);
        openDynamicSheet(
          `${l.direction === "lent" ? "Received from" : "Paid to"} ${l.person}`,
          `<form id="lent-partial-form" class="sheet-form">
            <p class="sheet-desc">Remaining balance: <strong class="sensitive">${fmtMoney(rem)}</strong>. Enter how much was settled now and update the return date for the rest.</p>
            <div class="chip-row" id="lp-chips">
              <button type="button" class="chip" data-lp-amt="${q25}">25% (${fmtMoney(q25)})</button>
              <button type="button" class="chip" data-lp-amt="${q50}">50% (${fmtMoney(q50)})</button>
              <button type="button" class="chip" data-lp-amt="${rem}">Full (${fmtMoney(rem)})</button>
            </div>
            <label class="field"><span>Custom amount</span><input id="lp-amt" type="number" min="0.01" max="${rem}" step="0.01" placeholder="Enter amount received/paid" required /></label>
            <label class="field"><span>New return date for remaining (optional)</span><input id="lp-due" type="date" value="${escapeHtml(l.dueDate || "")}" /></label>
            <label class="field"><span>Note (optional)</span><input id="lp-note" type="text" placeholder="e.g. Sent via GPay, rest next month" /></label>
            <button class="btn-primary" type="submit">Save payment</button>
          </form>`,
          (body, close) => {
            body.querySelector("#lp-chips").addEventListener("click", (ev) => {
              const btn = ev.target.closest(".chip");
              if (!btn) return;
              body.querySelectorAll("#lp-chips .chip").forEach((c) => c.classList.toggle("is-active", c === btn));
              body.querySelector("#lp-amt").value = btn.dataset.lpAmt;
            });
            body.querySelector("#lent-partial-form").addEventListener("submit", (ev) => {
              ev.preventDefault();
              const amt = round2(Math.min(rem, Math.max(0, Number(body.querySelector("#lp-amt").value) || 0)));
              if (amt <= 0) return;
              const newDue = body.querySelector("#lp-due").value;
              const note = body.querySelector("#lp-note").value.trim();
              l.paidAmount = round2((Number(l.paidAmount) || 0) + amt);
              l.history = Array.isArray(l.history) ? l.history : [];
              l.history.push({ amount: amt, date: isoDay(), note: note || "Partial payment" });
              if (newDue) l.dueDate = newDue;
              const newRem = udharRemaining(l);
              if (newRem <= 0.01) {
                l.paidAmount = round2(Number(l.amount) || 0);
                l.settled = true;
                toast(`${l.person} fully settled!`);
              } else {
                toast(`Logged ${fmtMoney(amt)} · ${fmtMoney(newRem)} remaining`);
              }
              writeStore(KEYS.lent, state.lent);
              close();
              renderAll();
            });
          }
        );
        return;
      }
      const histBtn = e.target.closest("[data-lent-hist]");
      if (histBtn) {
        const lid = histBtn.dataset.lentHist;
        if (openUdharHistory.has(lid)) openUdharHistory.delete(lid);
        else openUdharHistory.add(lid);
        renderMoneyTools();
        return;
      }
      const set = e.target.closest("[data-lent-settle]");
      if (set) {
        const l = state.lent.find((x) => x.id === set.dataset.lentSettle);
        if (l) {
          const rem = udharRemaining(l);
          if (rem > 0) {
            l.history = Array.isArray(l.history) ? l.history : [];
            l.history.push({ amount: rem, date: isoDay(), note: "Final settlement" });
          }
          l.paidAmount = round2(Number(l.amount) || 0);
          l.settled = true;
        }
        writeStore(KEYS.lent, state.lent);
        renderAll();
        toast("Udhar marked settled");
      }
      const rem = e.target.closest("[data-lent-remind]");
      if (rem) {
        const l = state.lent.find((x) => x.id === rem.dataset.lentRemind);
        if (l) {
          const left = udharRemaining(l);
          const paid = round2(Number(l.paidAmount) || 0);
          const paidNote = paid > 0 ? ` (${fmtMoney(paid)} already received)` : "";
          const msg = `Hi ${l.person}, gentle reminder from Hisaab: ${fmtMoney(left)} udhar remaining${paidNote}${l.note ? ` — ${l.note}` : ""}${l.dueDate ? `, promised by ${l.dueDate}` : ""}. UPI: ${state.upi}`;
          if (window.AndroidBridge && window.AndroidBridge.copyText) {
            window.AndroidBridge.copyText(msg);
            toast("Reminder message copied");
          } else {
            try { await navigator.clipboard.writeText(msg); toast("Reminder message copied"); } catch { toast("Could not copy message"); }
          }
        }
      }
      const del = e.target.closest("[data-lent-del]");
      if (del) {
        state.lent = state.lent.filter((x) => x.id !== del.dataset.lentDel);
        openUdharHistory.delete(del.dataset.lentDel);
        writeStore(KEYS.lent, state.lent);
        renderAll();
      }
    });

    // Impulse Guard (48h Cool-Off Purchase Advisor)
    const impName = document.getElementById("imp-name");
    const impPrice = document.getElementById("imp-price");
    if (impName && impPrice) {
      impName.addEventListener("input", renderImpulseGuard);
      impPrice.addEventListener("input", renderImpulseGuard);
    }
    document.getElementById("imp-cooloff-btn")?.addEventListener("click", () => {
      const name = (impName.value || "").trim() || "Impulse item";
      const amount = round2(Number(impPrice.value) || 0);
      if (amount <= 0) return;
      state.impulses = Array.isArray(state.impulses) ? state.impulses : [];
      state.impulses.unshift({ id: uid(), name, amount, createdAt: Date.now(), unlockAt: Date.now() + 48 * 3600000 });
      writeStore(KEYS.impulses, state.impulses);
      impName.value = "";
      impPrice.value = "";
      renderImpulseGuard();
      toast(`Paused ${name} for 48h cool-off`);
    });
    document.getElementById("imp-skip-btn")?.addEventListener("click", () => {
      const name = (impName.value || "").trim() || "Impulse item";
      const amount = round2(Number(impPrice.value) || 0);
      if (amount <= 0) return;
      state.impulseSaved = round2((Number(state.impulseSaved) || 0) + amount);
      writeStore(KEYS.impulseSaved, state.impulseSaved);
      impName.value = "";
      impPrice.value = "";
      renderImpulseGuard();
      toast(`Nice! Saved ${fmtMoney(amount)} by skipping ${name}`);
    });
    document.getElementById("imp-buy-btn")?.addEventListener("click", () => {
      const name = (impName.value || "").trim() || "Purchase";
      const amount = round2(Number(impPrice.value) || 0);
      if (amount <= 0) return;
      const nowTime = `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`;
      state.tx.push({ id: uid(), title: name, amount, category: inferCategory(name, "expense"), method: "UPI", date: isoDay(), type: "expense", time: nowTime });
      writeStore(KEYS.tx, state.tx);
      impName.value = "";
      impPrice.value = "";
      renderAll();
      toast(`Logged ${fmtMoney(amount)} (${name})`);
    });
    document.getElementById("impulse-list")?.addEventListener("click", (e) => {
      const skip = e.target.closest("[data-imp-skip]");
      if (skip) {
        const it = state.impulses.find((x) => x.id === skip.dataset.impSkip);
        if (it) {
          state.impulseSaved = round2((Number(state.impulseSaved) || 0) + (Number(it.amount) || 0));
          state.impulses = state.impulses.filter((x) => x.id !== it.id);
          writeStore(KEYS.impulseSaved, state.impulseSaved);
          writeStore(KEYS.impulses, state.impulses);
          renderImpulseGuard();
          toast(`Skipped ${it.name} — saved ${fmtMoney(it.amount)}!`);
        }
        return;
      }
      const buy = e.target.closest("[data-imp-buy]");
      if (buy) {
        const it = state.impulses.find((x) => x.id === buy.dataset.impBuy);
        if (it) {
          const nowTime = `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`;
          state.tx.push({ id: uid(), title: it.name, amount: it.amount, category: inferCategory(it.name, "expense"), method: "UPI", date: isoDay(), type: "expense", time: nowTime });
          state.impulses = state.impulses.filter((x) => x.id !== it.id);
          writeStore(KEYS.tx, state.tx);
          writeStore(KEYS.impulses, state.impulses);
          renderAll();
          toast(`Bought & logged ${it.name}`);
        }
        return;
      }
      const del = e.target.closest("[data-imp-del]");
      if (del) {
        state.impulses = state.impulses.filter((x) => x.id !== del.dataset.impDel);
        writeStore(KEYS.impulses, state.impulses);
        renderImpulseGuard();
      }
    });

    // Calculators
    document.querySelectorAll("[data-tool]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const tool = btn.dataset.tool;
        document.querySelectorAll("[data-tool]").forEach((b) => b.classList.toggle("is-active", b === btn));
        document.getElementById("tool-fd").hidden = tool !== "fd";
        document.getElementById("tool-tax").hidden = tool !== "tax";
      })
    );
    ["fd-principal", "fd-rate", "fd-years"].forEach((id) => document.getElementById(id).addEventListener("input", updateFdCalc));
    ["tax-income", "tax-deductions"].forEach((id) => document.getElementById(id).addEventListener("input", updateTaxCalc));

    // Weekly Wrapped
    document.getElementById("open-wrapped-btn").addEventListener("click", () => {
      state.wrappedIndex = 0;
      renderWrappedSlide();
      openSheet("wrapped-dialog");
    });
    document.getElementById("wrapped-close-btn").addEventListener("click", () => closeSheet(document.getElementById("wrapped-dialog")));
    document.getElementById("wrapped-prev").addEventListener("click", () => {
      state.wrappedIndex--;
      renderWrappedSlide();
    });
    document.getElementById("wrapped-next").addEventListener("click", () => {
      if (state.wrappedIndex >= 3) closeSheet(document.getElementById("wrapped-dialog"));
      else {
        state.wrappedIndex++;
        renderWrappedSlide();
      }
    });

    // Settings
    document.getElementById("ac-sms-perm-btn").addEventListener("click", () => {
      if (window.AndroidBridge && window.AndroidBridge.requestSmsPermission) window.AndroidBridge.requestSmsPermission();
    });
    document.getElementById("ac-upi-perm-btn").addEventListener("click", () => {
      if (window.AndroidBridge && window.AndroidBridge.openNotificationAccessSettings) window.AndroidBridge.openNotificationAccessSettings();
    });
    document.getElementById("ac-sms-toggle").addEventListener("change", (e) => {
      if (window.AndroidBridge && window.AndroidBridge.setSmsEnabled) window.AndroidBridge.setSmsEnabled(e.target.checked);
      toast(e.target.checked ? "SMS auto-capture on" : "SMS auto-capture paused");
    });
    document.getElementById("ac-upi-toggle").addEventListener("change", (e) => {
      if (window.AndroidBridge && window.AndroidBridge.setUpiEnabled) window.AndroidBridge.setUpiEnabled(e.target.checked);
      toast(e.target.checked ? "UPI notification capture on" : "UPI notification capture paused");
    });
    document.getElementById("ac-notif-perm-btn").addEventListener("click", () => {
      if (window.AndroidBridge && window.AndroidBridge.requestNotifPermission) window.AndroidBridge.requestNotifPermission();
    });
    document.getElementById("ac-notif-toggle").addEventListener("change", (e) => {
      if (window.AndroidBridge && window.AndroidBridge.setNotifEnabled) window.AndroidBridge.setNotifEnabled(e.target.checked);
      toast(e.target.checked ? "4x daily & EMI alerts on" : "Daily alerts paused");
    });
    document.getElementById("ac-notif-test-btn").addEventListener("click", () => {
      if (window.AndroidBridge && window.AndroidBridge.sendTestNotification) {
        window.AndroidBridge.sendTestNotification();
        toast("Test notification sent");
      } else {
        toast("Notifications work in the Android APK");
      }
    });
    document.querySelectorAll("[data-set-theme]").forEach((btn) =>
      btn.addEventListener("click", () => {
        state.theme = btn.dataset.setTheme;
        document.querySelectorAll("[data-set-theme]").forEach((b) => b.classList.toggle("is-active", b === btn));
        applyThemeAndPrivacy();
      })
    );
    document.getElementById("save-settings-btn").addEventListener("click", () => {
      state.user = document.getElementById("set-name").value.trim() || "Personal";
      state.upi = document.getElementById("set-upi").value.trim() || "you@okaxis";
      state.budget = Math.max(0, Number(document.getElementById("set-budget").value) || 0);
      state.currency = document.getElementById("set-currency").value;
      state.privacy = document.getElementById("set-privacy").checked;
      persistAll();
      closeSheet(document.getElementById("settings-sheet"));
      renderAll();
      toast("Settings saved");
    });
    document.getElementById("export-json-btn").addEventListener("click", () => {
      const payload = { version: 1, exportedAt: new Date().toISOString(), ...state, askMessages: undefined };
      downloadFile(`hisaab-backup-${isoDay()}.json`, JSON.stringify(payload, null, 2), "application/json");
      toast("JSON backup downloaded");
    });
    document.getElementById("import-json-input").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (Array.isArray(parsed.tx)) state.tx = parsed.tx;
          if (Array.isArray(parsed.groups)) state.groups = parsed.groups;
          if (Array.isArray(parsed.splits)) state.splits = parsed.splits;
          if (Array.isArray(parsed.goals)) state.goals = parsed.goals;
          if (Array.isArray(parsed.recurring)) state.recurring = parsed.recurring;
          if (Array.isArray(parsed.lent)) state.lent = parsed.lent;
          if (Array.isArray(parsed.impulses)) state.impulses = parsed.impulses;
          if (typeof parsed.impulseSaved === "number") state.impulseSaved = parsed.impulseSaved;
          if (typeof parsed.budget === "number") state.budget = parsed.budget;
          persistAll();
          renderAll();
          toast("Backup restored");
        } catch {
          toast("Invalid backup file");
        }
      };
      reader.readAsText(file);
    });
    document.getElementById("load-demo-btn").addEventListener("click", () => {
      const demo = buildDemoData();
      state.tx = demo.tx;
      state.groups = demo.groups;
      state.splits = demo.splits;
      state.goals = demo.goals;
      state.recurring = demo.recurring;
      state.lent = demo.lent;
      state.activeGroupId = demo.groups[0].id;
      persistAll();
      closeSheet(document.getElementById("settings-sheet"));
      renderAll();
      toast("Sample data loaded");
    });
  }

  // Smart Cross-Source Native Auto-Capture (Kotak SMS + GPay Notification merge!)
  const METHOD_RANK = { GPay: 4, PhonePe: 4, Paytm: 4, "Amazon Pay": 4, "Credit Card": 3, "Debit Card": 3, UPI: 2, Bank: 1, Cash: 1 };
  const isGenericTitle = (t) => !t || /^(upi payment|received payment|payment|bank)$/i.test(t.trim());

  function ingestCapturedItems(rawJson) {
    try {
      const items = JSON.parse(rawJson || "[]");
      if (!Array.isArray(items) || !items.length) return;
      let added = 0;
      let merged = 0;
      const nowMs = Date.now();
      items.forEach((item) => {
        if (!item || !item.amount || item.amount <= 0) return;
        const id = item.id || uid();
        if (state.tx.some((t) => t.id === id)) return;

        const incomingMethod = METHODS.includes(item.method) ? item.method : "UPI";
        const incomingTitle = String(item.title || "UPI payment").trim();
        const incomingBank = String(item.bank || "").trim();
        const incomingRef = String(item.ref || "").trim();
        const incomingTs = Number(item.timestamp) || nowMs;

        // Try matching a recent transaction from a different source (e.g. Kotak SMS arrived before GPay notification!)
        const match = item.source !== "screenshot"
          ? state.tx.find((t) => {
            if (!["sms", "upi"].includes(t.source || "")) return false;
            if (incomingRef && t.ref && t.ref.toLowerCase() === incomingRef.toLowerCase()) return true;
            const sameAmt = Math.abs(t.amount - Number(item.amount)) < 0.01 && t.type === (item.type === "income" ? "income" : "expense");
            const closeTime = t.capturedAt ? Math.abs(incomingTs - t.capturedAt) < 240_000 : t.date === (item.date || isoDay());
            return sameAmt && closeTime;
          })
          : null;

        if (match) {
          if ((METHOD_RANK[incomingMethod] || 0) > (METHOD_RANK[match.method] || 0)) match.method = incomingMethod;
          if (isGenericTitle(match.title) && !isGenericTitle(incomingTitle)) match.title = incomingTitle;
          if (!match.bank && incomingBank) match.bank = incomingBank;
          if (!match.ref && incomingRef) match.ref = incomingRef;
          if (item.source === "upi") match.source = "upi";
          merged++;
          return;
        }

        state.tx.push({
          id,
          title: incomingTitle,
          amount: Number(item.amount),
          category: CATEGORIES[item.category] ? item.category : "Other",
          method: incomingMethod,
          bank: incomingBank,
          ref: incomingRef,
          capturedAt: incomingTs,
          date: item.date || isoDay(),
          type: item.type === "income" ? "income" : "expense",
          time: item.time || "",
          source: item.source || "upi",
        });
        added++;
      });
      if (added > 0 || merged > 0) {
        writeStore(KEYS.tx, state.tx);
        renderAll();
        refreshNativeStatus();
        if (added > 0) {
          const latest = items[items.length - 1];
          toast(added === 1 ? `Auto-added ${fmtMoney(latest.amount)} (${latest.method})` : `Auto-added ${added} payments`);
        } else {
          toast("Updated payment app details");
        }
      }
    } catch (err) {
      console.error("Failed to ingest captured items:", err);
    }
  }

  window.__onNativeCaptured = ingestCapturedItems;
  window.__openCalendarSheet = openCalendarSheet;
  window.__refreshNativeStatus = refreshNativeStatus;
  window.__onScreenshotUnparsed = function (ocrText) {
    const input = document.getElementById("sms-input");
    input.value = ocrText || "";
    openSheet("sms-sheet");
    input.dispatchEvent(new Event("input"));
  };

  // Expose back handler for Android WebView hardware back button
  window.__handleBackButton = function () {
    const openDlg = document.querySelector("dialog[open]");
    if (openDlg) {
      closeSheet(openDlg);
      return true;
    }
    if (state.tab !== "home") {
      switchTab("home");
      return true;
    }
    return false;
  };

  // Register Service Worker for offline PWA installs (http/https only)
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => { });
    });
  }

  // Initialize GradientWaves WebGL background (monochrome #a1a1aa silk waves)
  if (window.AboutMoneyFX) {
    wavesCtrl = window.AboutMoneyFX.initGradientWaves(document.getElementById("gradient-waves-bg"), {
      baseColor: state.theme === "dark" ? "#09090B" : "#F4F4F5",
      waveColor: "#a1a1aa",
      waveColor2: state.theme === "dark" ? "#3f3f46" : "#e4e4e7",
      amplitude: 2.2,
      swell: 30,
      lightAngle: 130,
      speed: 0.25,
    });
  }

  bindEvents();
  bindSwipeTabs();
  renderAll();
  switchTab(state.tab, true);
})();
