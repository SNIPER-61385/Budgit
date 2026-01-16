// ===== Data Structure and Storage =====
class BudgetApp {
    constructor() {
        this.data = {
            user: {
                name: '',
                yearlyIncome: 0,
                monthlyIncome: 0,
                weeklyIncome: 0
            },
            budgets: [],
            transactions: [],
            categories: this.getDefaultCategories()
        };
        this.loadData();
        this.currentOnboardingStep = 1;
        this.currentPage = 'dashboard';
        this.editingIncomeType = null;
    }

    getDefaultCategories() {
        return [
            { id: 1, name: 'Groceries', color: '#FF6B6B' },
            { id: 2, name: 'Transportation', color: '#4ECDC4' },
            { id: 3, name: 'Utilities', color: '#FFE66D' },
            { id: 4, name: 'Entertainment', color: '#95E1D3' },
            { id: 5, name: 'Rent/Mortgage', color: '#C7CEEA' },
            { id: 6, name: 'Healthcare', color: '#FF8B94' },
            { id: 7, name: 'Savings', color: '#74B9FF' },
            { id: 8, name: 'Other', color: '#A29BFE' }
        ];
    }

    saveData() {
        localStorage.setItem('budgetAppData', JSON.stringify(this.data));
    }

    loadData() {
        const stored = localStorage.getItem('budgetAppData');
        if (stored) {
            this.data = JSON.parse(stored);
        }
    }

    isOnboarded() {
        return this.data.user.name && this.data.user.name.trim() !== '';
    }
}

// Initialize app
const app = new BudgetApp();

// ===== Initialization =====
window.addEventListener('DOMContentLoaded', function() {
    if (app.isOnboarded()) {
        showMainApp();
        updateAllUI();
    } else {
        showOnboarding();
    }
});

// ===== Onboarding Functions =====
function showOnboarding() {
    document.getElementById('onboarding').classList.remove('hidden');
    document.getElementById('mainApp').classList.add('hidden');
}

function showMainApp() {
    document.getElementById('onboarding').classList.add('hidden');
    document.getElementById('mainApp').classList.remove('hidden');
}

function nextOnboardingStep() {
    const step = app.currentOnboardingStep;

    if (step === 1) {
        const name = document.getElementById('userName').value.trim();
        if (!name) {
            alert('Please enter your name');
            return;
        }
        app.data.user.name = name;
    } else if (step === 2) {
        const income = parseFloat(document.getElementById('yearlyIncome').value) || 0;
        app.data.user.yearlyIncome = income;
    } else if (step === 3) {
        const income = parseFloat(document.getElementById('monthlyIncome').value) || 0;
        app.data.user.monthlyIncome = income;
    }

    document.getElementById(`onboarding-step-${step}`).classList.add('hidden');
    app.currentOnboardingStep++;
    document.getElementById(`onboarding-step-${app.currentOnboardingStep}`).classList.remove('hidden');
}

function prevOnboardingStep() {
    document.getElementById(`onboarding-step-${app.currentOnboardingStep}`).classList.add('hidden');
    app.currentOnboardingStep--;
    document.getElementById(`onboarding-step-${app.currentOnboardingStep}`).classList.remove('hidden');
}

function completeOnboarding() {
    const weeklyIncome = parseFloat(document.getElementById('weeklyIncome').value) || 0;
    app.data.user.weeklyIncome = weeklyIncome;

    // Add default planned income category
    if (!app.data.categories.find(c => c.name === 'Planned Income')) {
        app.data.categories.push({
            id: app.data.categories.length + 1,
            name: 'Planned Income',
            color: '#52A566'
        });
    }

    app.saveData();
    showMainApp();
    updateAllUI();
    navigateTo('dashboard');
}

// ===== Navigation =====
function navigateTo(page) {
    // Update page display
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(page).classList.add('active');
    app.currentPage = page;

    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.querySelector(`a[onclick="navigateTo('${page}')"]`)?.classList.add('active');

    closeMenu();
    updatePageContent(page);
}

