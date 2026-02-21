// ============================================
// IRMANUFA v5.0 - ULTIMATE EDITION
// Sistem Kas Digital Premium
// 10000x Better · Perfect Functionality
// ============================================

// ========== KONFIGURASI ULTIMATE ==========
const CONFIG = {
  APP_NAME: "IRMANUFA",
  VERSION: "5.0",
  DEFAULT_WEEKLY_FEE: 2000,
  DEFAULT_DIVISIONS: [
    "BPH",
    "PSDM",
    "PDD",
    "HUMAS",
    "KESEKRETARIATAN",
    "KEAGMASJID",
    "PHBI",
  ],
  DEFAULT_CATEGORIES: [
    "KEGIATAN",
    "PERLENGKAPAN",
    "KONSUMSI",
    "TRANSPORTASI",
    "LAINNYA",
  ],
  STORAGE_KEYS: {
    DATA: "irmanufa_ultimate_data",
    SETTINGS: "irmanufa_ultimate_settings",
  },
  ANIMATION_DURATION: 300,
  TOAST_DURATION: 3000,
  CHART_COLORS: {
    income: "#22c55e",
    expense: "#ef4444",
    primary: "#16a34a",
    warning: "#eab308",
    info: "#3b82f6",
  },
};

// ========== STATE APLIKASI ULTIMATE ==========
const AppState = {
  members: [],
  payments: [],
  expenses: [],
  archives: [],
  settings: {
    orgName: "IRMANUFA",
    waNumber: "6283840111380",
    bendahara: "Luna & Siva",
    ketua: "Agung Ubaidillah",
    weeklyFee: 2000,
    arrearsLimit: 4,
    autoArchive: true,
    divisions: [...CONFIG.DEFAULT_DIVISIONS],
    expenseCategories: [...CONFIG.DEFAULT_CATEGORIES],
  },
  charts: {},
  currentPage: "dashboard",
  selectedMember: null,
  isLoading: false,
  lastSaved: null,
  observers: [],
};

// ========== INISIALISASI ULTIMATE ==========
document.addEventListener("DOMContentLoaded", () => {
  console.log(
    `🚀 ${CONFIG.APP_NAME} v${CONFIG.VERSION} Ultimate Edition Starting...`,
  );
  initApp().catch((error) => {
    console.error("Fatal error:", error);
    showToast("Terjadi kesalahan fatal. Muat ulang halaman.", "error", 5000);
  });
});

async function initApp() {
  showLoading(true);

  try {
    await loadData();
    setupUI();
    setupEventListeners();
    setupDefaultDates();
    setupObservers();
    updateAllViews();
    setupAutoSave();
    setupAutoArchive();

    showToast(
      `${CONFIG.APP_NAME} v${CONFIG.VERSION} siap digunakan!`,
      "success",
    );
    console.log(
      `✅ ${CONFIG.APP_NAME} v${CONFIG.VERSION} Ultimate Edition Ready!`,
    );
  } catch (error) {
    console.error("Init error:", error);
    showToast("Gagal memuat aplikasi", "error");
  } finally {
    showLoading(false);
  }
}

// ========== DATA MANAGEMENT ULTIMATE ==========
async function loadData() {
  // Load settings
  const savedSettings = localStorage.getItem(CONFIG.STORAGE_KEYS.SETTINGS);
  if (savedSettings) {
    try {
      const parsed = JSON.parse(savedSettings);
      Object.assign(AppState.settings, parsed);
    } catch (e) {
      console.warn("Settings corrupted, using defaults");
    }
  } else {
    saveSettings();
  }

  // Load data
  const savedData = localStorage.getItem(CONFIG.STORAGE_KEYS.DATA);
  if (savedData) {
    try {
      const data = JSON.parse(savedData);
      AppState.members = data.members || [];
      AppState.payments = data.payments || [];
      AppState.expenses = data.expenses || [];
      AppState.archives = data.archives || [];
      AppState.lastSaved = data.lastSaved ? new Date(data.lastSaved) : null;
    } catch (e) {
      console.warn("Data corrupted, creating sample data");
      createSampleData();
    }
  } else {
    createSampleData();
  }

  // Validate data integrity
  validateData();
  updateLastSaveTime();
}

function saveData(showToastMsg = true) {
  try {
    const data = {
      members: AppState.members,
      payments: AppState.payments,
      expenses: AppState.expenses,
      archives: AppState.archives,
      lastSaved: new Date().toISOString(),
    };

    localStorage.setItem(CONFIG.STORAGE_KEYS.DATA, JSON.stringify(data));
    AppState.lastSaved = new Date();

    updateLastSaveTime();
    notifyObservers("dataSaved");

    if (showToastMsg) {
      showToast("Data berhasil disimpan", "success");
    }

    return true;
  } catch (error) {
    console.error("Save error:", error);
    showToast("Gagal menyimpan data", "error");
    return false;
  }
}

function saveSettings() {
  try {
    localStorage.setItem(
      CONFIG.STORAGE_KEYS.SETTINGS,
      JSON.stringify(AppState.settings),
    );
    notifyObservers("settingsSaved");
    return true;
  } catch (error) {
    console.error("Settings save error:", error);
    showToast("Gagal menyimpan pengaturan", "error");
    return false;
  }
}

function validateData() {
  // Remove duplicate IDs
  const memberIds = new Set();
  AppState.members = AppState.members.filter((m) => {
    if (memberIds.has(m.id)) return false;
    memberIds.add(m.id);
    return true;
  });

  const paymentIds = new Set();
  AppState.payments = AppState.payments.filter((p) => {
    if (paymentIds.has(p.id)) return false;
    paymentIds.add(p.id);
    return true;
  });

  const expenseIds = new Set();
  AppState.expenses = AppState.expenses.filter((e) => {
    if (expenseIds.has(e.id)) return false;
    expenseIds.add(e.id);
    return true;
  });

  // Validate member references
  AppState.payments = AppState.payments.filter((p) =>
    AppState.members.some((m) => m.id === p.memberId),
  );
}

function createSampleData() {
  showLoading(true);

  try {
    // Sample members with realistic data
    const sampleNames = [
      "Ahmad Fauzi",
      "Budi Santoso",
      "Citra Dewi",
      "Dian Permata",
      "Eko Prasetyo",
      "Fitri Handayani",
      "Gilang Ramadhan",
      "Hesti Putri",
      "Irfan Maulana",
      "Joko Susilo",
      "Kartika Sari",
      "Lestari Dewi",
      "Muhammad Rizki",
      "Nurul Hidayah",
      "Oscar Pratama",
      "Putri Wulandari",
    ];

    const startDate = new Date("2024-01-01");
    const today = new Date();

    sampleNames.forEach((name, index) => {
      const division =
        AppState.settings.divisions[index % AppState.settings.divisions.length];
      const memberId = generateId("mem");
      const joinDate = new Date(startDate);
      joinDate.setDate(joinDate.getDate() + Math.floor(Math.random() * 60));

      const member = {
        id: memberId,
        name,
        division,
        status: Math.random() > 0.1 ? "aktif" : "nonaktif", // 90% aktif
        joinDate: joinDate.toISOString().split("T")[0],
        lastPayment: null,
        totalPaid: 0,
        paymentCount: 0,
      };

      AppState.members.push(member);

      // Sample payments for active members
      if (member.status === "aktif") {
        const paymentCount = Math.floor(Math.random() * 8) + 1; // 1-8 payments
        let lastPaymentDate = null;

        for (let j = 0; j < paymentCount; j++) {
          const paymentDate = new Date(today);
          paymentDate.setDate(
            today.getDate() - j * 7 - Math.floor(Math.random() * 3),
          );

          if (paymentDate >= startDate) {
            const amount = AppState.settings.weeklyFee;
            const dateStr = paymentDate.toISOString().split("T")[0];

            AppState.payments.push({
              id: generateId("pay"),
              memberId,
              memberName: name,
              division,
              amount,
              date: dateStr,
              type: "income",
              category: "KAS",
              notes: `Pembayaran kas mingguan ${formatDate(dateStr)}`,
            });

            lastPaymentDate = dateStr;
            member.totalPaid += amount;
            member.paymentCount++;
          }
        }

        member.lastPayment = lastPaymentDate;
      }
    });

    // Sample expenses with realistic data
    const expenseDescriptions = [
      {
        cat: "KEGIATAN",
        desc: "Pembelian alat tulis untuk rapat",
        amount: 150000,
      },
      { cat: "KONSUMSI", desc: "Snack rapat koordinasi", amount: 250000 },
      { cat: "PERLENGKAPAN", desc: "Cetak spanduk kegiatan", amount: 300000 },
      {
        cat: "TRANSPORTASI",
        desc: "Transportasi kegiatan sosial",
        amount: 50000,
      },
      { cat: "KEGIATAN", desc: "Fotokopi materi pengajian", amount: 75000 },
      { cat: "KONSUMSI", desc: "Makan malam bersama", amount: 180000 },
      {
        cat: "PERLENGKAPAN",
        desc: "Beli perlengkapan sound system",
        amount: 500000,
      },
      { cat: "LAINNYA", desc: "Donasi untuk anak yatim", amount: 200000 },
      { cat: "KEGIATAN", desc: "Sewa tempat kegiatan", amount: 350000 },
      { cat: "KONSUMSI", desc: "Air mineral dan snack", amount: 120000 },
    ];

    expenseDescriptions.forEach((exp, i) => {
      const date = new Date(today);
      date.setDate(date.getDate() - i * 3 - Math.floor(Math.random() * 5));

      AppState.expenses.push({
        id: generateId("exp"),
        category: exp.cat,
        amount: exp.amount,
        date: date.toISOString().split("T")[0],
        noKwitansi: `KW-${String(i + 1).padStart(3, "0")}/${new Date().getFullYear()}`,
        description: exp.desc,
        type: "expense",
      });
    });

    saveData(false);
    showToast("Data contoh berhasil dibuat", "success");
  } catch (error) {
    console.error("Error creating sample data:", error);
    showToast("Gagal membuat data contoh", "error");
  } finally {
    showLoading(false);
  }
}

