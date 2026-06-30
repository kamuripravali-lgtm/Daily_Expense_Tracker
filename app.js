// Category Metadata: Colors and Lucide Icons
const CATEGORIES = {
  Food: { icon: 'pizza', color: 'var(--cat-food)' },
  Shopping: { icon: 'shopping-bag', color: 'var(--cat-shopping)' },
  Travel: { icon: 'car', color: 'var(--cat-travel)' },
  Entertainment: { icon: 'clapperboard', color: 'var(--cat-entertainment)' },
  Utilities: { icon: 'lightbulb', color: 'var(--cat-utilities)' },
  Health: { icon: 'activity', color: 'var(--cat-health)' },
  Others: { icon: 'folder', color: 'var(--cat-others)' }
};

// Application State
let expenses = [];
let monthlyBudget = 1000;

// DOM Elements
const expenseForm = document.getElementById('expenseForm');
const amountInput = document.getElementById('amount');
const categorySelect = document.getElementById('category');
const descriptionInput = document.getElementById('description');
const dateInput = document.getElementById('date');
const expenseList = document.getElementById('expenseList');
const emptyState = document.getElementById('emptyState');

// Custom Dropdown DOM Elements
const dropdownTrigger = document.getElementById('dropdownTrigger');
const dropdownOptionsList = document.getElementById('dropdownOptionsList');
const dropdownTriggerText = document.getElementById('dropdownTriggerText');
const dropdownOptions = document.querySelectorAll('.dropdown-option');

// Stats DOM Elements
const totalSpentEl = document.getElementById('totalSpent');
const transactionCountEl = document.getElementById('transactionCount');
const transactionSubtextEl = document.getElementById('transactionSubtext');
const topCategoryEl = document.getElementById('topCategory');
const topCategoryAmountEl = document.getElementById('topCategoryAmount');
const monthlyBudgetValEl = document.getElementById('monthlyBudgetVal');
const budgetProgressBar = document.getElementById('budgetProgressBar');
const budgetRemainingText = document.getElementById('budgetRemainingText');
const trendTextEl = document.getElementById('trendText');

// Budget Editing DOM Elements
const editBudgetBtn = document.getElementById('editBudgetBtn');
const budgetOverlay = document.getElementById('budgetOverlay');
const newBudgetInput = document.getElementById('newBudgetInput');
const saveBudgetBtn = document.getElementById('saveBudgetBtn');
const cancelBudgetBtn = document.getElementById('cancelBudgetBtn');

// Filter & Search DOM Elements
const searchBar = document.getElementById('searchBar');
const filterCategory = document.getElementById('filterCategory');

// Chart DOM Elements
const donutChart = document.getElementById('donutChart');
const chartCenterVal = document.getElementById('chartCenterVal');
const chartLegend = document.getElementById('chartLegend');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  // Load data from localStorage
  const savedExpenses = localStorage.getItem('finflow_expenses');
  const savedBudget = localStorage.getItem('finflow_budget');

  if (savedExpenses) {
    expenses = JSON.parse(savedExpenses);
  }
  if (savedBudget) {
    monthlyBudget = parseFloat(savedBudget);
  }

  // Set current date in header
  const options = { month: 'long', day: 'numeric', year: 'numeric' };
  document.getElementById('currentDate').textContent = new Date().toLocaleDateString('en-US', options);

  // Set default date picker to today (in local timezone YYYY-MM-DD)
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  dateInput.value = `${yyyy}-${mm}-${dd}`;

  // Add Event Listeners
  expenseForm.addEventListener('submit', handleAddExpense);
  editBudgetBtn.addEventListener('click', showBudgetOverlay);
  saveBudgetBtn.addEventListener('click', saveBudget);
  cancelBudgetBtn.addEventListener('click', hideBudgetOverlay);
  
  // Custom Dropdown Event Listeners
  dropdownTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdownTrigger.classList.toggle('active');
    dropdownOptionsList.classList.toggle('show');
  });

  dropdownOptions.forEach(option => {
    option.addEventListener('click', (e) => {
      e.stopPropagation();
      const val = option.getAttribute('data-value');
      categorySelect.value = val;
      dropdownTriggerText.innerHTML = option.innerHTML;
      dropdownOptions.forEach(opt => opt.classList.remove('selected'));
      option.classList.add('selected');
      dropdownTrigger.classList.remove('active');
      dropdownOptionsList.classList.remove('show');
    });
  });

  document.addEventListener('click', () => {
    dropdownTrigger.classList.remove('active');
    dropdownOptionsList.classList.remove('show');
  });
  
  // Real-time Filtering
  searchBar.addEventListener('input', renderFilteredList);
  filterCategory.addEventListener('change', renderFilteredList);

  // Render everything initial
  updateDashboard();
  renderFilteredList();
});

// Format Currency Utility
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

