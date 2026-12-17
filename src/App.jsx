
import { useState, useEffect } from 'react'
import jsPDF from 'jspdf'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Dot
} from 'recharts'
import './App.css'

function App() {
  const currentMonth = new Date().toISOString().slice(0, 7)
  const [income, setIncome] = useState(() => {
  const savedIncome = localStorage.getItem('income')
  return savedIncome ? Number(savedIncome) : 0
})
const [incomeInput, setIncomeInput] = useState('')
  const [monthlyIncome, setMonthlyIncome] = useState(() => {
  const savedMonthlyIncome = localStorage.getItem(`monthlyIncome-${currentMonth}`)
  return savedMonthlyIncome ? Number(savedMonthlyIncome) : 0
})

const [monthlyIncomeHistory, setMonthlyIncomeHistory] = useState(() => {
  return JSON.parse(localStorage.getItem('monthlyIncomeHistory')) || {}
})
 
  const [budget, setBudget] = useState(() => {
  const savedBudget = localStorage.getItem('budget')
  return savedBudget ? Number(savedBudget) : 0
})

  const [expenses, setExpenses] = useState(() => {
  const savedExpenses = localStorage.getItem('expenses')

  return savedExpenses
    ? JSON.parse(savedExpenses).map(item => ({
        ...item,
        date: item.date || '2026-12-15'
      }))
    : []
})
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')

  const [editingId, setEditingId] = useState(null)
const [editTitle, setEditTitle] = useState('')
const [editAmount, setEditAmount] = useState('')

const [category, setCategory] = useState('Food')
const [search, setSearch] = useState('')
const [filterCategory, setFilterCategory] = useState('All')

const [filterDate, setFilterDate] = useState('')
const [sortOrder, setSortOrder] = useState('newest')
const [darkMode, setDarkMode] = useState(() => {
  return localStorage.getItem('darkMode') === 'true'
})

useEffect(() => {
  localStorage.setItem('income', income)
}, [income])

useEffect(() => {
  localStorage.setItem(`monthlyIncome-${currentMonth}`, monthlyIncome)
}, [monthlyIncome, currentMonth])

useEffect(() => {
  localStorage.setItem(
    'monthlyIncomeHistory',
    JSON.stringify(monthlyIncomeHistory)
  )
}, [monthlyIncomeHistory])

  useEffect(() => {
  localStorage.setItem('budget', budget)
}, [budget])

useEffect(() => {
  localStorage.setItem('expenses', JSON.stringify(expenses))
}, [expenses])

useEffect(() => {
  localStorage.setItem('darkMode', darkMode)
}, [darkMode])

  const totalExpense = expenses.reduce(
    (total, item) => total + item.amount, 0
  )

  const balance = income - totalExpense

  
  

  const [selectedMonth, setSelectedMonth] = useState(
  new Date().toISOString().slice(0, 7)
)

const monthlyExpenses = expenses.filter(item =>
  item.date && item.date.startsWith(selectedMonth)
)

const monthlyTotal = monthlyExpenses.reduce(
  (total, item) => total + item.amount, 0
)
const selectedMonthIncome =
  monthlyIncomeHistory[selectedMonth] || 0

const monthlyComparison = {
  income: selectedMonthIncome,
  expense: monthlyTotal,
  savings: selectedMonthIncome - monthlyTotal
}
const monthlyTrendData = Object.keys(monthlyIncomeHistory)
  .sort()
  .map(month => {
    const monthExpenses = expenses
      .filter(item => item.date && item.date.startsWith(month))
      .reduce((total, item) => total + item.amount, 0)

    return {
      month: month,
      income: monthlyIncomeHistory[month],
      expense: monthExpenses
    }
  })

const comparisonChartData = [
  {
    name: 'Income',
    amount: monthlyComparison.income
  },
  {
    name: 'Expense',
    amount: monthlyComparison.expense
  },
  {
    name: 'Savings',
    amount: monthlyComparison.savings
  }
]

const monthlySavings = monthlyTotal > 0
  ? Math.max(budget - monthlyTotal, 0)
  : budget

  const savingsPercentage = budget > 0
  ? (monthlySavings / budget) * 100
  : 0

const remainingBudget = budget - monthlyTotal

  const budgetPercentage = budget > 0
  ? Math.min((monthlyTotal / budget) * 100, 100)
  : 0

  const categoryTotals = expenses.reduce((totals, item) => {
  const category = item.category || 'Other'

  totals[category] = (totals[category] || 0) + item.amount

  return totals
}, {})

const monthlyCategoryTotals = monthlyExpenses.reduce((totals, item) => {
  const category = item.category || 'Other'

  totals[category] = (totals[category] || 0) + item.amount

  return totals
}, {})

const chartData = Object.entries(categoryTotals).map(
  ([category, total]) => ({
    name: category,
    value: total
  })
)

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28BFF']
  function addIncome(e) {
    e.preventDefault()

    if (!incomeInput || Number(incomeInput) <= 0) {
      alert('Enter a valid income amount')
      return
    }

    setIncome(income + Number(incomeInput))
setMonthlyIncome(monthlyIncome + Number(incomeInput))

setMonthlyIncomeHistory({
  ...monthlyIncomeHistory,
  [currentMonth]: monthlyIncome + Number(incomeInput)
})
setIncomeInput('')
  }

  function addExpense(e) {
    e.preventDefault()

   if (!title.trim()) {
  alert('Please enter expense name')
  return
}

if (!amount || Number(amount) <= 0) {
  alert('Please enter a valid amount')
  return
}

if (!Number.isFinite(Number(amount))) {
  alert('Please enter a valid number')
  return
}

const isDuplicate = expenses.some(item =>
  item.title.toLowerCase() === title.trim().toLowerCase() &&
  item.amount === Number(amount) &&
  item.category === category &&
  item.date === new Date().toISOString().split('T')[0]
)

if (isDuplicate) {
  alert('This expense already exists!')
  return
}
    setExpenses([
      ...expenses,
      {
        id: Date.now(),
title: title,
amount: Number(amount),
category: category,
date: new Date().toISOString().split('T')[0]
      }
    ])

    setTitle('')
    setAmount('')
  }

  function exportExpenses() {
  const csvContent = [
    ['Expense Name', 'Amount', 'Category', 'Date'],
    ...expenses.map(item => [
      item.title,
      item.amount,
      item.category,
      item.date
    ])
  ]

  const csv = csvContent.map(row => row.join(',')).join('\n')

  const blob = new Blob([csv], {
    type: 'text/csv;charset=utf-8;'
  })

  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = 'expenses.csv'
  link.click()

  URL.revokeObjectURL(link.href)
}

function exportPDF() {
  const doc = new jsPDF()

  doc.setFontSize(18)
  doc.text('Expense Tracker Report', 20, 20)

  doc.setFontSize(12)
  doc.text(`Total Income: Rs. ${income}`, 20, 40)
  doc.text(`Total Expenses: Rs. ${totalExpense}`, 20, 50)
  doc.text(`Balance: Rs. ${balance}`, 20, 60)

  let y = 80

  expenses.forEach((item, index) => {
    if (y > 270) {
      doc.addPage()
      y = 20
    }

    doc.text(
      `${index + 1}. ${item.title} - Rs. ${item.amount} - ${item.category} - ${item.date}`,
      20,
      y
    )

    y += 10
  })

  doc.save('Expense-Report.pdf')
}

  function deleteExpense(id) {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this expense?'
  )

  if (confirmDelete) {
    setExpenses(expenses.filter(item => item.id !== id))
  }
}