// ========== UI SETUP ULTIMATE ==========
function setupUI() {
  updateCurrentDate();
  setupNavigation();
  setupKeyboardShortcuts();
  setupSmoothScrolling();
}

function setupEventListeners() {
  // Menu toggle with improved UX
  const menuBtn = document.getElementById("menuToggle");
  const sidebar = document.querySelector(".sidebar");
  const overlay = document.querySelector(".overlay");
  const sidebarClose = document.getElementById("sidebarClose");

  if (menuBtn) {
    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleSidebar(true);
    });
  }

  if (sidebarClose) {
    sidebarClose.addEventListener("click", () => toggleSidebar(false));
  }

  if (overlay) {
    overlay.addEventListener("click", () => toggleSidebar(false));
  }

  // Navigation with active state
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const page = item.dataset.page;
      if (page) {
        navigateTo(page);
        toggleSidebar(false);
      }
    });
  });

  // Window resize handler
  window.addEventListener(
    "resize",
    debounce(() => {
      if (window.innerWidth > 992) {
        toggleSidebar(false);
      }
      handleResize();
    }, 150),
  );

  // Escape key handler
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      toggleSidebar(false);
      closeAllModals();
    }
  });

  // Click outside to close modals
  document.addEventListener("click", (e) => {
    if (e.target.classList.contains("modal")) {
      closeAllModals();
    }
  });
}

function setupKeyboardShortcuts() {
  document.addEventListener("keydown", (e) => {
    // Ctrl/Cmd + S to save
    if ((e.ctrlKey || e.metaKey) && e.key === "s") {
      e.preventDefault();
      saveData();
    }

    // Ctrl/Cmd + B to toggle sidebar
    if ((e.ctrlKey || e.metaKey) && e.key === "b") {
      e.preventDefault();
      toggleSidebar();
    }

    // Alt + number to navigate
    if (
      e.altKey &&
      !isNaN(e.key) &&
      parseInt(e.key) >= 1 &&
      parseInt(e.key) <= 8
    ) {
      e.preventDefault();
      const pages = [
        "dashboard",
        "bayar",
        "pengeluaran",
        "anggota",
        "transaksi",
        "laporan",
        "arsip",
        "pengaturan",
      ];
      const index = parseInt(e.key) - 1;
      if (pages[index]) {
        navigateTo(pages[index]);
      }
    }
  });
}

function setupSmoothScrolling() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (href && href !== "#") {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }
    });
  });
}

function setupObservers() {
  // Observe DOM changes for dynamic content
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === "childList") {
        // Reinitialize any necessary components
      }
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
}

function setupAutoSave() {
  setInterval(() => {
    if (AppState.lastSaved) {
      const minutesSinceLastSave =
        (new Date() - AppState.lastSaved) / 1000 / 60;
      if (minutesSinceLastSave > 5) {
        saveData(false);
      }
    }
  }, 60000); // Check every minute
}

function setupAutoArchive() {
  if (AppState.settings.autoArchive) {
    // Check every day at midnight
    const now = new Date();
    const night = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0,
      0,
      0,
    );
    const msToMidnight = night.getTime() - now.getTime();

    setTimeout(() => {
      checkAndArchive();
      setInterval(checkAndArchive, 24 * 60 * 60 * 1000);
    }, msToMidnight);
  }
}

function checkAndArchive() {
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthStr = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, "0")}`;

  // Check if last month is already archived
  const isArchived = AppState.archives.some(
    (a) =>
      a.year === lastMonth.getFullYear() &&
      a.month === lastMonth.getMonth() + 1,
  );

  if (!isArchived) {
    archiveMonth(lastMonth.getMonth() + 1, lastMonth.getFullYear());
  }
}

function toggleSidebar(show) {
  const sidebar = document.querySelector(".sidebar");
  const overlay = document.querySelector(".overlay");

  if (sidebar && overlay) {
    if (show === true) {
      sidebar.classList.add("active");
      overlay.classList.add("active");
      document.body.style.overflow = "hidden";
    } else if (show === false) {
      sidebar.classList.remove("active");
      overlay.classList.remove("active");
      document.body.style.overflow = "";
    } else {
      sidebar.classList.toggle("active");
      overlay.classList.toggle("active");
      document.body.style.overflow = sidebar.classList.contains("active")
        ? "hidden"
        : "";
    }
  }
}

function closeAllModals() {
  document.querySelectorAll(".modal.active").forEach((modal) => {
    modal.classList.remove("active");
  });
}

function handleResize() {
  // Redraw charts if needed
  if (AppState.currentPage === "dashboard") {
    Object.values(AppState.charts).forEach((chart) => {
      if (chart && typeof chart.resize === "function") {
        chart.resize();
      }
    });
  }
}

function setupNavigation() {
  const hash = window.location.hash.substring(1) || "dashboard";
  navigateTo(hash);
}

function updateCurrentDate() {
  const el = document.getElementById("currentDate");
  if (el) {
    const now = new Date();
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    el.textContent = now.toLocaleDateString("id-ID", options);
    el.setAttribute("datetime", now.toISOString());
  }
}

function updateLastSaveTime() {
  const el = document.getElementById("lastUpdate");
  if (el && AppState.lastSaved) {
    const time = AppState.lastSaved.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    el.textContent = time;
    el.setAttribute("datetime", AppState.lastSaved.toISOString());
  }
}

function setupDefaultDates() {
  const today = new Date().toISOString().split("T")[0];

  const dateInputs = ["paymentDate", "expenseDate", "memberJoinDate"];

  dateInputs.forEach((id) => {
    const el = document.getElementById(id);
    if (el && !el.value) {
      el.value = today;
    }
  });

  // Set report dates
  const reportStart = document.getElementById("reportStart");
  const reportEnd = document.getElementById("reportEnd");

  if (reportStart && reportEnd) {
    const firstDay = new Date();
    firstDay.setDate(1);
    reportStart.value = firstDay.toISOString().split("T")[0];
    reportEnd.value = today;
  }
}

// ========== NAVIGATION ULTIMATE ==========
function navigateTo(page) {
  if (AppState.currentPage === page) return;

  // Hide all pages with animation
  const currentPage = document.getElementById(AppState.currentPage);
  if (currentPage) {
    currentPage.style.animation = "fadeOut 0.3s ease";
    setTimeout(() => {
      currentPage.classList.remove("active");
      currentPage.style.animation = "";
    }, 250);
  }

  // Show target page
  const target = document.getElementById(page);
  if (target) {
    setTimeout(() => {
      target.classList.add("active");
      target.style.animation = "pageEnter 0.4s cubic-bezier(0.4, 0, 0.2, 1)";

      AppState.currentPage = page;
      window.location.hash = page;

      // Update navigation
      document.querySelectorAll(".nav-item").forEach((item) => {
        const isActive = item.dataset.page === page;
        item.classList.toggle("active", isActive);
        if (isActive) {
          item.setAttribute("aria-current", "page");
        } else {
          item.removeAttribute("aria-current");
        }
      });

      // Load page content
      loadPageContent(page);

      // Scroll to top
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 250);
  }
}

function loadPageContent(page) {
  showLoading(true);

  // Use requestAnimationFrame for smooth rendering
  requestAnimationFrame(() => {
    switch (page) {
      case "dashboard":
        updateDashboard();
        setTimeout(() => initCharts(), 100);
        break;
      case "bayar":
        updateMembersGrid();
        updateFilterCounts();
        break;
      case "pengeluaran":
        updateExpenseList();
        break;
      case "anggota":
        updateAnggotaGrid();
        initDivisionFilters();
        break;
      case "transaksi":
        updateTransactionsTable();
        break;
      case "laporan":
        initReportForm();
        break;
      case "arsip":
        updateArchiveList();
        setTimeout(() => updateYearlyChart(), 100);
        break;
      case "pengaturan":
        loadSettingsForm();
        break;
    }

    showLoading(false);
  });
}

// ========== DASHBOARD ULTIMATE ==========
function updateDashboard() {
  const totalIncome = AppState.payments.reduce((sum, p) => sum + p.amount, 0);
  const totalExpense = AppState.expenses.reduce((sum, e) => sum + e.amount, 0);
  const balance = totalIncome - totalExpense;
  const activeMembers = AppState.members.filter(
    (m) => m.status === "aktif",
  ).length;
  const complianceRate = calculateComplianceRate();

  // Animate numbers
  animateNumber("mainSaldo", balance, formatCurrency);
  animateNumber("totalIncome", totalIncome, formatCurrency);
  animateNumber("totalExpense", totalExpense, formatCurrency);
  animateNumber("totalMembers", activeMembers);
  animateNumber("complianceRate", complianceRate, (v) => v + "%");

  updateTrends();
  updateRecentActivity();
  updateNavBadges();
}

function animateNumber(elementId, targetValue, formatter = (v) => v) {
  const element = document.getElementById(elementId);
  if (!element) return;

  const currentValue =
    parseFloat(element.textContent.replace(/[^0-9.-]/g, "")) || 0;
  const duration = 1000;
  const startTime = performance.now();

  const animate = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Easing function for smooth animation
    const easeOutQuart = 1 - Math.pow(1 - progress, 4);
    const current = currentValue + (targetValue - currentValue) * easeOutQuart;

    element.textContent = formatter(Math.round(current));

    if (progress < 1) {
      requestAnimationFrame(animate);
    }
  };

  requestAnimationFrame(animate);
}

function calculateComplianceRate() {
  const active = AppState.members.filter((m) => m.status === "aktif");
  if (!active.length) return 0;

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const paid = active.filter(
    (m) => m.lastPayment && new Date(m.lastPayment) >= weekAgo,
  ).length;

  return Math.round((paid / active.length) * 100);
}

function updateTrends() {
  const monthAgo = new Date();
  monthAgo.setMonth(monthAgo.getMonth() - 1);

  const recentIncome = AppState.payments
    .filter((p) => new Date(p.date) >= monthAgo)
    .reduce((sum, p) => sum + p.amount, 0);

  const previousIncome = AppState.payments
    .filter((p) => {
      const date = new Date(p.date);
      return (
        date < monthAgo && date >= new Date(monthAgo - 30 * 24 * 60 * 60 * 1000)
      );
    })
    .reduce((sum, p) => sum + p.amount, 0);

  const trendEl = document.getElementById("incomeTrend");
  if (trendEl) {
    if (previousIncome > 0) {
      const trend = ((recentIncome - previousIncome) / previousIncome) * 100;
      const trendText = `${trend > 0 ? "+" : ""}${trend.toFixed(1)}% bulan ini`;
      trendEl.textContent = trendText;
      trendEl.style.color =
        trend >= 0 ? "var(--success-500)" : "var(--danger-500)";

      // Add icon
      const icon = document.createElement("i");
      icon.className = `fas fa-arrow-${trend >= 0 ? "up" : "down"} ${trend >= 0 ? "success" : "danger"}`;
      trendEl.prepend(icon);
    } else {
      trendEl.textContent = "0% bulan ini";
    }
  }

  const recentExpense = AppState.expenses
    .filter((e) => new Date(e.date) >= monthAgo)
    .reduce((sum, e) => sum + e.amount, 0);

  const total = recentIncome + recentExpense;
  const expensePercent =
    total > 0 ? Math.round((recentExpense / total) * 100) : 0;

  const expenseEl = document.getElementById("expenseTrend");
  if (expenseEl) {
    expenseEl.textContent = `${expensePercent}% dari total`;
  }
}

function updateRecentActivity() {
  const tbody = document.getElementById("activityList");
  if (!tbody) return;

  const transactions = [
    ...AppState.payments.map((p) => ({
      id: p.id,
      date: p.date,
      type: "Pemasukan",
      typeClass: "income",
      desc: `${p.memberName} - ${p.notes || "Bayar kas"}`,
      amount: p.amount,
      amountClass: "income",
      sign: "+",
      status: "Selesai",
    })),
    ...AppState.expenses.map((e) => ({
      id: e.id,
      date: e.date,
      type: "Pengeluaran",
      typeClass: "expense",
      desc: e.description,
      amount: e.amount,
      amountClass: "expense",
      sign: "-",
      status: "Selesai",
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 10);

  if (!transactions.length) {
    tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <p>Belum ada aktivitas</p>
                </td>
            </tr>
        `;
    return;
  }

  tbody.innerHTML = transactions
    .map(
      (t) => `
        <tr>
            <td>${formatDate(t.date)}</td>
            <td><span class="badge ${t.typeClass}">${t.type}</span></td>
            <td>${escapeHtml(t.desc)}</td>
            <td class="${t.amountClass}">${t.sign} ${formatCurrency(t.amount)}</td>
            <td><span class="badge ${t.amountClass}">${t.status}</span></td>
        </tr>
    `,
    )
    .join("");
}