// Add Expense Handler
function handleAddExpense(e) {
  e.preventDefault();

  const amount = parseFloat(amountInput.value);
  const category = categorySelect.value;
  const description = descriptionInput.value.trim();
  const dateValue = dateInput.value;

  if (isNaN(amount) || amount <= 0 || !category || !description || !dateValue) return;

  const newExpense = {
    id: Date.now().toString(),
    amount,
    category,
    description,
    date: dateValue
  };

  // Add to start of list (newest first)
  expenses.unshift(newExpense);
  saveExpensesToStorage();

  // Reset form fields (keeping date as current)
  amountInput.value = '';
  categorySelect.value = '';
  dropdownTriggerText.textContent = 'Select category';
  dropdownOptions.forEach(opt => opt.classList.remove('selected'));
  descriptionInput.value = '';

  // Update UI
  updateDashboard();
  renderFilteredList();
  
  // Smooth scroll to top of list if not already there
  expenseList.scrollTop = 0;
}

// Delete Expense Handler with animation
function deleteExpense(id) {
  const itemEl = document.querySelector(`[data-id="${id}"]`);
  if (!itemEl) return;

  // Add exit animation class
  itemEl.classList.add('deleting');

  // Wait for the animation to finish before mutating state & re-rendering
  itemEl.addEventListener('animationend', () => {
    expenses = expenses.filter(exp => exp.id !== id);
    saveExpensesToStorage();
    updateDashboard();
    renderFilteredList();
  });
}

// Save to LocalStorage
function saveExpensesToStorage() {
  localStorage.setItem('finflow_expenses', JSON.stringify(expenses));
}

// Budget Overlay Controls
function showBudgetOverlay() {
  newBudgetInput.value = monthlyBudget;
  budgetOverlay.classList.add('active');
  newBudgetInput.focus();
}

function hideBudgetOverlay() {
  budgetOverlay.classList.remove('active');
}

function saveBudget() {
  const value = parseFloat(newBudgetInput.value);
  if (value && value > 0) {
    monthlyBudget = value;
    localStorage.setItem('finflow_budget', monthlyBudget.toString());
    updateDashboard();
    hideBudgetOverlay();
  }
}

// Update Dashboard Cards and SVG Charts
function updateDashboard() {
  const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const count = expenses.length;

  // 1. Total Spent
  totalSpentEl.textContent = formatCurrency(total);
  if (count > 0) {
    const avg = total / count;
    trendTextEl.innerHTML = `<i data-lucide="info" class="trend-icon"></i> Avg. ${formatCurrency(avg)} / item`;
  } else {
    trendTextEl.innerHTML = `<i data-lucide="info" class="trend-icon"></i> Start logging to see details`;
  }

  // 2. Transaction Count
  transactionCountEl.textContent = count;
  transactionSubtextEl.textContent = count === 1 ? '1 transaction total' : `${count} transactions total`;

  // 3. Top Category Calculation
  const catSums = {};
  expenses.forEach(exp => {
    catSums[exp.category] = (catSums[exp.category] || 0) + exp.amount;
  });

  let topCat = 'None';
  let topAmt = 0;
  Object.keys(catSums).forEach(cat => {
    if (catSums[cat] > topAmt) {
      topAmt = catSums[cat];
      topCat = cat;
    }
  });

  if (topCat !== 'None') {
    // Add emoji matching the category
    const catLabels = {
      Food: '🍕 Food',
      Shopping: '🛍️ Shopping',
      Travel: '🚗 Travel',
      Entertainment: '🎬 Entertainment',
      Utilities: '💡 Utilities',
      Health: '🏥 Health',
      Others: '📁 Others'
    };
    topCategoryEl.textContent = catLabels[topCat] || topCat;
    topCategoryAmountEl.textContent = `${formatCurrency(topAmt)} spent`;
  } else {
    topCategoryEl.textContent = 'None';
    topCategoryAmountEl.textContent = '$0.00 spent';
  }

  // 4. Budget Card Calculations
  monthlyBudgetValEl.textContent = formatCurrency(monthlyBudget);
  const percent = Math.min((total / monthlyBudget) * 100, 100);
  budgetProgressBar.style.width = `${percent}%`;

  // Dynamic progress bar styling
  budgetProgressBar.className = 'budget-progress-bar';
  if (percent >= 100) {
    budgetProgressBar.classList.add('danger');
  } else if (percent >= 80) {
    budgetProgressBar.classList.add('warning');
  }

  const remaining = monthlyBudget - total;
  if (remaining < 0) {
    budgetRemainingText.textContent = `${formatCurrency(Math.abs(remaining))} over budget`;
    budgetRemainingText.style.color = 'var(--danger)';
  } else {
    const remainPercent = Math.round((remaining / monthlyBudget) * 100);
    budgetRemainingText.textContent = `${remainPercent}% remaining (${formatCurrency(remaining)})`;
    budgetRemainingText.style.color = 'var(--text-muted)';
  }

  // 5. Update Donut Chart
  renderChart(total, catSums);

  // Initialize Lucide Icons for dynamic content
  lucide.createIcons();
}

