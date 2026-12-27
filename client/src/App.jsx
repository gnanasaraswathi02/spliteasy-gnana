import { useState, useEffect } from "react";
import "./App.css";
import API from "./api";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [people, setPeople] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const [personName, setPersonName] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch data from Express backend
  async function fetchData() {
    const [peopleResponse, expenseResponse] = await Promise.all([
      API.get("people"),
      API.get("expenses"),
    ]);

    setPeople(peopleResponse.data);
    setExpenses(expenseResponse.data);
  }

  useEffect(() => {
    async function loadData() {
      try {
        await fetchData();
      } catch {
        setError("Unable to load data. Check backend connection.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  function getError(err) {
    return (
      err.response?.data?.message ||
      "Request failed. Refresh data before retrying."
    );
  }

  async function refreshData() {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await fetchData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  }

  // Add person
  async function addPerson(e) {
    e.preventDefault();

    const name = personName.trim();

    if (!name) {
      setError("Please enter a person name.");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await API.post("people", { name });
      setPersonName("");
      await fetchData();
      setMessage("Person added successfully!");
    } catch (err) {
      setError(getError(err));
    } finally {
      setBusy(false);
    }
  }

  // Delete person
  async function deletePerson(person) {
    if (!window.confirm(
      `Delete ${person.name} and all their expenses?`
    )) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await API.delete(`people/${person._id}`);

      if (paidBy === person.name) {
        resetExpenseForm();
      }

      await fetchData();
      setMessage("Person and associated expenses deleted!");
    } catch (err) {
      setError(getError(err));
    } finally {
      setBusy(false);
    }
  }

  // Reset expense form
  function resetExpenseForm() {
    setDescription("");
    setAmount("");
    setPaidBy("");
    setEditingId(null);
  }

  // Add or update expense
  async function saveExpense(e) {
    e.preventDefault();

    const numericAmount = Number(amount);

    if (
      !description.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      !people.some(person => person.name === paidBy)
    ) {
      setError("Enter a valid description, amount and person.");
      return;
    }

    const data = {
      description: description.trim(),
      amount: numericAmount,
      paidBy,
    };

    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (editingId) {
        await API.put(`expenses/${editingId}`, data);
      } else {
        await API.post("expenses", data);
      }

      const successMessage = editingId
        ? "Expense updated successfully!"
        : "Expense added successfully!";

      resetExpenseForm();
      await fetchData();
      setMessage(successMessage);
    } catch (err) {
      setError(getError(err));
    } finally {
      setBusy(false);
    }
  }

  // Edit expense
  function editExpense(expense) {
    setEditingId(expense._id);
    setDescription(expense.description);
    setAmount(String(expense.amount));
    setPaidBy(expense.paidBy);
    setError("");
    setMessage("");
    setActivePage("Dashboard");
  }

  // Delete expense
  async function deleteExpense(id) {
    if (!window.confirm("Delete this expense?")) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await API.delete(`expenses/${id}`);

      if (editingId === id) {
        resetExpenseForm();
      }

      await fetchData();
      setMessage("Expense deleted successfully!");
    } catch (err) {
      setError(getError(err));
    } finally {
      setBusy(false);
    }
  }

  // Format currency
  function money(value) {
    return Number(value).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });
  }

  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0
  );

  // Calculate balances using integer paise
  function calculateBalances() {
    if (!people.length) {
      return { balances: [], settlements: [] };
    }

    const totalPaise = expenses.reduce(
      (sum, expense) =>
        sum + Math.round(Number(expense.amount) * 100),
      0
    );

    const baseShare = Math.floor(totalPaise / people.length);
    const remainder = totalPaise % people.length;

    const balances = people.map((person, index) => {
      const paid = expenses
        .filter(expense => expense.paidBy === person.name)
        .reduce(
          (sum, expense) =>
            sum + Math.round(Number(expense.amount) * 100),
          0
        );

      const share = baseShare + (index < remainder ? 1 : 0);

      return {
        name: person.name,
        paid,
        share,
        balance: paid - share,
      };
    });

    const debtors = balances
      .filter(person => person.balance < 0)
      .map(person => ({
        name: person.name,
        amount: -person.balance,
      }));

    const creditors = balances
      .filter(person => person.balance > 0)
      .map(person => ({
        name: person.name,
        amount: person.balance,
      }));

    const settlements = [];

    let i = 0;
    let j = 0;

    while (i < debtors.length && j < creditors.length) {
      const payment = Math.min(
        debtors[i].amount,
        creditors[j].amount
      );

      settlements.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount: payment,
      });

      debtors[i].amount -= payment;
      creditors[j].amount -= payment;

      if (debtors[i].amount === 0) i++;
      if (creditors[j].amount === 0) j++;
    }

    return { balances, settlements };
  }

  // Display expenses
  function renderExpenses(expenseList = expenses) {
    if (!expenseList.length) {
      return <p className="subtitle">No expenses recorded yet.</p>;
    }

    return expenseList.map(expense => (
      <div className="expense-row" key={expense._id}>
        <div className="expense-icon">₹</div>

        <div className="expense-info">
          <b>{expense.description}</b>

          <small>
            Paid by {expense.paidBy}
            {expense.date &&
              ` · ${new Date(expense.date).toLocaleDateString("en-IN")}`}
          </small>
        </div>

        <strong>{money(expense.amount)}</strong>

        <button
          type="button"
          disabled={busy}
          onClick={() => editExpense(expense)}
        >
          Edit
        </button>

        <button
          type="button"
          className="delete-btn"
          disabled={busy}
          onClick={() => deleteExpense(expense._id)}
        >
          Delete
        </button>
      </div>
    ));
  }

  // Dashboard
  function renderDashboard() {
    return (
      <>
        <section className="stats">
          <div className="stat-card">
            <p>Total Expenses</p>
            <h2>{money(total)}</h2>
            <small>All shared expenses</small>
          </div>

          <div className="stat-card">
            <p>Total Transactions</p>
            <h2>{expenses.length}</h2>
            <small>Recorded expenses</small>
          </div>

          <div className="stat-card">
            <p>Total People</p>
            <h2>{people.length}</h2>
            <small>Active participants</small>
          </div>
        </section>

        <section className="content">
          <div className="expense-panel">
            <h2>Recent Expenses</h2>
            <p className="subtitle">Your latest transactions</p>

            {renderExpenses(expenses.slice(0, 5))}
          </div>

          <div className="form-panel">
            <h2>
              {editingId ? "Edit Expense" : "Add New Expense"}
            </h2>

            <p className="subtitle">
              Record and manage shared expenses
            </p>

            <form onSubmit={saveExpense}>
              <label>Expense Description</label>

              <input
                placeholder="e.g. Dinner"
                value={description}
                onChange={e => setDescription(e.target.value)}
                required
              />

              <label>Amount (₹)</label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                required
              />

              <label>Paid By</label>

              <select
                value={paidBy}
                onChange={e => setPaidBy(e.target.value)}
                required
              >
                <option value="">Select a person</option>

                {people.map(person => (
                  <option key={person._id} value={person.name}>
                    {person.name}
                  </option>
                ))}
              </select>

              {!people.length && (
                <p className="subtitle">
                  Add a person before recording expenses.
                </p>
              )}

              <button
                type="submit"
                disabled={busy || !people.length}
              >
                {busy
                  ? "Please wait..."
                  : editingId
                    ? "Update Expense"
                    : "+ Add Expense"}
              </button>

              {editingId && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={resetExpenseForm}
                  style={{ marginTop: "10px" }}
                >
                  Cancel Edit
                </button>
              )}
            </form>
          </div>
        </section>
      </>
    );
  }

  // People page
  function renderPeople() {
    return (
      <section className="groups-layout">
        <div className="form-panel">
          <h2>Add New Person</h2>

          <p className="subtitle">
            Add participants to split expenses.
          </p>

          <form onSubmit={addPerson}>
            <label>Person Name</label>

            <input
              placeholder="e.g. Rahul"
              value={personName}
              onChange={e => setPersonName(e.target.value)}
              required
            />

            <button type="submit" disabled={busy}>
              {busy ? "Please wait..." : "+ Add Person"}
            </button>
          </form>
        </div>

        <div className="groups-list">
          <h2>People ({people.length})</h2>

          {!people.length && (
            <p className="subtitle">No people added yet.</p>
          )}

          {people.map(person => {
            const personExpenses = expenses.filter(
              expense => expense.paidBy === person.name
            );

            const personTotal = personExpenses.reduce(
              (sum, expense) => sum + Number(expense.amount),
              0
            );

            return (
              <div className="group-card" key={person._id}>
                <h3>{person.name}</h3>

                <div className="group-summary">
                  <span>{personExpenses.length} expenses</span>
                  <strong>{money(personTotal)}</strong>
                </div>

                <button
                  type="button"
                  className="delete-btn"
                  disabled={busy}
                  onClick={() => deletePerson(person)}
                >
                  Delete Person
                </button>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // Balances page
  function renderBalances() {
    const result = calculateBalances();

    return (
      <div className="expense-panel">
        <h2>Smart Balances</h2>

        <p className="subtitle">
          See who owes money and who should receive it.
        </p>

        {!people.length ? (
          <p className="subtitle">
            Add people to calculate balances.
          </p>
        ) : (
          <>
            <div className="balance-total">
              <p>Total Shared Expenses</p>
              <h2>{money(total)}</h2>

              <small>
                Average share: {money(total / people.length)}
              </small>
            </div>

            <h3 style={{ marginTop: "30px" }}>
              Individual Contributions
            </h3>

            <div className="balance-table">
              {result.balances.map(person => (
                <div className="balance-row" key={person.name}>
                  <div>
                    <b>{person.name}</b>

                    <small>
                      Paid {money(person.paid / 100)}
                      {" · "}
                      Share {money(person.share / 100)}
                    </small>
                  </div>

                  <strong
                    className={
                      person.balance >= 0
                        ? "positive-balance"
                        : "negative-balance"
                    }
                  >
                    {person.balance >= 0 ? "+" : "-"}
                    {money(Math.abs(person.balance) / 100)}
                  </strong>
                </div>
              ))}
            </div>

            <h3 style={{ marginTop: "30px" }}>
              Suggested Settlements
            </h3>

            {!result.settlements.length ? (
              <p className="subtitle">
                Everyone is settled up!
              </p>
            ) : (
              result.settlements.map((settlement, index) => (
                <div className="settlement-row" key={index}>
                  <span>
                    <b>{settlement.from}</b> pays{" "}
                    <b>{settlement.to}</b>
                  </span>

                  <strong>
                    {money(settlement.amount / 100)}
                  </strong>
                </div>
              ))
            )}
          </>
        )}
      </div>
    );
  }

  // Navigation
  function renderPage() {
    switch (activePage) {
      case "People":
        return renderPeople();

      case "Expenses":
        return (
          <div className="expense-panel">
            <h2>All Expenses</h2>
            <p className="subtitle">
              Manage your recorded expenses.
            </p>

            {renderExpenses()}
          </div>
        );

      case "Balances":
        return renderBalances();

      default:
        return renderDashboard();
    }
  }

  // Main interface
  return (
    <div className="app">
      <aside className="sidebar">
        <h2>
          Split<span>Easy.</span>
        </h2>

        <p className="menu-label">MENU</p>

        {["Dashboard", "People", "Expenses", "Balances"].map(
          page => (
            <div
              key={page}
              className={activePage === page ? "active" : ""}
              onClick={() => setActivePage(page)}
            >
              {page === "Dashboard" && "▦ "}
              {page === "People" && "👥 "}
              {page === "Expenses" && "💸 "}
              {page === "Balances" && "⚖ "}
              {page}
            </div>
          )
        )}

        <div className="profile">
          <div className="avatar">G</div>

          <div>
            <b>Gnana</b>
            <small>SplitEasy Workspace</small>
          </div>
        </div>
      </aside>

      <main className="main">
        <header>
          <div>
            <h1>{activePage}</h1>

            <p>
              {activePage === "Dashboard"
                ? "Welcome back! Here's your expense overview."
                : `Manage your ${activePage.toLowerCase()} here.`}
            </p>
          </div>

          <button
            type="button"
            disabled={loading || busy}
            onClick={refreshData}
          >
            Refresh Data
          </button>
        </header>

        {error && (
          <p
            role="alert"
            style={{
              color: "#dc2626",
              background: "#fee2e2",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "15px",
            }}
          >
            {error}
          </p>
        )}

        {message && (
          <p
            role="status"
            style={{
              color: "#15803d",
              background: "#dcfce7",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "15px",
            }}
          >
            {message}
          </p>
        )}

        {loading ? (
          <div className="expense-panel">
            <p>Loading data...</p>
          </div>
        ) : (
          renderPage()
        )}
      </main>
    </div>
  );
}

export default App;