function updateNavBadges() {
  // Unpaid count
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const unpaid = AppState.members.filter((m) => {
    if (m.status !== "aktif") return false;
    return !m.lastPayment || new Date(m.lastPayment) < weekAgo;
  }).length;

  const badge = document.getElementById("pendingPaymentBadge");
  if (badge) {
    badge.textContent = unpaid > 99 ? "99+" : unpaid;
    badge.style.display = unpaid > 0 ? "block" : "none";

    if (unpaid > 0) {
      badge.setAttribute("aria-label", `${unpaid} anggota belum bayar`);
    }
  }

  // Member count
  const memberBadge = document.getElementById("memberCountBadge");
  if (memberBadge) {
    memberBadge.textContent = AppState.members.length;
    memberBadge.style.display = AppState.members.length > 0 ? "block" : "none";
  }
}

// ========== CHARTS ULTIMATE ==========
function initCharts() {
  destroyCharts();

  // Use requestAnimationFrame for better performance
  requestAnimationFrame(() => {
    updateIncomeExpenseChart();
    updateCategoryChart();
  });
}

function destroyCharts() {
  Object.values(AppState.charts).forEach((chart) => {
    if (chart && typeof chart.destroy === "function") {
      chart.destroy();
    }
  });
  AppState.charts = {};
}

function updateIncomeExpenseChart() {
  const ctx = document.getElementById("incomeExpenseChart");
  if (!ctx) return;

  const days = parseInt(document.getElementById("chartRange")?.value) || 30;
  const { labels, income, expense } = getChartData(days);

  // Destroy existing chart if any
  if (AppState.charts.incomeExpense) {
    AppState.charts.incomeExpense.destroy();
  }

  AppState.charts.incomeExpense = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Pemasukan",
          data: income,
          borderColor: CONFIG.CHART_COLORS.income,
          backgroundColor: "rgba(34, 197, 94, 0.1)",
          borderWidth: 3,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 8,
          pointBackgroundColor: "white",
          pointBorderColor: CONFIG.CHART_COLORS.income,
          pointBorderWidth: 2,
          fill: true,
        },
        {
          label: "Pengeluaran",
          data: expense,
          borderColor: CONFIG.CHART_COLORS.expense,
          backgroundColor: "rgba(239, 68, 68, 0.1)",
          borderWidth: 3,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 8,
          pointBackgroundColor: "white",
          pointBorderColor: CONFIG.CHART_COLORS.expense,
          pointBorderWidth: 2,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: "top",
          labels: {
            usePointStyle: true,
            boxWidth: 8,
            font: {
              family: "Inter",
              size: 12,
            },
          },
        },
        tooltip: {
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          titleColor: "#1f2937",
          bodyColor: "#4b5563",
          borderColor: "#e5e7eb",
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
          boxPadding: 6,
          callbacks: {
            label: (context) => {
              const label = context.dataset.label || "";
              const value = formatCurrency(context.raw);
              return `${label}: ${value}`;
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: "rgba(0, 0, 0, 0.05)",
            drawBorder: false,
          },
          ticks: {
            callback: (value) => formatCurrency(value).replace("Rp", ""),
            font: {
              family: "Inter",
              size: 11,
            },
          },
        },
        x: {
          grid: {
            display: false,
          },
          ticks: {
            font: {
              family: "Inter",
              size: 11,
            },
            maxRotation: 45,
            minRotation: 45,
          },
        },
      },
      animation: {
        duration: 1000,
        easing: "easeInOutQuart",
      },
    },
  });
}

function getChartData(days) {
  const labels = [];
  const income = [];
  const expense = [];
  const today = new Date();

  // Create a map for faster lookups
  const incomeMap = new Map();
  const expenseMap = new Map();

  AppState.payments.forEach((p) => {
    incomeMap.set(p.date, (incomeMap.get(p.date) || 0) + p.amount);
  });

  AppState.expenses.forEach((e) => {
    expenseMap.set(e.date, (expenseMap.get(e.date) || 0) + e.amount);
  });

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];

    labels.push(
      date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
      }),
    );

    income.push(incomeMap.get(dateStr) || 0);
    expense.push(expenseMap.get(dateStr) || 0);
  }

  return { labels, income, expense };
}

function updateCategoryChart() {
  const ctx = document.getElementById("categoryChart");
  if (!ctx) return;

  // Calculate totals per category
  const totals = {};
  AppState.settings.expenseCategories.forEach((c) => (totals[c] = 0));

  AppState.expenses.forEach((e) => {
    if (totals.hasOwnProperty(e.category)) {
      totals[e.category] += e.amount;
    }
  });

  // Filter out zero values
  const categories = Object.keys(totals).filter((c) => totals[c] > 0);
  const values = categories.map((c) => totals[c]);

  if (!categories.length) {
    categories.push("Belum ada data");
    values.push(1);
  }

  // Colors for chart
  const colors = [
    "#22c55e",
    "#eab308",
    "#ef4444",
    "#3b82f6",
    "#a855f7",
    "#ec4899",
    "#14b8a6",
    "#f97316",
    "#8b5cf6",
    "#06b6d4",
  ];

  // Destroy existing chart if any
  if (AppState.charts.category) {
    AppState.charts.category.destroy();
  }

  AppState.charts.category = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: categories,
      datasets: [
        {
          data: values,
          backgroundColor: colors.slice(0, categories.length),
          borderWidth: 0,
          hoverOffset: 10,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "70%",
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            usePointStyle: true,
            boxWidth: 8,
            padding: 20,
            font: {
              family: "Inter",
              size: 11,
            },
          },
        },
        tooltip: {
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          titleColor: "#1f2937",
          bodyColor: "#4b5563",
          borderColor: "#e5e7eb",
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: (context) => {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percent = ((context.raw / total) * 100).toFixed(1);
              return `${context.label}: ${formatCurrency(context.raw)} (${percent}%)`;
            },
          },
        },
      },
      animation: {
        duration: 1000,
        easing: "easeInOutQuart",
        animateRotate: true,
        animateScale: true,
      },
    },
  });
}

