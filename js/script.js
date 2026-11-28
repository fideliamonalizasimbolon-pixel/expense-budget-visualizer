/* ==========================================================
   Expense & Budget Visualizer
   Vanilla JS + Chart.js | Data stored in Local Storage
   ========================================================== */

// ----- Storage keys -----
const KEY_TRANSACTIONS = "ebv_transactions";
const KEY_CATEGORIES = "ebv_custom_categories";
const KEY_THEME = "ebv_theme";

// ----- Default categories & colors -----
const DEFAULT_CATEGORIES = ["Food", "Transport", "Fun"];
const COLOR_PALETTE = [
  "#f97316", "#3b82f6", "#ec4899", "#10b981",
  "#8b5cf6", "#eab308", "#14b8a6", "#ef4444",
  "#64748b", "#84cc16"
];

// ----- State -----
let transactions = loadFromStorage(KEY_TRANSACTIONS, []);
let customCategories = loadFromStorage(KEY_CATEGORIES, []);
let chart = null;

// ----- DOM references -----
const form = document.getElementById("transaction-form");
const nameInput = document.getElementById("item-name");
const amountInput = document.getElementById("amount");
const categorySelect = document.getElementById("category");
const formError = document.getElementById("form-error");
const balanceEl = document.getElementById("total-balance");
const listEl = document.getElementById("transaction-list");
const listEmpty = document.getElementById("list-empty");
const sortSelect = document.getElementById("sort-select");
const chartCanvas = document.getElementById("spending-chart");
const chartEmpty = document.getElementById("chart-empty");
const newCategoryInput = document.getElementById("new-category");
const addCategoryBtn = document.getElementById("add-category-btn");
const categoryError = document.getElementById("category-error");
const themeToggle = document.getElementById("theme-toggle");

// ==========================================================
// Storage helpers
// ==========================================================
function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("Could not save to Local Storage:", err);
  }
}

// ==========================================================
// Helpers
// ==========================================================
function getAllCategories() {
  return [...DEFAULT_CATEGORIES, ...customCategories];
}

function getCategoryColor(category) {
  const index = getAllCategories().indexOf(category);
  return COLOR_PALETTE[(index >= 0 ? index : 0) % COLOR_PALETTE.length];
}

function formatCurrency(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value).replace(/\u00a0/g, " ");
}

// ==========================================================
// Category dropdown
// ==========================================================
function renderCategoryOptions() {
  const current = categorySelect.value;
  categorySelect.innerHTML = '<option value="">Select category</option>';

  getAllCategories().forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categorySelect.appendChild(option);
  });

  if (getAllCategories().includes(current)) categorySelect.value = current;
}

function addCustomCategory() {
  const value = newCategoryInput.value.trim();
  categoryError.textContent = "";

  if (!value) {
    categoryError.textContent = "Please enter a category name.";
    return;
  }

  const exists = getAllCategories().some((c) => c.toLowerCase() === value.toLowerCase());
  if (exists) {
    categoryError.textContent = "That category already exists.";
    return;
  }

  customCategories.push(value);
  saveToStorage(KEY_CATEGORIES, customCategories);
  renderCategoryOptions();
  categorySelect.value = value;
  newCategoryInput.value = "";
}

// ==========================================================
// Transactions
// ==========================================================
function addTransaction(event) {
  event.preventDefault();

  const name = nameInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const category = categorySelect.value;

  // Validate that all fields are filled
  if (!name || !amountInput.value || !category) {
    formError.textContent = "Please fill in all fields.";
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    formError.textContent = "Amount must be a number greater than 0.";
    return;
  }

  formError.textContent = "";

  transactions.push({
    id: Date.now(),
    name,
    amount,
    category
  });

  saveToStorage(KEY_TRANSACTIONS, transactions);
  form.reset();
  render();
}

function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  saveToStorage(KEY_TRANSACTIONS, transactions);
  render();
}

function getSortedTransactions() {
  const list = [...transactions];
  switch (sortSelect.value) {
    case "amount-desc":
      return list.sort((a, b) => b.amount - a.amount);
    case "amount-asc":
      return list.sort((a, b) => a.amount - b.amount);
    case "category":
      return list.sort((a, b) => a.category.localeCompare(b.category));
    default:
      return list.sort((a, b) => b.id - a.id); // newest first
  }
}

// ==========================================================
// Rendering
// ==========================================================
function renderBalance() {
  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
  balanceEl.textContent = formatCurrency(total);
}

function renderList() {
  listEl.innerHTML = "";
  const sorted = getSortedTransactions();

  listEmpty.classList.toggle("hidden", sorted.length > 0);

  sorted.forEach((t) => {
    const li = document.createElement("li");
    li.className = "transaction-item";

    const info = document.createElement("div");
    info.className = "item-info";

    const nameEl = document.createElement("div");
    nameEl.className = "item-name";
    nameEl.textContent = t.name;

    const badge = document.createElement("span");
    badge.className = "item-category";
    badge.textContent = t.category;
    badge.style.background = getCategoryColor(t.category);

    info.append(nameEl, badge);

    const right = document.createElement("div");
    right.className = "item-right";

    const amountEl = document.createElement("span");
    amountEl.className = "item-amount";
    amountEl.textContent = formatCurrency(t.amount);

    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.type = "button";
    delBtn.setAttribute("aria-label", "Delete " + t.name);
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", () => deleteTransaction(t.id));

    right.append(amountEl, delBtn);
    li.append(info, right);
    listEl.appendChild(li);
  });
}

function getChartTextColor() {
  return getComputedStyle(document.documentElement).getPropertyValue("--text").trim();
}

function renderChart() {
  // Sum spending per category
  const totals = {};
  transactions.forEach((t) => {
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  });

  const labels = Object.keys(totals);
  const data = labels.map((l) => totals[l]);
  const colors = labels.map(getCategoryColor);
  const hasData = labels.length > 0;

  chartCanvas.classList.toggle("hidden", !hasData);
  chartEmpty.classList.toggle("hidden", hasData);

  if (typeof Chart === "undefined") return; // Chart.js failed to load (offline)

  if (!hasData) {
    if (chart) { chart.destroy(); chart = null; }
    return;
  }

  if (chart) {
    chart.data.labels = labels;
    chart.data.datasets[0].data = data;
    chart.data.datasets[0].backgroundColor = colors;
    chart.options.plugins.legend.labels.color = getChartTextColor();
    chart.update();
    return;
  }

  chart = new Chart(chartCanvas, {
    type: "pie",
    data: {
      labels,
      datasets: [{ data, backgroundColor: colors, borderWidth: 2, borderColor: "transparent" }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: getChartTextColor(), padding: 14 }
        },
        tooltip: {
          callbacks: {
            label: (ctx) => " " + ctx.label + ": " + formatCurrency(ctx.parsed)
          }
        }
      }
    }
  });
}

function render() {
  renderBalance();
  renderList();
  renderChart();
}

// ==========================================================
// Dark / light mode
// ==========================================================
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
  saveToStorage(KEY_THEME, theme);
  if (chart) {
    chart.options.plugins.legend.labels.color = getChartTextColor();
    chart.update();
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
}

function initTheme() {
  const saved = loadFromStorage(KEY_THEME, null);
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));
}

// ==========================================================
// Init
// ==========================================================
form.addEventListener("submit", addTransaction);
addCategoryBtn.addEventListener("click", addCustomCategory);
newCategoryInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); addCustomCategory(); }
});
sortSelect.addEventListener("change", renderList);
themeToggle.addEventListener("click", toggleTheme);

renderCategoryOptions();
initTheme();
render();
