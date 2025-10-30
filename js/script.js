const desc = document.getElementById("desc");
const amount = document.getElementById("amount");
const category = document.getElementById("category");
const addBtn = document.getElementById("addBtn");
const list = document.getElementById("list");
const totalDisplay = document.getElementById("total");
const countDisplay = document.getElementById("count");

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

// Chart setup
const ctx = document.getElementById("chart").getContext("2d");
let chart = new Chart(ctx, {
  type: "pie",
  data: {
    labels: ["Food", "Transport", "Bills", "Shopping", "Other"],
    datasets: [{
      data: [0, 0, 0, 0, 0],
      backgroundColor: ["#4a90e2", "#f39c12", "#e74c3c", "#2ecc71", "#9b59b6"]
    }]
  },
  options: {
    plugins: { legend: { position: "bottom" } }
  }
});

function updateChart() {
  const categoryTotals = { Food: 0, Transport: 0, Bills: 0, Shopping: 0, Other: 0 };
  expenses.forEach(e => categoryTotals[e.category] += e.amount);
  chart.data.datasets[0].data = Object.values(categoryTotals);
  chart.update();
}

function renderExpenses() {
  list.innerHTML = "";
  let total = 0;
  expenses.forEach((exp, index) => {
    total += exp.amount;
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${exp.desc} - ₦${exp.amount} (${exp.category})</span>
      <button class="delete-btn" onclick="deleteExpense(${index})">X</button>
    `;
    list.appendChild(li);
  });
  totalDisplay.textContent = total;
  countDisplay.textContent = expenses.length;
  localStorage.setItem("expenses", JSON.stringify(expenses));
  updateChart();
}

addBtn.addEventListener("click", () => {
  const description = desc.value.trim();
  const amt = parseFloat(amount.value);
  const cat = category.value;

  if (description === "" || isNaN(amt) || amt <= 0) {
    alert("Please enter valid details");
    return;
  }

  expenses.push({ desc: description, amount: amt, category: cat });
  desc.value = "";
  amount.value = "";
  renderExpenses();
});

function deleteExpense(index) {
  expenses.splice(index, 1);
  renderExpenses();
}

renderExpenses();


// WhatsApp Share Function
document.getElementById("shareBtn").addEventListener("click", () => {
  if (expenses.length === 0) {
    alert("No expenses to share yet!");
    return;
  }

  let total = expenses.reduce((sum, e) => sum + e.amount, 0);
  let summary = "💰 Expense Summary:\n\n";
  
  expenses.forEach(e => {
    summary += `• ${e.desc} - ₦${e.amount} (${e.category})\n`;
  });

  summary += `\nTotal Spent: ₦${total}\nShared via Expense Tracker 📊`;

  const encodedMsg = encodeURIComponent(summary);
  const whatsappURL = `https://wa.me/?text=${encodedMsg}`;

  window.open(whatsappURL, "_blank");
});


// 🌗 Dark Mode Toggle
const themeToggle = document.getElementById("themeToggle");

// Check saved theme in localStorage
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark-mode");
  themeToggle.textContent = "☀️ Light Mode";
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  
  if (document.body.classList.contains("dark-mode")) {
    localStorage.setItem("theme", "dark");
    themeToggle.textContent = "☀️ Light Mode";
  } else {
    localStorage.setItem("theme", "light");
    themeToggle.textContent = "🌙 Dark Mode";
  }
});



// 💸 Budget Feature
let budget = localStorage.getItem("budget") ? parseFloat(localStorage.getItem("budget")) : 0;

const budgetInput = document.getElementById("budgetInput");
const setBudgetBtn = document.getElementById("setBudgetBtn");
const budgetInfo = document.getElementById("budgetInfo");
const progressBar = document.getElementById("progressBar");

function updateBudgetUI() {
  if (budget > 0) {
    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const percent = Math.min((totalSpent / budget) * 100, 100);

    progressBar.style.width = percent + "%";
    progressBar.style.background = percent < 70 ? "#4f46e5" : percent < 100 ? "#f59e0b" : "#ef4444";

    budgetInfo.textContent = `Spent ₦${totalSpent} of ₦${budget} (${percent.toFixed(1)}%)`;

    if (totalSpent > budget) {
      alert("⚠️ You've exceeded your monthly budget!");
    }
  } else {
    budgetInfo.textContent = "No budget set yet.";
    progressBar.style.width = "0%";
  }
}

// When user sets a new budget
setBudgetBtn.addEventListener("click", () => {
  const newBudget = parseFloat(budgetInput.value);
  if (isNaN(newBudget) || newBudget <= 0) {
    alert("Please enter a valid budget amount.");
    return;
  }
  budget = newBudget;
  localStorage.setItem("budget", budget);
  budgetInput.value = "";
  updateBudgetUI();
  alert("✅ Budget set successfully!");
});

// Update progress bar when app loads or expenses change
updateBudgetUI();


// 📊 Dashboard Logic
const totalSpentDisplay = document.getElementById("totalSpent");
const remainingBudgetDisplay = document.getElementById("remainingBudget");
const categoryChartCanvas = document.getElementById("categoryChart");

let categoryChart;

// Function to update dashboard
function updateDashboard() {
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const remaining = budget > 0 ? Math.max(budget - totalSpent, 0) : 0;

  totalSpentDisplay.textContent = `₦${totalSpent}`;
  remainingBudgetDisplay.textContent = budget > 0 ? `₦${remaining}` : "No budget";

  // Prepare data by category
  const categoryTotals = {};
  expenses.forEach(e => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  const labels = Object.keys(categoryTotals);
  const data = Object.values(categoryTotals);

  if (categoryChart) {
    categoryChart.destroy();
  }

  // Create pie chart
  categoryChart = new Chart(categoryChartCanvas, {
    type: "doughnut",
    data: {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: [
          "#4f46e5", "#22c55e", "#f59e0b", "#ef4444", "#3b82f6", "#a855f7"
        ],
        borderWidth: 1
      }]
    },
    options: {
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: document.body.classList.contains("dark-mode") ? "#f5f5f5" : "#111827" }
        }
      }
    }
  });
}

// Call dashboard update whenever expenses or budget change
updateDashboard();

// Modify your existing expense update function to also call this:
function refreshAll() {
  updateBudgetUI();
  updateDashboard();
}


// 🧭 Tab Navigation
const tabs = document.querySelectorAll(".tab");
const navBtns = document.querySelectorAll(".nav-btn");

navBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    // Remove active class from all buttons & tabs
    navBtns.forEach(b => b.classList.remove("active"));
    tabs.forEach(t => t.classList.remove("active"));

    // Activate selected tab
    const target = btn.dataset.tab;
    document.getElementById(target).classList.add("active");
    btn.classList.add("active");
  });
});