function updateYearlyChart() {
  const ctx = document.getElementById("yearlyChart");
  if (!ctx) return;

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "Mei",
    "Jun",
    "Jul",
    "Agu",
    "Sep",
    "Okt",
    "Nov",
    "Des",
  ];
  const data = new Array(12).fill(0);
  const currentYear = new Date().getFullYear();

  AppState.payments.forEach((p) => {
    const date = new Date(p.date);
    if (date.getFullYear() === currentYear) {
      data[date.getMonth()] += p.amount;
    }
  });

  // Destroy existing chart if any
  if (AppState.charts.yearly) {
    AppState.charts.yearly.destroy();
  }

  AppState.charts.yearly = new Chart(ctx, {
    type: "bar",
    data: {
      labels: months,
      datasets: [
        {
          label: "Pemasukan",
          data,
          backgroundColor: CONFIG.CHART_COLORS.income,
          borderRadius: 8,
          barPercentage: 0.6,
          categoryPercentage: 0.8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          titleColor: "#1f2937",
          bodyColor: "#4b5563",
          borderColor: "#e5e7eb",
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            label: (context) => `Pemasukan: ${formatCurrency(context.raw)}`,
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: "rgba(0, 0, 0, 0.05)",
            drawBorder: false,
          },
          ticks: {
            callback: (value) => formatCurrency(value).replace("Rp", ""),
            font: {
              family: "Inter",
              size: 11,
            },
          },
        },
        x: {
          grid: {
            display: false,
          },
          ticks: {
            font: {
              family: "Inter",
              size: 11,
            },
          },
        },
      },
      animation: {
        duration: 1000,
        easing: "easeInOutQuart",
      },
    },
  });
}

function updateChart() {
  updateIncomeExpenseChart();
}

// ========== BAYAR KAS ULTIMATE ==========
function updateMembersGrid() {
  const grid = document.getElementById("membersGrid");
  if (!grid) return;

  const active = AppState.members.filter((m) => m.status === "aktif");

  if (!active.length) {
    grid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <p>Belum ada anggota aktif</p>
                <small>Tambah anggota terlebih dahulu</small>
            </div>
        `;
    return;
  }

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  grid.innerHTML = active
    .map((m) => {
      const last = m.lastPayment ? new Date(m.lastPayment) : null;
      const status = last && last >= weekAgo ? "paid" : "unpaid";
      const statusText = status === "paid" ? "Sudah Bayar" : "Belum Bayar";
      const isSelected =
        AppState.selectedMember && AppState.selectedMember.id === m.id;

      return `
            <div class="member-card ${isSelected ? "selected" : ""}" 
                 data-id="${m.id}" 
                 onclick="selectMember('${m.id}')"
                 role="button"
                 tabindex="0"
                 aria-label="Pilih ${escapeHtml(m.name)}">
                <div class="member-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="member-name">${escapeHtml(m.name)}</div>
                <div class="member-division">${escapeHtml(m.division)}</div>
                <div class="member-status ${status}">${statusText}</div>
                ${m.lastPayment ? `<small>Terakhir: ${formatDate(m.lastPayment)}</small>` : ""}
            </div>
        `;
    })
    .join("");

  // Add keyboard navigation
  document.querySelectorAll(".member-card").forEach((card, index) => {
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.click();
      } else if (e.key === "ArrowRight") {
        const next = document.querySelectorAll(".member-card")[index + 1];
        if (next) next.focus();
      } else if (e.key === "ArrowLeft") {
        const prev = document.querySelectorAll(".member-card")[index - 1];
        if (prev) prev.focus();
      }
    });
  });
}

function updateFilterCounts() {
  const active = AppState.members.filter((m) => m.status === "aktif");
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const paid = active.filter(
    (m) => m.lastPayment && new Date(m.lastPayment) >= weekAgo,
  ).length;

  setText("totalMembersCount", active.length);
  setText("paidMembersCount", paid);
  setText("unpaidMembersCount", active.length - paid);
}

function searchMembers() {
  const term =
    document.getElementById("searchMember")?.value.toLowerCase().trim() || "";

  document.querySelectorAll(".member-card").forEach((card) => {
    const name =
      card.querySelector(".member-name")?.textContent.toLowerCase() || "";
    const div =
      card.querySelector(".member-division")?.textContent.toLowerCase() || "";
    const matches = term === "" || name.includes(term) || div.includes(term);

    card.style.display = matches ? "block" : "none";

    // Add fade animation
    if (matches) {
      card.style.animation = "fadeIn 0.3s";
    }
  });
}

function filterMembers(status) {
  const cards = document.querySelectorAll(".member-card");
  const tabs = document.querySelectorAll(".filter-btn");

  tabs.forEach((t) => t.classList.remove("active"));
  event.target.classList.add("active");

  cards.forEach((card) => {
    const cardStatus = card.querySelector(".member-status")?.classList[1];
    let show = false;

    switch (status) {
      case "all":
        show = true;
        break;
      case "paid":
        show = cardStatus === "paid";
        break;
      case "unpaid":
        show = cardStatus !== "paid";
        break;
    }

    card.style.display = show ? "block" : "none";

    if (show) {
      card.style.animation = "fadeIn 0.3s";
    }
  });
}

function selectMember(id) {
  const member = AppState.members.find((m) => m.id === id);
  if (!member) return;

  // Update selected state
  document
    .querySelectorAll(".member-card")
    .forEach((c) => c.classList.remove("selected"));
  const selectedCard = document.querySelector(`.member-card[data-id="${id}"]`);
  if (selectedCard) {
    selectedCard.classList.add("selected");
    selectedCard.focus();
  }

  AppState.selectedMember = member;

  // Show form with animation
  const form = document.getElementById("paymentForm");
  if (form) {
    form.style.display = "block";
    form.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  // Update form with member data
  setText("selectedMemberName", member.name);
  setText("selectedMemberDivision", member.division);

  const today = new Date().toISOString().split("T")[0];
  setValue("paymentDate", today);
  setValue("paymentAmount", AppState.settings.weeklyFee);

  // Focus on amount input
  setTimeout(() => {
    document.getElementById("paymentAmount")?.focus();
  }, 300);
}

function setAmount(amount) {
  setValue("paymentAmount", amount);

  // Add visual feedback
  const btn = event.target;
  btn.style.animation = "pulse 0.3s";
  setTimeout(() => {
    btn.style.animation = "";
  }, 300);
}

function processPayment(e) {
  e.preventDefault();

  if (!AppState.selectedMember) {
    showToast("Pilih anggota terlebih dahulu", "warning");
    return;
  }

  const amount = getValue("paymentAmount", "int");
  const date = getValue("paymentDate");
  const period = getValue("paymentPeriod");
  const notes = getValue("paymentNotes");

  // Validate amount
  if (!amount || amount < AppState.settings.weeklyFee) {
    showToast(
      `Minimal Rp ${formatCurrency(AppState.settings.weeklyFee)}`,
      "warning",
    );
    document.getElementById("paymentAmount")?.focus();
    return;
  }

  // Validate date
  if (!date) {
    showToast("Pilih tanggal pembayaran", "warning");
    return;
  }

  // Create payment with unique ID
  const payment = {
    id: generateId("pay"),
    memberId: AppState.selectedMember.id,
    memberName: AppState.selectedMember.name,
    division: AppState.selectedMember.division,
    amount,
    date,
    period,
    type: "income",
    category: amount > AppState.settings.weeklyFee ? "INFAQ" : "KAS",
    notes: notes || "Pembayaran kas mingguan",
    createdAt: new Date().toISOString(),
  };

  AppState.payments.push(payment);

  // Update member data
  const member = AppState.members.find(
    (m) => m.id === AppState.selectedMember.id,
  );
  if (member) {
    member.lastPayment = date;
    member.totalPaid = (member.totalPaid || 0) + amount;
    member.paymentCount = (member.paymentCount || 0) + 1;
  }

  if (saveData()) {
    showToast(`Pembayaran ${formatCurrency(amount)} berhasil`, "success");

    // Play success sound (optional)
    playSound("success");

    closePaymentForm();
    updateAllViews();

    // Navigate to transactions page
    setTimeout(() => {
      navigateTo("transaksi");
    }, 500);
  }
}

function closePaymentForm() {
  AppState.selectedMember = null;

  const form = document.getElementById("paymentForm");
  if (form) {
    form.style.animation = "fadeOut 0.3s";
    setTimeout(() => {
      form.style.display = "none";
      form.style.animation = "";
    }, 250);
  }

  document
    .querySelectorAll(".member-card")
    .forEach((c) => c.classList.remove("selected"));

  const paymentForm = document.getElementById("paymentData");
  if (paymentForm) {
    paymentForm.reset();
    setValue("paymentAmount", AppState.settings.weeklyFee);
  }
}

// ========== PENGELUARAN ULTIMATE ==========
function addExpense(e) {
  e.preventDefault();

  const category = getValue("expenseCategory");
  const amount = getValue("expenseAmount", "int");
  const date = getValue("expenseDate");
  const receipt = getValue("receiptNumber");
  const description = getValue("expenseDescription");

  // Validate inputs
  if (!category) {
    showToast("Pilih kategori pengeluaran", "warning");
    document.getElementById("expenseCategory")?.focus();
    return;
  }

  if (!amount || amount < 1000) {
    showToast("Minimal Rp 1.000", "warning");
    document.getElementById("expenseAmount")?.focus();
    return;
  }

  if (!description) {
    showToast("Keterangan harus diisi", "warning");
    document.getElementById("expenseDescription")?.focus();
    return;
  }

  // Create expense with unique ID
  const expense = {
    id: generateId("exp"),
    category,
    amount,
    date: date || new Date().toISOString().split("T")[0],
    noKwitansi:
      receipt ||
      `KW-${String(AppState.expenses.length + 1).padStart(3, "0")}/${new Date().getFullYear()}`,
    description,
    type: "expense",
    createdAt: new Date().toISOString(),
  };

  AppState.expenses.push(expense);

  if (saveData()) {
    showToast(`Pengeluaran ${formatCurrency(amount)} berhasil`, "success");

    // Reset form
    e.target.reset();
    setValue("expenseDate", new Date().toISOString().split("T")[0]);

    updateAllViews();

    // Navigate to transactions page
    setTimeout(() => {
      navigateTo("transaksi");
    }, 500);
  }
}

function updateExpenseList() {
  const container = document.getElementById("expenseList");
  if (!container) return;

  const filter = getValue("expenseFilter") || "all";

  let expenses = [...AppState.expenses];
  if (filter !== "all") {
    expenses = expenses.filter((e) => e.category === filter);
  }

  // Sort by date (newest first)
  expenses.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (!expenses.length) {
    container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-receipt"></i>
                <p>Belum ada pengeluaran</p>
            </div>
        `;
    return;
  }

  container.innerHTML = expenses
    .map(
      (e) => `
        <div class="expense-item" data-id="${e.id}">
            <div class="expense-info">
                <h4>${escapeHtml(e.category)}</h4>
                <p>${escapeHtml(e.description)}</p>
                <small>
                    <i class="far fa-calendar-alt"></i> ${formatDate(e.date)} • 
                    <i class="fas fa-receipt"></i> ${escapeHtml(e.noKwitansi)}
                </small>
            </div>
            <div class="expense-amount">- ${formatCurrency(e.amount)}</div>
        </div>
    `,
    )
    .join("");
}