function clearAllExpenses() {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete all expenses?'
  )

  if (confirmDelete) {
    setExpenses([])
  }
}

  function editExpense(item) {
  setEditingId(item.id)
  setEditTitle(item.title)
  setEditAmount(item.amount)
}

function updateExpense() {
  if (!editTitle.trim() || !editAmount || Number(editAmount) <= 0) {
    alert('Please enter valid details')
    return
  }

  setExpenses(
    expenses.map(item =>
      item.id === editingId
        ? {
            ...item,
            title: editTitle,
            amount: Number(editAmount)
          }
        : item
    )
  )

  setEditingId(null)
  setEditTitle('')
  setEditAmount('')
}

const sortedExpenses = [...expenses].sort((a, b) => {
  if (sortOrder === 'newest') {
    return new Date(b.date) - new Date(a.date)
  }

  return new Date(a.date) - new Date(b.date)
})

  return (
    <div className={darkMode ? 'container dark-mode' : 'container'}>
      <h1>Manage Expenses Tracker</h1>
      <button onClick={() => setDarkMode(!darkMode)}>
  {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
</button>
      <p>Track your income and expenses easily!</p>

      
<div className="cards">
  <div className="card income-card">
    <h3>💰 Total Income</h3>
    <h2>₹{income}</h2>
  </div>
  <div className="card">
  <h3>📅 Monthly Income</h3>
  <h2>₹{monthlyIncome}</h2>
</div>

  <div className="card expense-card">
   <h3>💸 Total Expenses</h3>
    <h2>₹{totalExpense}</h2>
  </div>

  <div className="card balance-card">
    <h3>🏦 Balance</h3>
    <h2>₹{balance}</h2>
  </div>

    <div className="card savings-card">
    <h3>💎 Monthly Savings</h3>
    <h2>₹{monthlySavings}</h2>

    <p>
  Savings Rate: {savingsPercentage.toFixed(1)}%
</p>

    <p style={{
  color: monthlySavings > 0 ? 'green' : 'red',
  fontWeight: 'bold'
}}>
  {monthlySavings > 0 ? 'Great! You are saving money 🎉' : 'No savings this month!'}
</p>
  </div>

</div>
<div className="card">
  <h2>📅 Monthly Income History</h2>

  {Object.entries(monthlyIncomeHistory).length > 0 ? (
    Object.entries(monthlyIncomeHistory).map(([month, amount]) => (
      <p key={month}>
        {month} : ₹{amount}
      </p>
    ))
  ) : (
    <p>No income history available</p>
  )}
</div>

      <div className="card">
  <h2>Category-wise Summary</h2>

  {Object.entries(categoryTotals).map(([category, total]) => (
    <p key={category}>
      {category} : ₹{total}
    </p>
  ))}
</div>

<div className="card">
  <h2>📅 Monthly Category-wise Summary</h2>

  {Object.entries(monthlyCategoryTotals).map(([category, total]) => (
    <p key={category}>
      {category} : ₹{total}
    </p>
  ))}
</div>


<div className="card">
  <h2>📊 Monthly Budget Summary</h2>

  <h3>Monthly Budget: ₹{budget}</h3>

  <h3>Monthly Expense: ₹{monthlyTotal}</h3>

  <p style={{ fontWeight: 'bold' }}>
  You have used {budgetPercentage.toFixed(1)}% of your monthly budget.
</p>

{budgetPercentage >= 100 ? (
  <p style={{ color: 'red', fontWeight: 'bold' }}>
    ⚠️ Over Budget! You have exceeded your budget.
  </p>
) : budgetPercentage >= 70 ? (
  <p style={{ color: 'orange', fontWeight: 'bold' }}>
    ⚠️ Warning! You are close to your budget limit.
  </p>
) : (
  <p style={{ color: 'green', fontWeight: 'bold' }}>
    ✅ Great! You are within your budget.
  </p>
)}

<div style={{
  width: '100%',
  backgroundColor: '#ddd',
  borderRadius: '10px',
  height: '15px'
}}>
  <div style={{
    width: `${budgetPercentage}%`,
    backgroundColor: budgetPercentage >= 100
  ? 'red'
  : budgetPercentage >= 70
  ? 'orange'
  : 'green',
    height: '15px',
    borderRadius: '10px'
  }}>
  </div>
</div>

 <h3 style={{ color: remainingBudget >= 0 ? 'green' : 'red' }}>
  Remaining Budget: ₹{remainingBudget}
</h3>

  {remainingBudget < 0 && (
  <p style={{ color: 'red' }}>
    ⚠️ Alert! You have exceeded your monthly budget!
  </p>
)}
</div>

<form onSubmit={(e) => {
  e.preventDefault()

  if (!budget || Number(budget) <= 0) {
    alert('Enter a valid budget')
    return
  }

  setBudget(Number(budget))
}}>
  <h2>Monthly Budget</h2>

  <input
    type="number"
    placeholder="Enter monthly budget"
    value={budget || ''}
    onChange={e => setBudget(e.target.value)}
  />

  <button type="submit">Set Budget</button>
</form>


      <form onSubmit={addIncome}>
        <h2>Add Income</h2>
        <input
          type="number"
          placeholder="Enter income amount"
          value={incomeInput}
          onChange={e => setIncomeInput(e.target.value)}
        />
        <button type="submit">Add Income</button>
      </form>

      <form onSubmit={addExpense}>
        <h2>Add Expense</h2>

        <input
          type="text"
          placeholder="Expense name"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />

        <input
          type="number"
          placeholder="Expense amount"
          value={amount}
          onChange={e => setAmount(e.target.value)}
        />

<select
  value={category}
  onChange={e => setCategory(e.target.value)}
>
  <option value="Food">Food</option>
  <option value="Travel">Travel</option>
  <option value="Shopping">Shopping</option>
  <option value="Bills">Bills</option>
  <option value="Other">Other</option>
</select>

        <button type="submit">Add Expense</button>
      </form>

      <div className="card">
  <h2>Expense Breakdown</h2>

  {chartData.length > 0 ? (
    <div className="comparison-chart">
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={chartData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={100}
          label
        >
          {chartData.map((entry, index) => (
            <Cell
              key={entry.name}
              fill={COLORS[index % COLORS.length]}
            />
          ))}
        </Pie>

        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
    </div>
  ) : (
    <p>No expense data available</p>
  )}
</div>  

      <h2>Expense History</h2>
      <button onClick={clearAllExpenses}>
  🗑️ Clear All Expenses
</button>

      <button onClick={exportExpenses}>
  📥 Download CSV
</button>

<button onClick={exportPDF}>
  📄 Download PDF
</button>

      <select
  value={sortOrder}
  onChange={e => setSortOrder(e.target.value)}
>
  <option value="newest">Newest First</option>
  <option value="oldest">Oldest First</option>
</select>

      <input
  type="text"
  placeholder="Search expenses..."
  value={search}
  onChange={e => setSearch(e.target.value)}
/>

<input
  type="date"
  value={filterDate}
  onChange={e => setFilterDate(e.target.value)}
/>

<button onClick={() => setFilterDate('')}>
  Clear Date
</button>

<select
  value={filterCategory}
  onChange={e => setFilterCategory(e.target.value)}
>
  <option value="All">All Categories</option>
  <option value="Food">Food</option>
  <option value="Travel">Travel</option>
  <option value="Shopping">Shopping</option>
  <option value="Bills">Bills</option>
  <option value="Other">Other</option>
</select>

      <div className="card">
  <h2>Monthly Expense Summary</h2>


  <input
    type="month"
    value={selectedMonth}
    onChange={e => setSelectedMonth(e.target.value)}
  />

  <h3>Total Expense: ₹{monthlyTotal}</h3>

  <p>Total Transactions: {monthlyExpenses.length}</p>
</div>

<div className="card">
  <h2>📊 Monthly Income vs Expense</h2>

  <h3>Monthly Income: ₹{monthlyComparison.income}</h3>

  <h3>Monthly Expense: ₹{monthlyComparison.expense}</h3>

  <h3 style={{
    color: monthlyComparison.savings >= 0 ? 'green' : 'red'
  }}>
    Monthly Savings: ₹{monthlyComparison.savings}
  </h3>

  <ResponsiveContainer width="100%" height={300}>
  <BarChart data={comparisonChartData}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis
  dataKey="name"
  tick={{ fill: 'white' }}
/>

<YAxis
  tick={{ fill: 'white' }}
/>
    <Tooltip
  cursor={{ fill: 'transparent' }}
  contentStyle={{
    backgroundColor: '#2d2d2d',
    border: '1px solid #666',
    color: 'white'
  }}
  labelStyle={{ color: 'white' }}
  itemStyle={{ color: 'white' }}
/>

<Legend
  wrapperStyle={{ color: 'white' }}
/>
   <Bar dataKey="amount">
  <Cell fill="#0088FE" />
  <Cell fill="#FF8042" />
  <Cell fill="#00C49F" />
</Bar>
  </BarChart>
</ResponsiveContainer>


</div>
<div className="card">
  <h2>📈 Monthly Income vs Expense Trend</h2>

  {monthlyTrendData.length > 0 ? (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={monthlyTrendData}>
        <CartesianGrid strokeDasharray="3 3" />
       <XAxis
  dataKey="month"
  tickFormatter={(value) => {
    const date = new Date(value + '-01')
    return date.toLocaleDateString('en-IN', {
      month: 'short',
      year: 'numeric'
    })
  }}
/>
        <YAxis
  tickFormatter={(value) => `₹${value}`}
/>
        <Tooltip
  formatter={(value) => `₹${value}`}
  contentStyle={{
    backgroundColor: '#2d2d2d',
    border: '1px solid #666',
    color: 'white'
  }}
  labelStyle={{ color: 'white' }}
  itemStyle={{ color: 'white' }}
/>
        <Legend />

        <Line
          type="monotone"
          dataKey="income"
          stroke="#0088FE"
          strokeWidth={3}
        />

        <Line
          type="monotone"
          dataKey="expense"
          stroke="#FF8042"
          strokeWidth={3}
        />
      </LineChart>
    </ResponsiveContainer>
  ) : (
 <div className="empty-state">
  <h3>📊 No Trend Data Yet</h3>
  <p>Add your monthly income and expenses to see your financial trend here.</p>
</div>
  )}
</div>

{sortedExpenses
  .filter(item =>
    item.title.toLowerCase().includes(search.toLowerCase()) &&
    (filterCategory === 'All' || item.category === filterCategory) &&
    (filterDate === '' || item.date === filterDate)
  )
  .map(item => (
  <div className="expense" key={item.id}>

    {editingId === item.id ? (
      <>
        <input
          type="text"
          value={editTitle}
          onChange={e => setEditTitle(e.target.value)}
        />

        <input
          type="number"
          value={editAmount}
          onChange={e => setEditAmount(e.target.value)}
        />

        <button onClick={updateExpense}>
          Update
        </button>

        <button onClick={() => setEditingId(null)}>
          Cancel
        </button>
      </>
    ) : (
      <>
        <span>
     {item.title} - ₹{item.amount} ({item.category}) - {item.date}
</span>

        <button onClick={() => editExpense(item)}>
          Edit
        </button>

        <button onClick={() => deleteExpense(item.id)}>
          Delete
        </button>
      </>
    )}

  </div>
))}
    </div>
  )
}

export default App