function updatePageContent(page) {
    if (page === 'dashboard') {
        updateDashboard();
    } else if (page === 'budgets') {
        updateBudgetsPage();
    } else if (page === 'transactions') {
        updateTransactionsPage();
    } else if (page === 'categories') {
        updateCategoriesPage();
    } else if (page === 'settings') {
        updateSettingsPage();
    }
}

function toggleMenu() {
    document.querySelector('.nav-menu').classList.toggle('active');
}

function closeMenu() {
    document.querySelector('.nav-menu').classList.remove('active');
}

// ===== Dashboard Functions =====
function updateDashboard() {
    updateAccountOverview();
    updateMonthlyBudgetOverview();
    updateRecentTransactions();
}

function updateAccountOverview() {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();

    // Calculate total balance
    let balance = 0;
    app.data.transactions.forEach(tx => {
        if (tx.type === 'income') {
            balance += tx.amount;
        } else {
            balance -= tx.amount;
        }
    });

    // Calculate month budgeted and spent
    let monthBudgeted = 0;
    let monthSpent = 0;
    app.data.budgets.forEach(budget => {
        if (budget.type === 'monthly' && budget.date.startsWith(`${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`)) {
            monthBudgeted += budget.amount;
        }
    });

    app.data.transactions.forEach(tx => {
        const txDate = new Date(tx.date);
        if (txDate.getFullYear() === currentYear && txDate.getMonth() === currentMonth) {
            if (tx.type === 'expense') {
                monthSpent += tx.amount;
            }
        }
    });

    const monthRemaining = monthBudgeted - monthSpent;

    document.getElementById('totalBalance').textContent = formatCurrency(balance);
    document.getElementById('monthBudgeted').textContent = formatCurrency(monthBudgeted);
    document.getElementById('monthSpent').textContent = formatCurrency(monthSpent);
    document.getElementById('monthRemaining').textContent = formatCurrency(Math.max(monthRemaining, 0));
}