function filterExpenses() {
  updateExpenseList();
}

// ========== ANGGOTA ULTIMATE ==========
function updateAnggotaGrid() {
  const grid = document.getElementById("anggotaGrid");
  if (!grid) return;

  const active = AppState.members.filter((m) => m.status === "aktif");
  const today = new Date();
  const limitWeeks = AppState.settings.arrearsLimit || 4;

  // Calculate stats
  const paid = active.filter((m) => {
    if (!m.lastPayment) return false;
    const weeks = (today - new Date(m.lastPayment)) / (7 * 24 * 60 * 60 * 1000);
    return weeks < limitWeeks;
  }).length;

  setText("anggotaCount", active.length);
  setText("paidCount", paid);
  setText("unpaidCount", active.length - paid);

  if (!active.length) {
    grid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <p>Belum ada anggota</p>
                <button class="btn-primary" onclick="showAddMemberModal()">
                    <i class="fas fa-user-plus"></i> Tambah Anggota
                </button>
            </div>
        `;
    return;
  }

  grid.innerHTML = active
    .map((m) => {
      const payments = AppState.payments.filter((p) => p.memberId === m.id);
      const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
      const lastDate = m.lastPayment ? new Date(m.lastPayment) : null;

      let statusClass = "aktif";
      let statusText = "Aktif";

      if (lastDate) {
        const weeks = (today - lastDate) / (7 * 24 * 60 * 60 * 1000);
        if (weeks > limitWeeks) {
          statusClass = "tunggak";
          statusText = "Tunggakan";
        }
      }

      return `
            <div class="anggota-card" data-id="${m.id}">
                <div class="anggota-header">
                    <div>
                        <div class="anggota-name">${escapeHtml(m.name)}</div>
                        <div class="anggota-division">${escapeHtml(m.division)}</div>
                    </div>
                    <div class="anggota-actions">
                        <button class="btn-edit" onclick="editMember('${m.id}')" 
                                title="Edit anggota" aria-label="Edit anggota">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-delete-icon" onclick="confirmDelete('member', '${m.id}')" 
                                title="Hapus anggota" aria-label="Hapus anggota">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </div>
                
                <div class="anggota-stats">
                    <div class="anggota-stat">
                        <span class="stat-label">Total Bayar</span>
                        <span class="stat-number">${formatCurrency(totalPaid)}</span>
                    </div>
                    <div class="anggota-stat">
                        <span class="stat-label">Transaksi</span>
                        <span class="stat-number">${payments.length}x</span>
                    </div>
                    <div class="anggota-stat">
                        <span class="stat-label">Terakhir</span>
                        <span class="stat-number">${m.lastPayment ? formatDate(m.lastPayment) : "-"}</span>
                    </div>
                </div>
                
                <div class="anggota-footer">
                    <span>
                        <i class="fas fa-calendar-alt"></i> ${formatDate(m.joinDate)}
                    </span>
                    <span class="status-${statusClass}">${statusText}</span>
                </div>
            </div>
        `;
    })
    .join("");
}

function initDivisionFilters() {
  const container = document.getElementById("divisionFilter");
  if (!container) return;

  // Get unique divisions
  const divisions = [
    ...new Set([
      ...AppState.settings.divisions,
      ...AppState.members.map((m) => m.division),
    ]),
  ]
    .filter(Boolean)
    .sort();

  let html =
    '<button class="filter-chip active" onclick="filterDivision(\'all\')">Semua</button>';

  divisions.forEach((div) => {
    const count = AppState.members.filter((m) => m.division === div).length;
    html += `<button class="filter-chip" onclick="filterDivision('${div}')">
            ${div} <span class="filter-count">${count}</span>
        </button>`;
  });

  container.innerHTML = html;
}

function filterDivision(division) {
  document
    .querySelectorAll(".filter-chip")
    .forEach((chip) => chip.classList.remove("active"));
  event.target.classList.add("active");

  const cards = document.querySelectorAll(".anggota-card");
  cards.forEach((card) => {
    const cardDiv = card.querySelector(".anggota-division")?.textContent || "";
    const matches = division === "all" || cardDiv === division;

    card.style.display = matches ? "flex" : "none";

    if (matches) {
      card.style.animation = "fadeIn 0.3s";
    }
  });
}

function searchAnggota() {
  const term =
    document.getElementById("searchAnggota")?.value.toLowerCase().trim() || "";

  const cards = document.querySelectorAll(".anggota-card");
  cards.forEach((card) => {
    const name =
      card.querySelector(".anggota-name")?.textContent.toLowerCase() || "";
    const div =
      card.querySelector(".anggota-division")?.textContent.toLowerCase() || "";
    const matches = term === "" || name.includes(term) || div.includes(term);

    card.style.display = matches ? "flex" : "none";

    if (matches) {
      card.style.animation = "fadeIn 0.3s";
    }
  });
}

function showAddMemberModal() {
  const modal = document.getElementById("memberModal");
  document.getElementById("modalTitle").textContent = "Tambah Anggota";
  document.getElementById("memberId").value = "";

  const form = document.getElementById("memberForm");
  form.reset();

  const today = new Date().toISOString().split("T")[0];
  document.getElementById("memberJoinDate").value = today;

  // Load divisions
  const select = document.getElementById("memberDivision");
  select.innerHTML = '<option value="">Pilih divisi</option>';
  AppState.settings.divisions.forEach((div) => {
    select.innerHTML += `<option value="${div}">${div}</option>`;
  });

  modal?.classList.add("active");

  // Focus on first input
  setTimeout(() => {
    document.getElementById("memberName")?.focus();
  }, 100);
}

function editMember(id) {
  const member = AppState.members.find((m) => m.id === id);
  if (!member) return;

  const modal = document.getElementById("memberModal");
  document.getElementById("modalTitle").textContent = "Edit Anggota";
  document.getElementById("memberId").value = member.id;
  document.getElementById("memberName").value = member.name;
  document.getElementById("memberJoinDate").value = member.joinDate;
  document.getElementById("memberStatus").value = member.status;

  // Load divisions
  const select = document.getElementById("memberDivision");
  select.innerHTML = '<option value="">Pilih divisi</option>';
  AppState.settings.divisions.forEach((div) => {
    const selected = div === member.division ? "selected" : "";
    select.innerHTML += `<option value="${div}" ${selected}>${div}</option>`;
  });

  modal?.classList.add("active");
}

function saveMember(e) {
  e.preventDefault();

  const id = document.getElementById("memberId")?.value;
  const name = document.getElementById("memberName")?.value.trim();
  const division = document.getElementById("memberDivision")?.value;
  const joinDate = document.getElementById("memberJoinDate")?.value;
  const status = document.getElementById("memberStatus")?.value;

  if (!name) {
    showToast("Nama harus diisi", "warning");
    document.getElementById("memberName")?.focus();
    return;
  }

  if (!division) {
    showToast("Divisi harus dipilih", "warning");
    document.getElementById("memberDivision")?.focus();
    return;
  }

  if (id) {
    // Update existing member
    const member = AppState.members.find((m) => m.id === id);
    if (member) {
      const oldName = member.name;
      const oldDivision = member.division;

      member.name = name;
      member.division = division;
      member.joinDate = joinDate;
      member.status = status;

      // Update payments
      AppState.payments.forEach((p) => {
        if (p.memberId === id) {
          p.memberName = name;
          p.division = division;
        }
      });

      showToast(`Anggota ${oldName} diperbarui`, "success");
    }
  } else {
    // Create new member
    const newMember = {
      id: generateId("mem"),
      name,
      division,
      status: status || "aktif",
      joinDate: joinDate || new Date().toISOString().split("T")[0],
      lastPayment: null,
      totalPaid: 0,
      paymentCount: 0,
    };

    AppState.members.push(newMember);
    showToast(`Anggota ${name} ditambahkan`, "success");
  }

  if (saveData()) {
    closeMemberModal();
    updateAllViews();
  }
}

function closeMemberModal() {
  const modal = document.getElementById("memberModal");
  if (modal) {
    modal.style.animation = "fadeOut 0.3s";
    setTimeout(() => {
      modal.classList.remove("active");
      modal.style.animation = "";
    }, 250);
  }
}

// ========== TRANSAKSI ULTIMATE ==========
function updateTransactionsTable() {
  const tbody = document.getElementById("transactionsBody");
  if (!tbody) return;

  const type = getValue("transactionType") || "all";
  const period = getValue("transactionPeriod") || "all";

  let transactions = [
    ...AppState.payments.map((p) => ({
      ...p,
      jenis: "income",
      displayType: "Pemasukan",
      desc: `${p.memberName} - ${p.notes || "Bayar kas"}`,
      amountClass: "income",
      sign: "+",
    })),
    ...AppState.expenses.map((e) => ({
      ...e,
      jenis: "expense",
      displayType: "Pengeluaran",
      desc: e.description,
      amountClass: "expense",
      sign: "-",
    })),
  ];

  // Filter by type
  if (type !== "all") {
    transactions = transactions.filter((t) => t.jenis === type);
  }

  // Filter by period
  if (period !== "all") {
    const now = new Date();
    let start = new Date();

    switch (period) {
      case "today":
        start.setHours(0, 0, 0, 0);
        break;
      case "week":
        start.setDate(now.getDate() - 7);
        break;
      case "month":
        start.setMonth(now.getMonth() - 1);
        break;
    }

    transactions = transactions.filter((t) => new Date(t.date) >= start);
  }

  // Sort by date (newest first)
  transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

  // Update summary
  const totalIncome = transactions
    .filter((t) => t.jenis === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.jenis === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  animateNumber("totalTransactions", transactions.length);
  animateNumber("transactionsIncome", totalIncome, formatCurrency);
  animateNumber("transactionsExpense", totalExpense, formatCurrency);
  animateNumber(
    "transactionsBalance",
    totalIncome - totalExpense,
    formatCurrency,
  );

  if (!transactions.length) {
    tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <p>Tidak ada transaksi</p>
                </td>
            </tr>
        `;
    return;
  }

  tbody.innerHTML = transactions
    .map(
      (t) => `
        <tr>
            <td>${formatDate(t.date)}</td>
            <td><span class="badge ${t.amountClass}">${t.displayType}</span></td>
            <td>${escapeHtml(t.desc)}</td>
            <td class="${t.amountClass}">${t.sign} ${formatCurrency(t.amount)}</td>
            <td>
                <button class="btn-delete-icon" onclick="confirmDelete('transaction', '${t.id}')" 
                        title="Hapus transaksi" aria-label="Hapus transaksi">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        </tr>
    `,
    )
    .join("");
}

