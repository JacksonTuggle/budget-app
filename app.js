const storageKey = 'budgetboard:transactions';

const transactionTypes = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
  { value: 'savings', label: 'Savings' },
];

const expenseCategories = [
  'Food',
  'Rent',
  'Utilities',
  'Transport',
  'Shopping',
  'Health',
  'Entertainment',
  'Education',
  'Travel',
  'Other',
];

const incomeCategories = ['Salary', 'Freelance', 'Investments', 'Gift', 'Other'];

const savingsCategories = ['Emergency Fund', 'Retirement', 'Vacation', 'Home', 'Education', 'Other'];

const categoriesByType = {
  expense: expenseCategories,
  income: incomeCategories,
  savings: savingsCategories,
};

const allCategories = Array.from(new Set([...expenseCategories, ...incomeCategories, ...savingsCategories]));

const categoryColors = {
  Food: '#0f8b8d',
  Rent: '#d1495b',
  Utilities: '#edae49',
  Transport: '#457b9d',
  Shopping: '#7b5ea7',
  Health: '#2a9d8f',
  Entertainment: '#f77f00',
  Education: '#3d405b',
  Travel: '#80b918',
  Salary: '#118ab2',
  Freelance: '#06d6a0',
  Investments: '#9b5de5',
  Gift: '#ef476f',
  'Emergency Fund': '#2a9d8f',
  Retirement: '#4d908e',
  Vacation: '#f4a261',
  Home: '#577590',
  Other: '#6c757d',
};

const state = {
  transactions: loadTransactions(),
  editingId: null,
  filters: {
    type: 'all',
    category: 'all',
    query: '',
  },
};

const elements = {
  statGrid: document.querySelector('#statGrid'),
  expenseChart: document.querySelector('#expenseChart'),
  chartTotal: document.querySelector('#chartTotal'),
  chartLegend: document.querySelector('#chartLegend'),
  transactionForm: document.querySelector('#transactionForm'),
  formTitle: document.querySelector('#form-title'),
  typeControls: document.querySelector('#typeControls'),
  description: document.querySelector('#description'),
  amount: document.querySelector('#amount'),
  date: document.querySelector('#date'),
  category: document.querySelector('#category'),
  otherDescriptionField: document.querySelector('#otherDescriptionField'),
  otherDescription: document.querySelector('#otherDescription'),
  formError: document.querySelector('#formError'),
  submitButton: document.querySelector('#submitButton'),
  cancelEditButton: document.querySelector('#cancelEditButton'),
  filterTypeControls: document.querySelector('#filterTypeControls'),
  filterCategory: document.querySelector('#filterCategory'),
  filterSearch: document.querySelector('#filterSearch'),
  transactionCount: document.querySelector('#transactionCount'),
  transactionList: document.querySelector('#transactionList'),
};

function dateDaysAgo(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return toIsoDate(date);
}

function todayIso() {
  return toIsoDate(new Date());
}

function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}

function createStarterTransactions() {
  const timestamp = new Date().toISOString();

  return [
    {
      id: 'starter-1',
      type: 'income',
      category: 'Salary',
      description: 'Monthly paycheck',
      otherDescription: '',
      amount: 4200,
      date: dateDaysAgo(3),
      createdAt: timestamp,
    },
    {
      id: 'starter-2',
      type: 'expense',
      category: 'Rent',
      description: 'Apartment rent',
      otherDescription: '',
      amount: 1425,
      date: dateDaysAgo(2),
      createdAt: timestamp,
    },
    {
      id: 'starter-3',
      type: 'expense',
      category: 'Food',
      description: 'Groceries',
      otherDescription: '',
      amount: 116.48,
      date: dateDaysAgo(1),
      createdAt: timestamp,
    },
    {
      id: 'starter-4',
      type: 'expense',
      category: 'Transport',
      description: 'Transit pass',
      otherDescription: '',
      amount: 72,
      date: todayIso(),
      createdAt: timestamp,
    },
    {
      id: 'starter-5',
      type: 'savings',
      category: 'Emergency Fund',
      description: 'Emergency fund deposit',
      otherDescription: '',
      amount: 300,
      date: todayIso(),
      createdAt: timestamp,
    },
  ];
}

