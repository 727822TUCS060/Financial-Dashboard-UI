let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let role = "viewer";

const roleSelect = document.getElementById("role");

roleSelect.onchange = () => {
  role = roleSelect.value;
  render();
};

function save(){
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function calculate(){
  let income = 0, expense = 0;

  transactions.forEach(t=>{
    if(t.type==='income') income += t.amount;
    else expense += t.amount;
  });

  document.getElementById("income").innerText = income;
  document.getElementById("expense").innerText = expense;
  document.getElementById("balance").innerText = income - expense;
}

function renderTable(){
  const body = document.getElementById("tableBody");
  body.innerHTML = "";

  const search = document.getElementById("search").value.toLowerCase();
  const filter = document.getElementById("filterType").value;

  transactions
    .filter(t => (filter==='all'||t.type===filter))
    .filter(t => t.category.toLowerCase().includes(search))
    .forEach((t,i)=>{
      const row = `<tr>
        <td>${t.date}</td>
        <td>${t.amount}</td>
        <td>${t.category}</td>
        <td>${t.type}</td>
        <td>
          ${role==='admin'?`
            <button class='edit' onclick='editTransaction(${i})'>Edit</button>
            <button class='delete' onclick='deleteTransaction(${i})'>Delete</button>
          `:""}
        </td>
      </tr>`;
      body.innerHTML += row;
    });
}

function addTransaction(){
  if(role!=='admin') return alert("Only admin can add");

  const amount = parseFloat(prompt("Amount:"));
  const category = prompt("Category:");
  const type = prompt("Type (income/expense):");
  const date = new Date().toISOString().split('T')[0];

  if(!amount || !category || !type) return;

  transactions.push({amount, category, type, date});
  save(); render();
}

function editTransaction(i){
  const t = transactions[i];

  const amount = parseFloat(prompt("Amount:", t.amount));
  const category = prompt("Category:", t.category);
  const type = prompt("Type:", t.type);

  transactions[i] = { ...t, amount, category, type };
  save(); render();
}

function deleteTransaction(i){
  transactions.splice(i,1);
  save(); render();
}

function insights(){
  let categories = {};

  transactions.forEach(t=>{
    if(t.type==='expense'){
      categories[t.category] = (categories[t.category]||0)+t.amount;
    }
  });

  let maxCat = Object.keys(categories).reduce((a,b)=>categories[a]>categories[b]?a:b, "None");

  document.getElementById("insight1").innerText =
    "Highest spending category: " + maxCat;

  document.getElementById("insight2").innerText =
    "Total transactions: " + transactions.length;
}

let chart;

function renderChart(){
  const ctx = document.getElementById('trendChart');

  const data = transactions.map((t,i)=>
    transactions.slice(0,i+1)
    .reduce((sum,x)=>x.type==='income'?sum+x.amount:sum-x.amount,0)
  );

  if(chart) chart.destroy();

  chart = new Chart(ctx,{
    type:'line',
    data:{
      labels: transactions.map(t=>t.date),
      datasets:[{
        label:'Balance',
        data:data
      }]
    }
  });
}

function render(){
  calculate();
  renderTable();
  insights();
  renderChart();
}

document.getElementById("search").oninput = render;
document.getElementById("filterType").onchange = render;

render();