function filterTransactions() {
  updateTransactionsTable();
}

// ========== LAPORAN ULTIMATE ==========
function initReportForm() {
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

  setValue("reportStart", firstDay.toISOString().split("T")[0]);
  setValue("reportEnd", today.toISOString().split("T")[0]);
}

function generateReport(e) {
  e.preventDefault();

  const startDate = getValue("reportStart");
  const endDate = getValue("reportEnd");

  if (!startDate || !endDate) {
    showToast("Pilih periode laporan", "warning");
    return;
  }

  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  if (start > end) {
    showToast("Tanggal awal harus sebelum tanggal akhir", "warning");
    return;
  }

  const payments = AppState.payments.filter((p) => {
    const d = new Date(p.date);
    return d >= start && d <= end;
  });

  const expenses = AppState.expenses.filter((e) => {
    const d = new Date(e.date);
    return d >= start && d <= end;
  });

  const totalIncome = payments.reduce((sum, p) => sum + p.amount, 0);
  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Update display
  setText("reportTitle", "Laporan Keuangan");
  setText("reportPeriod", `${formatDate(startDate)} - ${formatDate(endDate)}`);
  setText("reportIncome", formatCurrency(totalIncome));
  setText("reportExpense", formatCurrency(totalExpense));
  setText("reportBalance", formatCurrency(totalIncome - totalExpense));
  setText("reportCount", payments.length + expenses.length);

  // Show results with animation
  const resultsDiv = document.getElementById("reportResults");
  resultsDiv.style.display = "block";
  resultsDiv.style.animation = "fadeIn 0.5s";

  // Generate details table
  const details = document.getElementById("reportDetails");
  const all = [
    ...payments.map((p) => ({
      date: p.date,
      type: "Pemasukan",
      typeClass: "income",
      desc: `${p.memberName} - ${p.notes}`,
      amount: p.amount,
      sign: "+",
    })),
    ...expenses.map((e) => ({
      date: e.date,
      type: "Pengeluaran",
      typeClass: "expense",
      desc: e.description,
      amount: e.amount,
      sign: "-",
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  if (!all.length) {
    details.innerHTML = '<div class="empty-state">Tidak ada transaksi</div>';
    return;
  }

  details.innerHTML = `
        <table class="transactions-table">
            <thead>
                <tr>
                    <th>Tanggal</th>
                    <th>Jenis</th>
                    <th>Deskripsi</th>
                    <th>Jumlah</th>
                </tr>
            </thead>
            <tbody>
                ${all
                  .map(
                    (t) => `
                    <tr>
                        <td>${formatDate(t.date)}</td>
                        <td><span class="badge ${t.typeClass}">${t.type}</span></td>
                        <td>${escapeHtml(t.desc)}</td>
                        <td class="${t.typeClass}">${t.sign} ${formatCurrency(t.amount)}</td>
                    </tr>
                `,
                  )
                  .join("")}
            </tbody>
        </table>
    `;

  showToast("Laporan berhasil digenerate", "success");
}

function generatePDF() {
  showLoading(true);

  try {
    const totalIncome = AppState.payments.reduce((sum, p) => sum + p.amount, 0);
    const totalExpense = AppState.expenses.reduce(
      (sum, e) => sum + e.amount,
      0,
    );
    const balance = totalIncome - totalExpense;
    const active = AppState.members.filter((m) => m.status === "aktif").length;
    const compliance = calculateComplianceRate();

    const today = new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const content = `LAPORAN KAS ${AppState.settings.orgName}
========================================
Tanggal: ${today}

RINGKASAN KEUANGAN
----------------------------------------
Total Pemasukan  : ${formatCurrency(totalIncome)}
Total Pengeluaran: ${formatCurrency(totalExpense)}
Saldo Kas        : ${formatCurrency(balance)}

DATA ANGGOTA
----------------------------------------
Anggota Aktif    : ${active} orang
Kepatuhan        : ${compliance}%

TRANSAKSI TERBARU
----------------------------------------
${AppState.payments
  .slice(0, 5)
  .map(
    (p) =>
      `${formatDate(p.date)} - ${p.memberName}: ${formatCurrency(p.amount)}`,
  )
  .join("\n")}

${AppState.expenses
  .slice(0, 3)
  .map(
    (e) =>
      `${formatDate(e.date)} - ${e.category}: ${formatCurrency(e.amount)} (${e.description})`,
  )
  .join("\n")}

PENGURUS
----------------------------------------
Bendahara: ${AppState.settings.bendahara}
Ketua    : ${AppState.settings.ketua}

Dicetak dari ${CONFIG.APP_NAME} v${CONFIG.VERSION} Ultimate Edition
========================================`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan_${AppState.settings.orgName}_${new Date().toISOString().split("T")[0]}.txt`;
    a.click();

    URL.revokeObjectURL(url);
    showToast("Laporan berhasil diunduh", "success");
  } catch (error) {
    console.error("PDF generation error:", error);
    showToast("Gagal membuat laporan", "error");
  } finally {
    showLoading(false);
  }
}

function sendWAReport() {
  showLoading(true);

  try {
    const totalIncome = AppState.payments.reduce((sum, p) => sum + p.amount, 0);
    const totalExpense = AppState.expenses.reduce(
      (sum, e) => sum + e.amount,
      0,
    );
    const balance = totalIncome - totalExpense;
    const active = AppState.members.filter((m) => m.status === "aktif").length;
    const compliance = calculateComplianceRate();

    const today = new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const message = `*LAPORAN KAS ${AppState.settings.orgName}*

📅 *${today}*

💰 *RINGKASAN*
• Pemasukan: ${formatCurrency(totalIncome)}
• Pengeluaran: ${formatCurrency(totalExpense)}
• Saldo: ${formatCurrency(balance)}

👥 *ANGGOTA*
• Aktif: ${active} orang
• Kepatuhan: ${compliance}%

📊 *TRANSAKSI TERBARU*
${AppState.payments
  .slice(0, 3)
  .map(
    (p) =>
      `• ${formatDate(p.date)}: ${p.memberName} - ${formatCurrency(p.amount)}`,
  )
  .join("\n")}

${AppState.expenses
  .slice(0, 2)
  .map(
    (e) =>
      `• ${formatDate(e.date)}: ${e.category} - ${formatCurrency(e.amount)}`,
  )
  .join("\n")}

👤 *PENGURUS*
Bendahara: ${AppState.settings.bendahara}
Ketua: ${AppState.settings.ketua}

_Dicetak dari ${CONFIG.APP_NAME} v${CONFIG.VERSION} Ultimate Edition_`;

    const wa = AppState.settings.waNumber.replace(/\D/g, "");
    window.open(
      `https://wa.me/${wa}?text=${encodeURIComponent(message.trim())}`,
      "_blank",
    );

    showToast("Membuka WhatsApp...", "info");
  } catch (error) {
    console.error("WA error:", error);
    showToast("Gagal membuka WhatsApp", "error");
  } finally {
    showLoading(false);
  }
}

// ========== ARSIP ULTIMATE ==========
function updateArchiveList() {
  const container = document.getElementById("archiveItems");
  if (!container) return;

  // Update year filter
  const yearSelect = document.getElementById("archiveYear");
  if (yearSelect) {
    const years = [...new Set(AppState.archives.map((a) => a.year))].sort(
      (a, b) => b - a,
    );
    let options = '<option value="all">Semua Tahun</option>';
    years.forEach((y) => {
      options += `<option value="${y}">${y}</option>`;
    });
    yearSelect.innerHTML = options;
  }

  const filter = yearSelect?.value || "all";
  let archives = [...AppState.archives];

  if (filter !== "all") {
    archives = archives.filter((a) => a.year === parseInt(filter));
  }

  archives.sort((a, b) => b.year - a.year || b.month - a.month);

  if (!archives.length) {
    container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-archive"></i>
                <p>Belum ada arsip</p>
            </div>
        `;
    return;
  }

  container.innerHTML = archives
    .map(
      (a) => `
        <div class="archive-item" onclick="viewArchive('${a.id}')" role="button" tabindex="0">
            <div class="archive-icon">
                <i class="fas fa-folder"></i>
            </div>
            <div class="archive-info">
                <h4>${getMonthName(a.month)} ${a.year}</h4>
                <div class="archive-stats">
                    <span>💰 ${formatCurrency(a.summary.totalIncome || 0)}</span>
                    <span>💸 ${formatCurrency(a.summary.totalExpense || 0)}</span>
                    <span>💵 ${formatCurrency(a.summary.totalAmount || 0)}</span>
                </div>
                <small>${a.summary.totalTransactions || 0} transaksi • ${formatDate(a.archivedAt)}</small>
            </div>
        </div>
    `,
    )
    .join("");

  updateTrendList();
}

function updateTrendList() {
  const container = document.getElementById("trendList");
  if (!container) return;

  const monthlyTotals = {};
  AppState.archives.forEach((a) => {
    const key = `${a.year}-${String(a.month).padStart(2, "0")}`;
    monthlyTotals[key] = a.summary.totalAmount || 0;
  });

  const sorted = Object.entries(monthlyTotals)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 6);

  if (!sorted.length) {
    container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-chart-line"></i>
                <p>Belum ada data tren</p>
            </div>
        `;
    return;
  }

  container.innerHTML = sorted
    .map(([key, value]) => {
      const [year, month] = key.split("-");
      return `
            <div class="trend-item">
                <span class="trend-month">${getMonthName(parseInt(month))} ${year}</span>
                <span class="trend-value ${value >= 0 ? "income" : "expense"}">
                    ${formatCurrency(value)}
                </span>
            </div>
        `;
    })
    .join("");
}

function archiveCurrentMonth() {
  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  archiveMonth(month, year);
}

function archiveMonth(month, year) {
  // Check if already archived
  if (AppState.archives.some((a) => a.month === month && a.year === year)) {
    showToast(
      `Bulan ${getMonthName(month)} ${year} sudah diarsipkan`,
      "warning",
    );
    return;
  }

  showLoading(true);

  try {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59, 999);

    const payments = AppState.payments.filter((p) => {
      const d = new Date(p.date);
      return d >= start && d <= end;
    });

    const expenses = AppState.expenses.filter((e) => {
      const d = new Date(e.date);
      return d >= start && d <= end;
    });

    const totalIncome = payments.reduce((sum, p) => sum + p.amount, 0);
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

    const archive = {
      id: generateId("arc"),
      month,
      year,
      summary: {
        totalIncome,
        totalExpense,
        totalAmount: totalIncome - totalExpense,
        totalTransactions: payments.length + expenses.length,
        payments: payments.map((p) => p.id),
        expenses: expenses.map((e) => e.id),
      },
      archivedAt: new Date().toISOString(),
    };

    AppState.archives.push(archive);

    // Remove archived data
    AppState.payments = AppState.payments.filter((p) => {
      const d = new Date(p.date);
      return d < start || d > end;
    });

    AppState.expenses = AppState.expenses.filter((e) => {
      const d = new Date(e.date);
      return d < start || d > end;
    });

    if (saveData()) {
      showToast(`Bulan ${getMonthName(month)} ${year} diarsipkan`, "success");
      updateArchiveList();
      updateYearlyChart();
    }
  } catch (error) {
    console.error("Archive error:", error);
    showToast("Gagal mengarsip data", "error");
  } finally {
    showLoading(false);
  }
}

function viewArchive(archiveId) {
  const archive = AppState.archives.find((a) => a.id === archiveId);
  if (!archive) return;

  // TODO: Implement archive detail view
  showToast(
    `Melihat arsip ${getMonthName(archive.month)} ${archive.year}`,
    "info",
  );
}

function filterArchives() {
  updateArchiveList();
}

// ========== PENGATURAN ULTIMATE ==========
function loadSettingsForm() {
  // General settings
  setValue("orgName", AppState.settings.orgName);
  setValue("waNumber", AppState.settings.waNumber);
  setValue("bendahara", AppState.settings.bendahara);
  setValue("ketua", AppState.settings.ketua);

  // Finance settings
  setValue("weeklyFee", AppState.settings.weeklyFee);
  setValue("arrearsLimit", AppState.settings.arrearsLimit);
  document.getElementById("autoArchive").checked =
    AppState.settings.autoArchive;

  // Divisions tags
  const divContainer = document.getElementById("divisionsInput");
  if (divContainer) {
    divContainer.innerHTML = "";
    AppState.settings.divisions.forEach((d) =>
      addTag(divContainer, d, "divisions"),
    );
    addTagInput(divContainer, "divisions");
  }

  // Categories tags
  const catContainer = document.getElementById("categoriesInput");
  if (catContainer) {
    catContainer.innerHTML = "";
    AppState.settings.expenseCategories.forEach((c) =>
      addTag(catContainer, c, "categories"),
    );
    addTagInput(catContainer, "categories");
  }
}

function switchTab(tabId) {
  // Update tabs
  document
    .querySelectorAll(".tab-btn")
    .forEach((t) => t.classList.remove("active"));
  event.target.classList.add("active");

  // Update panels
  document
    .querySelectorAll(".settings-panel")
    .forEach((p) => p.classList.remove("active"));
  const targetPanel = document.getElementById(`${tabId}Settings`);

  if (targetPanel) {
    targetPanel.classList.add("active");
    targetPanel.style.animation = "fadeSlide 0.4s";
  }
}

function saveGeneralSettings(e) {
  e.preventDefault();

  AppState.settings.orgName = getValue("orgName") || "IRMANUFA";
  AppState.settings.waNumber = getValue("waNumber") || "6283840111380";
  AppState.settings.bendahara = getValue("bendahara") || "Luna & Siva";
  AppState.settings.ketua = getValue("ketua") || "Agung Ubaidillah";

  if (saveSettings()) {
    showToast("Pengaturan umum disimpan", "success");

    // Update UI
    document.querySelector(".brand-text h1").textContent =
      AppState.settings.orgName;
  }
}

function saveFinanceSettings(e) {
  e.preventDefault();

  AppState.settings.weeklyFee = getValue("weeklyFee", "int") || 2000;
  AppState.settings.arrearsLimit = getValue("arrearsLimit", "int") || 4;
  AppState.settings.autoArchive =
    document.getElementById("autoArchive")?.checked || true;

  if (saveSettings()) {
    showToast("Pengaturan keuangan disimpan", "success");

    // Update UI
    const infoBadge = document.querySelector(".info-badge span");
    if (infoBadge) {
      infoBadge.textContent = `Kas Wajib: Rp ${formatCurrency(AppState.settings.weeklyFee)}/minggu`;
    }
  }
}

function saveMembersSettings(e) {
  e.preventDefault();

  if (saveSettings()) {
    showToast("Pengaturan anggota disimpan", "success");

    // Refresh division filters
    initDivisionFilters();
  }
}

function addTag(container, text, type) {
  const tag = document.createElement("div");
  tag.className = "tag";
  tag.innerHTML = `
        <span>${escapeHtml(text)}</span>
        <button type="button" class="tag-remove" onclick="removeTag(this, '${type}')">×</button>
    `;
  container.appendChild(tag);
}

function addTagInput(container, type) {
  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "Tambah baru...";
  input.setAttribute(
    "aria-label",
    `Tambah ${type === "divisions" ? "divisi" : "kategori"} baru`,
  );

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      const val = this.value.trim();

      if (val) {
        // Check for duplicates
        const exists = [...container.querySelectorAll(".tag span")].some(
          (s) => s.textContent === val,
        );

        if (exists) {
          showToast("Item sudah ada", "warning");
          return;
        }

        addTag(container, val, type);
        this.value = "";
        updateTagsSetting(container, type);
      }
    }
  });

  container.appendChild(input);
}

