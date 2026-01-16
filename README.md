# 💰 Budg-it - Budget Web App

A comprehensive personal budget management app built with HTML, CSS, and JavaScript. Budg-it helps you manage your finances with a hierarchical budget structure (yearly → monthly → weekly) and detailed transaction tracking.

## Features

✨ **Core Features:**
- 📊 **Hierarchical Budgets**: Create yearly budgets, then monthly budgets within them, and weekly budgets within months
- 💰 **Transaction Tracking**: Record income and expenses with categories
- 📁 **Category Management**: Organize transactions with customizable categories and colors
- 📈 **Dashboard**: Real-time overview of your financial status
- 📅 **Planned Income**: Set your yearly, monthly, and weekly income goals
- 💾 **Data Persistence**: All data is saved locally to your browser (localStorage)
- 📱 **Responsive Design**: Works perfectly on mobile, tablet, and desktop
- 📥 **Import/Export**: Backup and restore your financial data

## Getting Started

### Quick Start

1. **Open the App**
   - Simply open `index.html` in any modern web browser
   - No installation or server required

2. **Initial Setup**
   - The app will guide you through an onboarding process
   - Enter your name and planned income (yearly, monthly, weekly)
   - Start budgeting!

### How to Use

#### Dashboard
- **View Overview**: See your total balance, monthly budget, and spending
- **Recent Transactions**: Check your latest income and expenses
- **Monthly Progress**: See which budget categories you've allocated funds to

#### Budgets
- **Create Yearly Budget**: Set an annual budget amount
- **Create Monthly Budgets**: Break down yearly budgets into monthly allocations
- **Create Weekly Budgets**: Further divide monthly budgets into weekly budgets
- **Manage Hierarchy**: View and organize budgets at each level

#### Transactions
- **Add Transactions**: Record income or expenses
- **Assign Categories**: Organize transactions by category
- **Link to Budgets**: Associate transactions with specific budgets
- **Filter & Search**: Find transactions by type (income/expense) or date
- **Delete Transactions**: Remove incorrect entries

#### Categories
- **Create Categories**: Add custom spending categories
- **Set Colors**: Assign colors to categories for easy identification
- **Manage Categories**: Edit or delete categories (must have no associated transactions)
- **Default Categories**: Comes with common categories like Groceries, Transportation, Utilities, etc.

#### Settings
- **Edit Profile**: Change your name
- **Update Income**: Modify your planned income at any time
- **Backup Data**: Export your budget data as a JSON file
- **Restore Data**: Import a previously saved backup
- **Reset App**: Clear all data and start fresh

## Data Management

### Local Storage
All your data is stored securely in your browser's local storage. This means:
- ✅ Your data stays on your device
- ✅ No accounts or login needed
- ✅ Private and secure
- ⚠️ Data is device-specific (different devices have different data)
- ⚠️ Clearing browser data will delete your budget

### Backup & Restore

**To Backup Your Data:**
1. Go to Settings
2. Click "Export Data"
3. A JSON file will download to your device
4. Keep this file safe

**To Restore Data:**
1. Go to Settings
2. Click "Import Data"
3. Select your previously exported JSON file
4. Your data will be restored

## Budget Structure

```
Yearly Budget (e.g., 2026 Budget - $60,000)
├── Monthly Budget (e.g., January 2026 - $5,000)
│   ├── Weekly Budget (e.g., Week 1 - $1,200)
│   ├── Weekly Budget (e.g., Week 2 - $1,200)
│   └── ...
├── Monthly Budget (e.g., February 2026 - $5,000)
│   └── ...
└── ...
```

## Transaction Types

### Income
- Add money coming in (salary, bonus, gift, etc.)
- Shows as positive in your balance
- Can be linked to "Planned Income" category

### Expenses
- Money going out (groceries, rent, utilities, etc.)
- Deducted from your balance
- Category-based tracking
- Budget comparison

## Available Categories

Default categories include:
- 🛒 Groceries
- 🚗 Transportation
- 💡 Utilities
- 🎬 Entertainment
- 🏠 Rent/Mortgage
- 🏥 Healthcare
- 💼 Savings
- 📝 Other
- (+ Create your own!)

## Browser Compatibility

Works on all modern browsers:
- ✅ Chrome/Chromium
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Tips & Tricks

1. **Set Realistic Budgets**: Break down your yearly income into reasonable monthly and weekly budgets
2. **Use Categories**: Assign every transaction to a category for better tracking
3. **Regular Reviews**: Check your dashboard weekly to stay on track
4. **Monthly Planning**: Review and update monthly budgets at the start of each month
5. **Backup Regularly**: Export your data monthly as a backup
6. **Track Everything**: Log all transactions (income and expenses) for accurate tracking

## Features Included from Every Dollar

- ✅ Budget creation and management
- ✅ Transaction recording (income/expenses)
- ✅ Category organization
- ✅ Monthly budget overview
- ✅ Spending tracking
- ✅ Recurring budget support (create budgets for recurring periods)
- ✅ Data backup and export
- ✅ Responsive mobile design
- ✅ Real-time calculations

## File Structure

```
index.html    - Main HTML structure and modals
styles.css    - Responsive styling for all screens
app.js        - Application logic and data management
```

## Data Format

Your data is stored in the following JSON format:
```json
{
  "user": {
    "name": "John Doe",
    "yearlyIncome": 60000,
    "monthlyIncome": 5000,
    "weeklyIncome": 1154.33
  },
  "budgets": [
    {
      "id": "unique_id",
      "type": "yearly|monthly|weekly",
      "name": "Budget Name",
      "amount": 5000,
      "date": "2026-01-01",
      "parentId": null,
      "categoryId": null
    }
  ],
  "transactions": [
    {
      "id": "unique_id",
      "type": "income|expense",
      "categoryId": 1,
      "amount": 100,
      "description": "Groceries",
      "date": "2026-01-15",
      "budgetId": null
    }
  ],
  "categories": [
    {
      "id": 1,
      "name": "Groceries",
      "color": "#FF6B6B"
    }
  ]
}
```

## Privacy & Security

- 🔒 All data stored locally in your browser
- 🔒 No data sent to any server
- 🔒 No tracking or analytics
- 🔒 No accounts required
- 🔒 Complete control over your data

## Troubleshooting

**My data disappeared!**
- Check if you cleared your browser cache
- Try importing from a backup file
- Use browser developer tools to check localStorage

**The app is slow**
- Close other browser tabs
- Clear browser cache
- Restart your browser

**Transactions aren't appearing**
- Make sure you saved the transaction (no confirmation message = not saved)
- Check the date filter on the transactions page
- Refresh the page

## Future Enhancements

Potential features for future versions:
- 📊 Advanced analytics and charts
- 📧 Email reports
- ☁️ Cloud sync across devices
- 📲 Progressive Web App (PWA)
- 🎯 Budget goals and alerts
- 📈 Spending trends
- 🔔 Notifications

## License

This project is free to use and modify for personal use.

## Support

For issues or feature requests, check the application carefully or try:
1. Refreshing the page
2. Clearing your browser cache
3. Exporting and re-importing your data
4. Resetting the app and starting fresh

---

**Happy Budgeting! 💰**

Made with ❤️ as a personal finance companion