// Generate the SVG Donut Chart dynamically
function renderChart(totalSpent, categorySums) {
  // Clear any existing segment elements
  const segments = donutChart.querySelectorAll('.chart-segment');
  segments.forEach(seg => seg.remove());
  
  chartCenterVal.textContent = formatCurrency(totalSpent);
  chartLegend.innerHTML = '';

  if (totalSpent === 0) {
    // Show empty legend helper
    chartLegend.innerHTML = `
      <div class="legend-item" style="justify-content: center; color: var(--text-muted);">
        <span>No spendings to analyze</span>
      </div>
    `;
    return;
  }

  // Sort categories by expenditure size
  const sortedCategories = Object.keys(categorySums)
    .map(cat => ({
      name: cat,
      amount: categorySums[cat],
      percentage: (categorySums[cat] / totalSpent) * 100
    }))
    .sort((a, b) => b.amount - a.amount);

  const r = 70;
  const circumference = 2 * Math.PI * r; // ~439.82
  let cumulativePercent = 0;

  sortedCategories.forEach(item => {
    const catMeta = CATEGORIES[item.name] || { color: '#6b7280' };
    
    // 1. Create SVG Donut segment
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('class', 'chart-segment');
    circle.setAttribute('cx', '100');
    circle.setAttribute('cy', '100');
    circle.setAttribute('r', r.toString());
    circle.setAttribute('stroke', catMeta.color);
    circle.setAttribute('stroke-width', '14');
    circle.setAttribute('fill', 'transparent');
    
    // Dash calculations
    const strokeDash = (item.percentage / 100) * circumference;
    circle.setAttribute('stroke-dasharray', `${strokeDash} ${circumference}`);
    
    // Shift clockwise based on cumulative percentages
    const strokeOffset = -(cumulativePercent / 100) * circumference;
    circle.setAttribute('stroke-dashoffset', strokeOffset.toString());
    
    // Append segments under the center text elements
    donutChart.insertBefore(circle, donutChart.firstChild);
    
    cumulativePercent += item.percentage;

    // 2. Add Legend Item
    const legendRow = document.createElement('div');
    legendRow.className = 'legend-item';
    legendRow.innerHTML = `
      <div class="legend-color-label">
        <span class="legend-dot" style="background-color: ${catMeta.color}"></span>
        <span>${item.name} <span style="font-size: 0.7rem; color: var(--text-muted)">(${Math.round(item.percentage)}%)</span></span>
      </div>
      <span class="legend-val">${formatCurrency(item.amount)}</span>
    `;
    chartLegend.appendChild(legendRow);
  });
}

// Render filtered list items in the log history
function renderFilteredList() {
  const query = searchBar.value.toLowerCase().trim();
  const filterCat = filterCategory.value;

  const filtered = expenses.filter(exp => {
    const matchesSearch = exp.description.toLowerCase().includes(query);
    const matchesCategory = filterCat === 'All' || exp.category === filterCat;
    return matchesSearch && matchesCategory;
  });

  // Toggle empty state graphic
  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    expenseList.innerHTML = '';
  } else {
    emptyState.classList.add('hidden');
    
    // Create HTML fragments for optimization
    expenseList.innerHTML = filtered.map(exp => {
      const catMeta = CATEGORIES[exp.category] || { icon: 'folder', color: 'var(--cat-others)' };
      
      // Formatting list Date nicely
      const formattedDate = new Date(exp.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC' // Keep date exact to date picker value without timezone shifts
      });

      return `
        <li class="expense-item" data-id="${exp.id}">
          <div class="item-left">
            <div class="item-icon-wrapper" style="background-color: ${catMeta.color}15; color: ${catMeta.color}">
              <i data-lucide="${catMeta.icon}"></i>
            </div>
            <div class="item-details">
              <div class="item-desc">${escapeHtml(exp.description)}</div>
              <span class="item-category-tag" style="color: ${catMeta.color}">${exp.category}</span>
            </div>
          </div>
          <div class="item-right">
            <div class="item-meta">
              <div class="item-amount">${formatCurrency(exp.amount)}</div>
              <div class="item-date">${formattedDate}</div>
            </div>
            <button class="delete-item-btn" onclick="deleteExpense('${exp.id}')" title="Delete entry">
              <i data-lucide="trash-2"></i>
            </button>
          </div>
        </li>
      `;
    }).join('');
  }

  // Render Lucide icons for new list items
  lucide.createIcons();
}

// Simple HTML escaping helper for security
function escapeHtml(str) {
  return str.replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
}