function removeTag(btn, type) {
  const tag = btn.closest(".tag");
  if (tag) {
    tag.style.animation = "fadeOut 0.3s";
    setTimeout(() => {
      tag.remove();
      updateTagsSetting(btn.closest(".tags-container"), type);
    }, 250);
  }
}

function updateTagsSetting(container, type) {
  const values = [...container.querySelectorAll(".tag span")].map(
    (s) => s.textContent,
  );

  if (type === "divisions") {
    AppState.settings.divisions = values;
  } else if (type === "categories") {
    AppState.settings.expenseCategories = values;
  }

  saveSettings();
}

// ========== BACKUP & RESET ULTIMATE ==========
function exportData() {
  showLoading(true);

  try {
    const data = {
      version: CONFIG.VERSION,
      exported: new Date().toISOString(),
      members: AppState.members,
      payments: AppState.payments,
      expenses: AppState.expenses,
      archives: AppState.archives,
      settings: AppState.settings,
      stats: {
        totalMembers: AppState.members.length,
        totalPayments: AppState.payments.length,
        totalExpenses: AppState.expenses.length,
        totalArchives: AppState.archives.length,
        totalIncome: AppState.payments.reduce((s, p) => s + p.amount, 0),
        totalExpense: AppState.expenses.reduce((s, e) => s + e.amount, 0),
      },
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `backup_${AppState.settings.orgName}_${new Date().toISOString().split("T")[0]}.json`;
    a.click();

    URL.revokeObjectURL(url);
    showToast("Backup berhasil diekspor", "success");
  } catch (error) {
    console.error("Export error:", error);
    showToast("Gagal mengekspor data", "error");
  } finally {
    showLoading(false);
  }
}

function exportBackup() {
  exportData();
}

function importData() {
  document.getElementById("importFile")?.click();
}

function handleFileImport(e) {
  const file = e.target.files[0];
  if (!file) return;

  showLoading(true);

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const data = JSON.parse(e.target.result);

      // Validate data structure
      if (!data.members || !data.payments || !data.expenses) {
        throw new Error("Format file tidak valid");
      }

      confirmDelete("import", null, () => {
        AppState.members = data.members || [];
        AppState.payments = data.payments || [];
        AppState.expenses = data.expenses || [];
        AppState.archives = data.archives || [];

        if (data.settings) {
          Object.assign(AppState.settings, data.settings);
          saveSettings();
        }

        validateData();

        if (saveData()) {
          updateAllViews();
          showToast("Data berhasil diimpor", "success");
          closeConfirmModal();
        }
      });
    } catch (error) {
      console.error("Import error:", error);
      showToast("Format file tidak valid", "error");
    } finally {
      showLoading(false);
    }
  };

  reader.readAsText(file);
  e.target.value = "";
}