function loadTransactions() {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : createStarterTransactions();
  } catch {
    return createStarterTransactions();
  }
}

function saveTransactions() {
  localStorage.setItem(storageKey, JSON.stringify(state.transactions));
}

function createId() {
  if (window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `transaction-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) {
    return 'No date';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`));
}

function toCurrencyNumber(value) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) / 100 : 0;
}

function getSummary() {
  return state.transactions.reduce(
    (summary, transaction) => {
      if (transaction.type === 'income') {
        summary.income += transaction.amount;
      } else if (transaction.type === 'savings') {
        summary.savings += transaction.amount;
      } else {
        summary.expenses += transaction.amount;
        summary.expenseCategories[transaction.category] =
          (summary.expenseCategories[transaction.category] || 0) + transaction.amount;
      }

      return summary;
    },
    { income: 0, expenses: 0, savings: 0, expenseCategories: {} }
  );
}

function setActiveButtons(container, activeValue) {
  container.querySelectorAll('button').forEach((button) => {
    const isActive = button.dataset.value === activeValue;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}

function renderTypeControls() {
  elements.typeControls.innerHTML = transactionTypes
    .map(
      (type) => `
        <button type="button" data-value="${type.value}" aria-pressed="false">${type.label}</button>
      `
    )
    .join('');

  elements.filterTypeControls.innerHTML = [
    { value: 'all', label: 'All' },
    ...transactionTypes,
  ]
    .map(
      (type) => `
        <button type="button" data-value="${type.value}" aria-pressed="false">${type.label}</button>
      `
    )
    .join('');
}

function renderCategoryOptions(type) {
  elements.category.innerHTML = categoriesByType[type]
    .map((category) => `<option value="${category}">${category}</option>`)
    .join('');
}

function renderFilterCategoryOptions() {
  const categories = state.filters.type === 'all' ? allCategories : categoriesByType[state.filters.type];
  elements.filterCategory.innerHTML = [
    '<option value="all">All categories</option>',
    ...categories.map((category) => `<option value="${category}">${category}</option>`),
  ].join('');
  elements.filterCategory.value = state.filters.category;
}

function renderStats() {
  const summary = getSummary();
  const available = summary.income - summary.expenses - summary.savings;
  const stats = [
    { label: 'Income', value: summary.income, tone: 'income' },
    { label: 'Expenses', value: summary.expenses, tone: 'expense' },
    { label: 'Savings', value: summary.savings, tone: 'savings' },
    { label: 'Available', value: available, tone: available >= 0 ? 'income' : 'expense' },
  ];

  elements.statGrid.innerHTML = stats
    .map(
      (stat) => `
        <article class="stat-card ${stat.tone}">
          <span class="stat-label">${stat.label}</span>
          <strong class="stat-value">${formatCurrency(stat.value)}</strong>
        </article>
      `
    )
    .join('');

  renderChart(summary.expenseCategories, summary.expenses);
}

function renderChart(categories, total) {
  elements.chartTotal.textContent = formatCurrency(total);
  elements.expenseChart.classList.toggle('is-empty', total <= 0);
  elements.expenseChart.setAttribute(
    'aria-label',
    total > 0 ? 'Expense category pie chart' : 'No expense data for chart'
  );

  const segments = Object.entries(categories)
    .map(([category, amount]) => ({
      category,
      amount,
      color: categoryColors[category] || categoryColors.Other,
    }))
    .sort((a, b) => b.amount - a.amount);

  if (!segments.length) {
    elements.expenseChart.style.background = '';
    elements.chartLegend.innerHTML = '<p class="muted-copy">No expense categories yet.</p>';
    return;
  }

  let cursor = 0;
  const gradient = segments
    .map((segment) => {
      const start = cursor;
      const end = cursor + (segment.amount / total) * 100;
      cursor = end;
      return `${segment.color} ${start}% ${end}%`;
    })
    .join(', ');

  elements.expenseChart.style.background = `conic-gradient(${gradient})`;
  elements.chartLegend.innerHTML = segments
    .map(
      (segment) => `
        <div class="legend-item">
          <span class="legend-swatch" style="background-color: ${segment.color}" aria-hidden="true"></span>
          <span>${segment.category}</span>
          <strong>${formatCurrency(segment.amount)}</strong>
        </div>
      `
    )
    .join('');
}

function getFilteredTransactions() {
  const query = state.filters.query.trim().toLowerCase();

  return state.transactions.filter((transaction) => {
    const matchesType = state.filters.type === 'all' || transaction.type === state.filters.type;
    const matchesCategory = state.filters.category === 'all' || transaction.category === state.filters.category;
    const searchableText = `${transaction.description} ${transaction.category} ${
      transaction.otherDescription || ''
    }`.toLowerCase();
    const matchesQuery = !query || searchableText.includes(query);

    return matchesType && matchesCategory && matchesQuery;
  });
}

function getSortedTransactions() {
  return [...getFilteredTransactions()].sort((a, b) => {
    const dateDifference = new Date(b.date) - new Date(a.date);
    if (dateDifference !== 0) {
      return dateDifference;
    }

    return new Date(b.createdAt) - new Date(a.createdAt);
  });
}

function getCategoryLabel(transaction) {
  if (transaction.category === 'Other' && transaction.otherDescription) {
    return `Other: ${transaction.otherDescription}`;
  }

  return transaction.category;
}

function getAmountDisplay(transaction) {
  if (transaction.type === 'income') {
    return `+${formatCurrency(transaction.amount)}`;
  }

  if (transaction.type === 'savings') {
    return `Saved ${formatCurrency(transaction.amount)}`;
  }

  return `-${formatCurrency(transaction.amount)}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function renderTransactions() {
  const transactions = getSortedTransactions();
  elements.transactionCount.textContent = `${transactions.length} shown`;

  if (!transactions.length) {
    elements.transactionList.innerHTML = `
      <div class="empty-state">
        <strong>No transactions found</strong>
        <p>Adjust the filters or add a new transaction.</p>
      </div>
    `;
    return;
  }

  elements.transactionList.innerHTML = `
    <div class="transaction-row transaction-row-header">
      <span>Transaction</span>
      <span>Category</span>
      <span>Date</span>
      <span>Amount</span>
      <span>Actions</span>
    </div>
    ${transactions
      .map(
        (transaction) => `
          <article
            class="transaction-row"
            data-id="${transaction.id}"
            data-description="${escapeHtml(transaction.description)}"
            data-type="${transaction.type}"
          >
            <div class="transaction-title-cell">
              <strong>${escapeHtml(transaction.description)}</strong>
              <span class="type-pill ${transaction.type}">${transaction.type}</span>
            </div>
            <span class="category-cell">${escapeHtml(getCategoryLabel(transaction))}</span>
            <span class="date-cell">${formatDate(transaction.date)}</span>
            <strong class="amount-cell ${transaction.type}">${getAmountDisplay(transaction)}</strong>
            <div class="action-cell">
              <button class="icon-button" type="button" data-action="edit" data-id="${transaction.id}">Edit</button>
              <button class="icon-button danger" type="button" data-action="delete" data-id="${transaction.id}">Delete</button>
            </div>
          </article>
        `
      )
      .join('')}
  `;
}

function setFormMode(transaction) {
  const isEditing = Boolean(transaction);
  const formType = transaction ? transaction.type : 'expense';

  state.editingId = transaction ? transaction.id : null;
  elements.formTitle.textContent = isEditing ? 'Edit Transaction' : 'Add Transaction';
  elements.submitButton.textContent = isEditing ? 'Update' : 'Add';
  elements.cancelEditButton.classList.toggle('hidden', !isEditing);

  setActiveButtons(elements.typeControls, formType);
  renderCategoryOptions(formType);

  elements.description.value = transaction ? transaction.description : '';
  elements.amount.value = transaction ? String(transaction.amount) : '';
  elements.date.value = transaction ? transaction.date : todayIso();
  elements.category.value = transaction ? transaction.category : categoriesByType[formType][0];
  elements.otherDescription.value = transaction ? transaction.otherDescription || '' : '';
  elements.formError.classList.add('hidden');

  toggleOtherDescription();
}

function toggleOtherDescription() {
  const isOther = elements.category.value === 'Other';
  elements.otherDescriptionField.classList.toggle('hidden', !isOther);

  if (!isOther) {
    elements.otherDescription.value = '';
  }
}

function showFormError(message) {
  elements.formError.textContent = message;
  elements.formError.classList.remove('hidden');
}

function handleSubmit(event) {
  event.preventDefault();

  const activeType = elements.typeControls.querySelector('.is-active').dataset.value;
  const amount = toCurrencyNumber(elements.amount.value);
  const description = elements.description.value.trim();
  const otherDescription = elements.category.value === 'Other' ? elements.otherDescription.value.trim() : '';

  if (!description) {
    showFormError('Add a description.');
    return;
  }

  if (amount <= 0) {
    showFormError('Enter an amount greater than zero.');
    return;
  }

  const transaction = {
    id: state.editingId || createId(),
    type: activeType,
    category: elements.category.value,
    description,
    otherDescription,
    amount,
    date: elements.date.value || todayIso(),
    createdAt: state.editingId
      ? state.transactions.find((item) => item.id === state.editingId).createdAt
      : new Date().toISOString(),
  };

  if (state.editingId) {
    state.transactions = state.transactions.map((item) => (item.id === state.editingId ? transaction : item));
  } else {
    state.transactions = [transaction, ...state.transactions];
  }

  saveTransactions();
  setFormMode(null);
  renderAll();
}

function handleTypeControlClick(event) {
  const button = event.target.closest('button');
  if (!button) {
    return;
  }

  const type = button.dataset.value;
  setActiveButtons(elements.typeControls, type);
  renderCategoryOptions(type);
  elements.category.value = categoriesByType[type][0];
  toggleOtherDescription();
}

function handleFilterTypeClick(event) {
  const button = event.target.closest('button');
  if (!button) {
    return;
  }

  state.filters.type = button.dataset.value;
  state.filters.category = 'all';
  setActiveButtons(elements.filterTypeControls, state.filters.type);
  renderFilterCategoryOptions();
  renderTransactions();
}

function handleTransactionAction(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) {
    return;
  }

  const transactionId = button.dataset.id;

  if (button.dataset.action === 'delete') {
    state.transactions = state.transactions.filter((transaction) => transaction.id !== transactionId);
    if (state.editingId === transactionId) {
      setFormMode(null);
    }
    saveTransactions();
    renderAll();
    return;
  }

  const transaction = state.transactions.find((item) => item.id === transactionId);
  if (transaction) {
    setFormMode(transaction);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function renderAll() {
  renderStats();
  renderFilterCategoryOptions();
  renderTransactions();
}

function init() {
  renderTypeControls();
  setFormMode(null);
  setActiveButtons(elements.filterTypeControls, state.filters.type);
  renderAll();

  elements.transactionForm.addEventListener('submit', handleSubmit);
  elements.typeControls.addEventListener('click', handleTypeControlClick);
  elements.category.addEventListener('change', toggleOtherDescription);
  elements.cancelEditButton.addEventListener('click', () => setFormMode(null));
  elements.filterTypeControls.addEventListener('click', handleFilterTypeClick);
  elements.filterCategory.addEventListener('change', (event) => {
    state.filters.category = event.target.value;
    renderTransactions();
  });
  elements.filterSearch.addEventListener('input', (event) => {
    state.filters.query = event.target.value;
    renderTransactions();
  });
  elements.transactionList.addEventListener('click', handleTransactionAction);
  registerServiceWorker();
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    return;
  }

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Service workers require HTTPS or localhost, so file:// previews skip offline mode.
    });
  });
}

init();