function updateMonthlyBudgetOverview() {
    const container = document.getElementById('monthlyBudgetOverview');
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();
    const monthKey = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;

    const monthlyBudgets = app.data.budgets.filter(b => b.type === 'monthly' && b.date.startsWith(monthKey));

    if (monthlyBudgets.length === 0) {
        container.innerHTML = '<p class="empty-state">No monthly budget for this month</p>';
        return;
    }

    let html = '';
    monthlyBudgets.forEach(budget => {
        // Calculate spent in this budget
        let spent = 0;
        if (budget.categoryId) {
            app.data.transactions.forEach(tx => {
                const txDate = new Date(tx.date);
                const txKey = `${txDate.getFullYear()}-${String(txDate.getMonth() + 1).padStart(2, '0')}`;
                if (txKey === monthKey && tx.categoryId === budget.categoryId && tx.type === 'expense') {
                    spent += tx.amount;
                }
            });
        }

        const remaining = budget.amount - spent;
        const percentage = Math.min((spent / budget.amount) * 100, 100);

        html += `
            <div class="budget-item">
                <div class="budget-item-title">${budget.name}</div>
                <div style="text-align: right;">
                    <div class="budget-item-amount">${formatCurrency(spent)} / ${formatCurrency(budget.amount)}</div>
                    <div style="width: 100%; height: 6px; background: #e0e0e0; border-radius: 3px; margin-top: 5px; overflow: hidden;">
                        <div style="width: ${percentage}%; height: 100%; background: ${percentage > 80 ? '#ff9800' : '#4CAF50'}; transition: width 0.3s;"></div>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function updateRecentTransactions() {
    const container = document.getElementById('recentTransactions');
    const sorted = [...app.data.transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

    if (sorted.length === 0) {
        container.innerHTML = '<p class="empty-state">No transactions yet</p>';
        return;
    }

    let html = '';
    sorted.forEach(tx => {
        const category = app.data.categories.find(c => c.id === tx.categoryId);
        const categoryName = category ? category.name : 'Uncategorized';
        html += `
            <div class="transaction-item ${tx.type}">
                <div class="transaction-info">
                    <div class="transaction-category">${categoryName}</div>
                    <div class="transaction-description">${tx.description}</div>
                    <div class="transaction-date">${formatDate(tx.date)}</div>
                </div>
                <div class="transaction-amount ${tx.type}">
                    ${tx.type === 'income' ? '+' : '-'}${formatCurrency(tx.amount)}
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

// ===== Budget Management =====
function updateBudgetsPage() {
    updateYearlyBudgetsList();
}

function updateYearlyBudgetsList() {
    const container = document.getElementById('yearlyBudgetsList');
    const yearlyBudgets = app.data.budgets.filter(b => b.type === 'yearly');

    if (yearlyBudgets.length === 0) {
        container.innerHTML = '<p class="empty-state">No yearly budgets created</p>';
        document.getElementById('monthlyBudgetsContainer').classList.add('hidden');
        document.getElementById('weeklyBudgetsContainer').classList.add('hidden');
        return;
    }

    let html = '';
    yearlyBudgets.forEach((budget, index) => {
        const monthlyCount = app.data.budgets.filter(b => b.type === 'monthly' && b.parentId === budget.id).length;
        html += `
            <div class="budget-card">
                <div class="budget-card-title">${budget.name} - ${new Date(budget.date).getFullYear()}</div>
                <div class="budget-card-info">
                    <span>Amount: ${formatCurrency(budget.amount)}</span>
                    <span>Months: ${monthlyCount}</span>
                </div>
                <div class="budget-card-actions">
                    <button class="btn-small" onclick="expandYearlyBudget(${index})">View Months</button>
                    <button class="btn-small" onclick="deleteBudget(${index}, 'yearly')">Delete</button>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function expandYearlyBudget(yearlyIndex) {
    const budget = app.data.budgets.filter(b => b.type === 'yearly')[yearlyIndex];
    updateMonthlyBudgetsList(budget.id);
    document.getElementById('monthlyBudgetsContainer').classList.remove('hidden');
}

function updateMonthlyBudgetsList(parentYearlyId) {
    const container = document.getElementById('monthlyBudgetsList');
    const monthlyBudgets = app.data.budgets.filter(b => b.type === 'monthly' && b.parentId === parentYearlyId);

    if (monthlyBudgets.length === 0) {
        container.innerHTML = '<p class="empty-state">No monthly budgets under this yearly budget</p>';
        document.getElementById('weeklyBudgetsContainer').classList.add('hidden');
        return;
    }

    let html = '';
    monthlyBudgets.forEach((budget, index) => {
        const weeklyCount = app.data.budgets.filter(b => b.type === 'weekly' && b.parentId === budget.id).length;
        html += `
            <div class="budget-card">
                <div class="budget-card-title">${budget.name}</div>
                <div class="budget-card-info">
                    <span>Amount: ${formatCurrency(budget.amount)}</span>
                    <span>Weeks: ${weeklyCount}</span>
                </div>
                <div class="budget-card-actions">
                    <button class="btn-small" onclick="expandMonthlyBudget(${budget.id})">View Weeks</button>
                    <button class="btn-small" onclick="deleteBudgetById('${budget.id}')">Delete</button>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function expandMonthlyBudget(monthlyBudgetId) {
    const budget = app.data.budgets.find(b => b.id === monthlyBudgetId);
    updateWeeklyBudgetsList(monthlyBudgetId);
    document.getElementById('weeklyBudgetsContainer').classList.remove('hidden');
}

function updateWeeklyBudgetsList(parentMonthlyId) {
    const container = document.getElementById('weeklyBudgetsList');
    const weeklyBudgets = app.data.budgets.filter(b => b.type === 'weekly' && b.parentId === parentMonthlyId);

    if (weeklyBudgets.length === 0) {
        container.innerHTML = '<p class="empty-state">No weekly budgets under this monthly budget</p>';
        return;
    }

    let html = '';
    weeklyBudgets.forEach((budget) => {
        html += `
            <div class="budget-card">
                <div class="budget-card-title">${budget.name}</div>
                <div class="budget-card-info">
                    <span>Amount: ${formatCurrency(budget.amount)}</span>
                    <span>Week of: ${formatDate(budget.date)}</span>
                </div>
                <div class="budget-card-actions">
                    <button class="btn-small" onclick="deleteBudgetById('${budget.id}')">Delete</button>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function showNewBudgetModal(type) {
    const modal = document.getElementById('budgetModal');
    const content = document.getElementById('budgetFormContent');

    let formHTML = '';

    if (type === 'yearly') {
        formHTML = `
            <div class="form-group">
                <label>Budget Name:</label>
                <input type="text" id="budgetName" placeholder="e.g., 2026 Budget">
            </div>
            <div class="form-group">
                <label>Year:</label>
                <input type="number" id="budgetYear" value="${new Date().getFullYear()}" min="2000" max="2100">
            </div>
            <div class="form-group">
                <label>Annual Amount:</label>
                <div class="input-group">
                    <span class="currency">$</span>
                    <input type="number" id="budgetAmount" placeholder="0" min="0" step="0.01">
                </div>
            </div>
            <button onclick="saveNewBudget('yearly')" class="btn-primary">Create Budget</button>
            <button onclick="closeBudgetModal()" class="btn-secondary">Cancel</button>
        `;
    } else if (type === 'monthly') {
        const yearlyBudgets = app.data.budgets.filter(b => b.type === 'yearly');
        let yearlyOptions = '<option value="">Select Yearly Budget</option>';
        yearlyBudgets.forEach(b => {
            yearlyOptions += `<option value="${b.id}">${b.name}</option>`;
        });

        formHTML = `
            <div class="form-group">
                <label>Yearly Budget:</label>
                <select id="budgetParent">${yearlyOptions}</select>
            </div>
            <div class="form-group">
                <label>Budget Name:</label>
                <input type="text" id="budgetName" placeholder="e.g., January 2026">
            </div>
            <div class="form-group">
                <label>Month:</label>
                <input type="month" id="budgetMonth">
            </div>
            <div class="form-group">
                <label>Monthly Amount:</label>
                <div class="input-group">
                    <span class="currency">$</span>
                    <input type="number" id="budgetAmount" placeholder="0" min="0" step="0.01">
                </div>
            </div>
            <button onclick="saveNewBudget('monthly')" class="btn-primary">Create Budget</button>
            <button onclick="closeBudgetModal()" class="btn-secondary">Cancel</button>
        `;
    } else if (type === 'weekly') {
        const monthlyBudgets = app.data.budgets.filter(b => b.type === 'monthly');
        let monthlyOptions = '<option value="">Select Monthly Budget</option>';
        monthlyBudgets.forEach(b => {
            monthlyOptions += `<option value="${b.id}">${b.name}</option>`;
        });

        formHTML = `
            <div class="form-group">
                <label>Monthly Budget:</label>
                <select id="budgetParent">${monthlyOptions}</select>
            </div>
            <div class="form-group">
                <label>Budget Name:</label>
                <input type="text" id="budgetName" placeholder="e.g., Week 1">
            </div>
            <div class="form-group">
                <label>Start Date:</label>
                <input type="date" id="budgetWeek">
            </div>
            <div class="form-group">
                <label>Weekly Amount:</label>
                <div class="input-group">
                    <span class="currency">$</span>
                    <input type="number" id="budgetAmount" placeholder="0" min="0" step="0.01">
                </div>
            </div>
            <button onclick="saveNewBudget('weekly')" class="btn-primary">Create Budget</button>
            <button onclick="closeBudgetModal()" class="btn-secondary">Cancel</button>
        `;
    }

    content.innerHTML = formHTML;
    modal.classList.remove('hidden');
}

function saveNewBudget(type) {
    const name = document.getElementById('budgetName').value.trim();
    const amount = parseFloat(document.getElementById('budgetAmount').value) || 0;

    if (!name) {
        alert('Please enter a budget name');
        return;
    }

    if (amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }

    let budget = {
        id: generateId(),
        type: type,
        name: name,
        amount: amount,
        date: new Date().toISOString().split('T')[0],
        categoryId: null,
        parentId: null
    };

    if (type === 'yearly') {
        const year = document.getElementById('budgetYear').value;
        budget.date = `${year}-01-01`;
    } else if (type === 'monthly') {
        const parentId = document.getElementById('budgetParent').value;
        const month = document.getElementById('budgetMonth').value;

        if (!parentId) {
            alert('Please select a yearly budget');
            return;
        }

        if (!month) {
            alert('Please select a month');
            return;
        }

        budget.parentId = parentId;
        budget.date = `${month}-01`;
    } else if (type === 'weekly') {
        const parentId = document.getElementById('budgetParent').value;
        const week = document.getElementById('budgetWeek').value;

        if (!parentId) {
            alert('Please select a monthly budget');
            return;
        }

        if (!week) {
            alert('Please select a start date');
            return;
        }

        budget.parentId = parentId;
        budget.date = week;
    }

    app.data.budgets.push(budget);
    app.saveData();
    closeBudgetModal();
    updateBudgetsPage();
}

function closeBudgetModal() {
    document.getElementById('budgetModal').classList.add('hidden');
}

function deleteBudget(index, type) {
    if (confirm('Are you sure you want to delete this budget?')) {
        const filtered = app.data.budgets.filter(b => b.type === type);
        const budgetToDelete = filtered[index];
        app.data.budgets = app.data.budgets.filter(b => b.id !== budgetToDelete.id);
        app.saveData();
        updateBudgetsPage();
    }
}

function deleteBudgetById(id) {
    if (confirm('Are you sure you want to delete this budget?')) {
        app.data.budgets = app.data.budgets.filter(b => b.id !== id);
        app.saveData();
        updateBudgetsPage();
    }
}

// ===== Transactions =====
function updateTransactionsPage() {
    filterTransactions();
}

function filterTransactions() {
    const container = document.getElementById('transactionsList');
    const filterType = document.getElementById('transactionFilter').value;
    const filterDate = document.getElementById('transactionDate').value;

    let filtered = app.data.transactions;

    if (filterType) {
        filtered = filtered.filter(t => t.type === filterType);
    }

    if (filterDate) {
        filtered = filtered.filter(t => t.date === filterDate);
    }

    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (filtered.length === 0) {
        container.innerHTML = '<p class="empty-state">No transactions found</p>';
        return;
    }

    let html = '';
    filtered.forEach((tx, index) => {
        const category = app.data.categories.find(c => c.id === tx.categoryId);
        const categoryName = category ? category.name : 'Uncategorized';

        html += `
            <div class="transaction-item ${tx.type}">
                <div class="transaction-info">
                    <div class="transaction-category">${categoryName}</div>
                    <div class="transaction-description">${tx.description}</div>
                    <div class="transaction-date">${formatDate(tx.date)}</div>
                </div>
                <div class="transaction-amount ${tx.type}">
                    ${tx.type === 'income' ? '+' : '-'}${formatCurrency(tx.amount)}
                </div>
                <div class="transaction-actions">
                    <button class="btn-small" onclick="deleteTransaction(${index})">Delete</button>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function showNewTransactionModal() {
    const modal = document.getElementById('transactionModal');
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('transactionDate').value = today;

    // Populate categories
    const categorySelect = document.getElementById('transactionCategory');
    categorySelect.innerHTML = '<option value="">Select Category</option>';
    app.data.categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.id;
        option.textContent = cat.name;
        categorySelect.appendChild(option);
    });

    // Populate budgets
    const budgetSelect = document.getElementById('transactionBudget');
    budgetSelect.innerHTML = '<option value="">Select Budget (Optional)</option>';
    app.data.budgets.forEach(budget => {
        const option = document.createElement('option');
        option.value = budget.id;
        option.textContent = budget.name;
        budgetSelect.appendChild(option);
    });

    modal.classList.remove('hidden');
}

function closeTransactionModal() {
    document.getElementById('transactionModal').classList.add('hidden');
}

function saveTransaction() {
    const type = document.querySelector('input[name="transactionType"]:checked').value;
    const categoryId = parseInt(document.getElementById('transactionCategory').value);
    const amount = parseFloat(document.getElementById('transactionAmount').value) || 0;
    const description = document.getElementById('transactionDescription').value.trim();
    const date = document.getElementById('transactionDate').value;
    const budgetId = document.getElementById('transactionBudget').value;

    if (!categoryId) {
        alert('Please select a category');
        return;
    }

    if (amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }

    if (!date) {
        alert('Please select a date');
        return;
    }

    const transaction = {
        id: generateId(),
        type: type,
        categoryId: categoryId,
        amount: amount,
        description: description || 'No description',
        date: date,
        budgetId: budgetId || null
    };

    app.data.transactions.push(transaction);
    app.saveData();
    closeTransactionModal();
    updateAllUI();
}

function deleteTransaction(index) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        app.data.transactions.splice(index, 1);
        app.saveData();
        updateTransactionsPage();
        updateDashboard();
    }
}

// ===== Categories =====
function updateCategoriesPage() {
    const container = document.getElementById('categoriesList');

    if (app.data.categories.length === 0) {
        container.innerHTML = '<p class="empty-state">No categories yet</p>';
        return;
    }

    let html = '';
    app.data.categories.forEach((cat, index) => {
        const transactionCount = app.data.transactions.filter(t => t.categoryId === cat.id).length;

        html += `
            <div class="category-card" style="background-color: ${cat.color};">
                <div>${cat.name}</div>
                <div style="font-size: 0.8em; opacity: 0.8;">${transactionCount} transactions</div>
                <div class="category-card-actions">
                    <button onclick="editCategory(${index})">Edit</button>
                    <button onclick="deleteCategory(${index})">Delete</button>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function showNewCategoryModal() {
    document.getElementById('categoryName').value = '';
    document.getElementById('categoryColor').value = '#FF6B6B';
    document.getElementById('categoryModal').classList.remove('hidden');
}

function closeCategoryModal() {
    document.getElementById('categoryModal').classList.add('hidden');
}

function saveCategory() {
    const name = document.getElementById('categoryName').value.trim();
    const color = document.getElementById('categoryColor').value;

    if (!name) {
        alert('Please enter a category name');
        return;
    }

    if (app.data.categories.find(c => c.name.toLowerCase() === name.toLowerCase())) {
        alert('Category already exists');
        return;
    }

    const category = {
        id: app.data.categories.length > 0 ? Math.max(...app.data.categories.map(c => c.id)) + 1 : 1,
        name: name,
        color: color
    };

    app.data.categories.push(category);
    app.saveData();
    closeCategoryModal();
    updateCategoriesPage();
}

function editCategory(index) {
    const category = app.data.categories[index];
    document.getElementById('categoryName').value = category.name;
    document.getElementById('categoryColor').value = category.color;

    // Update save button to edit
    const modal = document.getElementById('categoryModal');
    const saveBtn = modal.querySelector('button.btn-primary');
    const originalHTML = saveBtn.innerHTML;

    saveBtn.innerHTML = 'Update Category';
    saveBtn.onclick = function() {
        updateCategory(index);
    };

    modal.classList.remove('hidden');

    // Restore button for next time
    const closeBtn = modal.querySelector('.close');
    const originalClose = closeBtn.onclick;
    closeBtn.onclick = function() {
        saveBtn.innerHTML = originalHTML;
        saveBtn.onclick = function() { saveCategory(); };
        closeCategoryModal();
    };
}

function updateCategory(index) {
    const name = document.getElementById('categoryName').value.trim();
    const color = document.getElementById('categoryColor').value;

    if (!name) {
        alert('Please enter a category name');
        return;
    }

    app.data.categories[index].name = name;
    app.data.categories[index].color = color;
    app.saveData();
    closeCategoryModal();
    updateCategoriesPage();
}

function deleteCategory(index) {
    const category = app.data.categories[index];
    const transactionCount = app.data.transactions.filter(t => t.categoryId === category.id).length;

    if (transactionCount > 0) {
        alert(`Cannot delete category with ${transactionCount} transactions. Delete those transactions first.`);
        return;
    }

    if (confirm('Are you sure you want to delete this category?')) {
        app.data.categories.splice(index, 1);
        app.saveData();
        updateCategoriesPage();
    }
}

// ===== Settings =====
function updateSettingsPage() {
    document.getElementById('settingsName').textContent = app.data.user.name;
    document.getElementById('settingsYearlyIncome').textContent = formatNumber(app.data.user.yearlyIncome);
    document.getElementById('settingsMonthlyIncome').textContent = formatNumber(app.data.user.monthlyIncome);
    document.getElementById('settingsWeeklyIncome').textContent = formatNumber(app.data.user.weeklyIncome);
}

function editUserName() {
    document.getElementById('editNameInput').value = app.data.user.name;
    document.getElementById('editNameModal').classList.remove('hidden');
}

function closeEditNameModal() {
    document.getElementById('editNameModal').classList.add('hidden');
}

function saveEditName() {
    const name = document.getElementById('editNameInput').value.trim();

    if (!name) {
        alert('Please enter a name');
        return;
    }

    app.data.user.name = name;
    app.saveData();
    closeEditNameModal();
    updateSettingsPage();
}

function editIncomeModal(type) {
    app.editingIncomeType = type;
    const label = {
        yearly: 'Yearly Income',
        monthly: 'Monthly Income',
        weekly: 'Weekly Income'
    };

    document.getElementById('editIncomeLabel').textContent = label[type] + ':';
    document.getElementById('editIncomeAmount').value = app.data.user[type + 'Income'];
    document.getElementById('editIncomeModal').classList.remove('hidden');
}

function closeEditIncomeModal() {
    document.getElementById('editIncomeModal').classList.add('hidden');
}

function saveEditIncome() {
    const amount = parseFloat(document.getElementById('editIncomeAmount').value) || 0;
    const type = app.editingIncomeType;

    if (amount < 0) {
        alert('Please enter a valid amount');
        return;
    }

    app.data.user[type + 'Income'] = amount;
    app.saveData();
    closeEditIncomeModal();
    updateSettingsPage();
}

function exportData() {
    const dataStr = JSON.stringify(app.data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `budgit-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = function(e) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = function(event) {
            try {
                const imported = JSON.parse(event.target.result);
                app.data = imported;
                app.saveData();
                alert('Data imported successfully!');
                updateAllUI();
            } catch (error) {
                alert('Error importing data: Invalid file format');
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

function resetApp() {
    if (confirm('Are you sure? This will delete all data and reset the app. This cannot be undone.')) {
        localStorage.removeItem('budgetAppData');
        location.reload();
    }
}

// ===== Utility Functions =====
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function formatNumber(number) {
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(number);
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

function generateId() {
    return '_' + Math.random().toString(36).substr(2, 9);
}

function updateAllUI() {
    if (app.currentPage === 'dashboard') {
        updateDashboard();
    } else if (app.currentPage === 'budgets') {
        updateBudgetsPage();
    } else if (app.currentPage === 'transactions') {
        updateTransactionsPage();
    } else if (app.currentPage === 'categories') {
        updateCategoriesPage();
    } else if (app.currentPage === 'settings') {
        updateSettingsPage();
    }
}

// Close modals when clicking outside
window.onclick = function(event) {
    let modal = document.getElementById('budgetModal');
    if (event.target === modal) {
        closeBudgetModal();
    }

    modal = document.getElementById('transactionModal');
    if (event.target === modal) {
        closeTransactionModal();
    }

    modal = document.getElementById('categoryModal');
    if (event.target === modal) {
        closeCategoryModal();
    }

    modal = document.getElementById('editIncomeModal');
    if (event.target === modal) {
        closeEditIncomeModal();
    }

    modal = document.getElementById('editNameModal');
    if (event.target === modal) {
        closeEditNameModal();
    }
}