function resetData() {
  confirmDelete("reset", null, () => {
    showLoading(true);

    try {
      // Clear all data
      AppState.members = [];
      AppState.payments = [];
      AppState.expenses = [];
      AppState.archives = [];

      // Reset settings to defaults
      AppState.settings = {
        orgName: "IRMANUFA",
        waNumber: "6283840111380",
        bendahara: "Luna & Siva",
        ketua: "Agung Ubaidillah",
        weeklyFee: 2000,
        arrearsLimit: 4,
        autoArchive: true,
        divisions: [...CONFIG.DEFAULT_DIVISIONS],
        expenseCategories: [...CONFIG.DEFAULT_CATEGORIES],
      };

      saveSettings();
      saveData(false);

      showToast("Semua data telah direset", "info");

      setTimeout(() => {
        location.reload();
      }, 1500);
    } catch (error) {
      console.error("Reset error:", error);
      showToast("Gagal mereset data", "error");
    } finally {
      showLoading(false);
      closeConfirmModal();
    }
  });
}

// ========== CONFIRM MODAL ULTIMATE ==========
function confirmDelete(type, id, callback) {
  const modal = document.getElementById("confirmModal");
  const message = document.getElementById("confirmMessage");

  let msg = "";
  let btnText = "Hapus";

  switch (type) {
    case "member":
      msg =
        "Yakin ingin menghapus anggota ini? Semua transaksinya juga akan dihapus.";
      btnText = "Hapus Anggota";
      break;
    case "transaction":
      msg = "Yakin ingin menghapus transaksi ini?";
      btnText = "Hapus Transaksi";
      break;
    case "import":
      msg = "Import data akan mengganti semua data yang ada. Lanjutkan?";
      btnText = "Import Data";
      break;
    case "reset":
      msg = "⚠️ RESET DATA! Semua data akan dihapus permanen. Lanjutkan?";
      btnText = "Reset Semua";
      break;
    default:
      msg = "Yakin ingin melanjutkan?";
      btnText = "Konfirmasi";
  }

  message.textContent = msg;
  modal?.classList.add("active");

  const confirmBtn = document.getElementById("confirmActionBtn");
  confirmBtn.textContent = btnText;

  confirmBtn.onclick = function () {
    if (type === "member" && id) {
      deleteMember(id);
    } else if (type === "transaction" && id) {
      deleteTransaction(id);
    } else if (callback) {
      callback();
    }
    closeConfirmModal();
  };
}

function closeConfirmModal() {
  const modal = document.getElementById("confirmModal");
  if (modal) {
    modal.style.animation = "fadeOut 0.3s";
    setTimeout(() => {
      modal.classList.remove("active");
      modal.style.animation = "";
    }, 250);
  }
}

function deleteMember(id) {
  const index = AppState.members.findIndex((m) => m.id === id);
  if (index === -1) return;

  const name = AppState.members[index].name;

  // Remove member and related payments
  AppState.members.splice(index, 1);
  AppState.payments = AppState.payments.filter((p) => p.memberId !== id);

  if (saveData()) {
    showToast(`Anggota ${name} dihapus`, "success");
    updateAllViews();
  }
}

function deleteTransaction(id) {
  let deleted = false;

  // Check payments
  const pIndex = AppState.payments.findIndex((p) => p.id === id);
  if (pIndex !== -1) {
    const payment = AppState.payments[pIndex];

    // Update member stats
    const member = AppState.members.find((m) => m.id === payment.memberId);
    if (member) {
      member.totalPaid = Math.max(0, (member.totalPaid || 0) - payment.amount);
      member.paymentCount = Math.max(0, (member.paymentCount || 0) - 1);

      // Update last payment
      const memberPayments = AppState.payments.filter(
        (p) => p.memberId === member.id && p.id !== id,
      );
      member.lastPayment = memberPayments.length
        ? memberPayments.sort((a, b) => new Date(b.date) - new Date(a.date))[0]
            .date
        : null;
    }

    AppState.payments.splice(pIndex, 1);
    showToast("Transaksi pembayaran dihapus", "success");
    deleted = true;
  }

  // Check expenses
  const eIndex = AppState.expenses.findIndex((e) => e.id === id);
  if (eIndex !== -1) {
    AppState.expenses.splice(eIndex, 1);
    showToast("Transaksi pengeluaran dihapus", "success");
    deleted = true;
  }

  if (deleted && saveData()) {
    updateAllViews();
  }
}

// ========== OBSERVER PATTERN ==========
function addObserver(callback) {
  AppState.observers.push(callback);
}

function removeObserver(callback) {
  const index = AppState.observers.indexOf(callback);
  if (index > -1) {
    AppState.observers.splice(index, 1);
  }
}

function notifyObservers(event) {
  AppState.observers.forEach((callback) => {
    try {
      callback(event);
    } catch (error) {
      console.error("Observer error:", error);
    }
  });
}

// ========== UTILITIES ULTIMATE ==========
function refreshData() {
  showToast("Memperbarui data...", "info");
  updateAllViews();
  setTimeout(() => showToast("Data diperbarui", "success"), 500);
}

function updateAllViews() {
  showLoading(true);

  requestAnimationFrame(() => {
    updateDashboard();
    updateMembersGrid();
    updateFilterCounts();
    updateAnggotaGrid();
    updateExpenseList();
    updateTransactionsTable();
    updateArchiveList();
    initDivisionFilters();

    showLoading(false);
  });
}

function formatCurrency(amount) {
  if (!amount && amount !== 0) return "Rp 0";

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(date) {
  if (!date) return "-";

  try {
    return new Date(date).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return date;
  }
}

function generateId(prefix = "") {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${prefix}${timestamp}${random}`.toUpperCase();
}

function getMonthName(month) {
  const months = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  return months[month - 1] || "";
}

function escapeHtml(text) {
  if (!text) return "";

  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function setValue(id, value) {
  const el = document.getElementById(id);
  if (el) el.value = value;
}

function getValue(id, type = "string") {
  const el = document.getElementById(id);
  if (!el) return type === "int" ? 0 : "";

  if (type === "int") {
    const val = parseInt(el.value);
    return isNaN(val) ? 0 : val;
  }

  if (type === "float") {
    const val = parseFloat(el.value);
    return isNaN(val) ? 0 : val;
  }

  return el.value;
}

function showLoading(show) {
  AppState.isLoading = show;

  if (show) {
    document.body.classList.add("loading");
  } else {
    document.body.classList.remove("loading");
  }
}

function showToast(
  message,
  type = "success",
  duration = CONFIG.TOAST_DURATION,
) {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;

  const icons = {
    success: "check-circle",
    error: "exclamation-circle",
    warning: "exclamation-triangle",
    info: "info-circle",
  };

  toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas fa-${icons[type] || "info-circle"}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-title">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;

  container.appendChild(toast);

  // Trigger reflow for animation
  toast.offsetHeight;

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";

    setTimeout(() => {
      if (toast.parentNode === container) {
        container.removeChild(toast);
      }
    }, 300);
  }, duration);
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function throttle(func, limit) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

function playSound(type) {
  // Optional: Add sound effects
  // This is disabled by default
  return;
}

// ========== EXPORT GLOBAL ULTIMATE ==========
window.navigateTo = navigateTo;
window.refreshData = refreshData;
window.exportData = exportData;
window.exportBackup = exportBackup;
window.importData = importData;
window.handleFileImport = handleFileImport;
window.resetData = resetData;
window.searchMembers = searchMembers;
window.filterMembers = filterMembers;
window.selectMember = selectMember;
window.setAmount = setAmount;
window.processPayment = processPayment;
window.closePaymentForm = closePaymentForm;
window.addExpense = addExpense;
window.filterExpenses = filterExpenses;
window.searchAnggota = searchAnggota;
window.filterDivision = filterDivision;
window.showAddMemberModal = showAddMemberModal;
window.editMember = editMember;
window.saveMember = saveMember;
window.closeMemberModal = closeMemberModal;
window.confirmDelete = confirmDelete;
window.closeConfirmModal = closeConfirmModal;
window.filterTransactions = filterTransactions;
window.generateReport = generateReport;
window.generatePDF = generatePDF;
window.sendWAReport = sendWAReport;
window.archiveCurrentMonth = archiveCurrentMonth;
window.filterArchives = filterArchives;
window.switchTab = switchTab;
window.saveGeneralSettings = saveGeneralSettings;
window.saveFinanceSettings = saveFinanceSettings;
window.saveMembersSettings = saveMembersSettings;
window.addTag = addTag;
window.removeTag = removeTag;
window.updateChart = updateChart;

// Initialize on load
console.log(
  `✅ ${CONFIG.APP_NAME} v${CONFIG.VERSION} Ultimate Edition Loaded!`,
);
