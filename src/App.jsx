import { useState, useEffect } from "react";
import "./App.css";
import Login from "./Login";
import API from "./api";

function App() {
  // Authentication
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("accessToken"))
  );

  // Navigation
  const [activePage, setActivePage] = useState("Dashboard");

  // Groups
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [memberNames, setMemberNames] = useState("");
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [groupsError, setGroupsError] = useState("");

  // Expenses (temporary frontend data until expense API integration)
    const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    if (!isLoggedIn) return;

    async function fetchExpenses() {
      try {
        const response = await API.get("expenses/");

        const expenseList = response.data.expenses || [];

        setExpenses(expenseList.map(expense => ({
          id: expense.id,
          title: expense.title,
          amount: Number(expense.amount),
          paidBy: String(expense.paid_by),
          groupId: expense.group,
          description: expense.description
        })));
      } catch (error) {
        console.error("Failed to fetch expenses:", error);
      }
    }

    fetchExpenses();
  }, [isLoggedIn]);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [balanceGroupId, setBalanceGroupId] = useState("");
  const [balanceData, setBalanceData] = useState(null);
  const [balanceError, setBalanceError] = useState("");

  useEffect(() => {
    setBalanceData(null);
    setBalanceError("");

    if (!isLoggedIn || !balanceGroupId) return;

    let cancelled = false;

    async function fetchBalances() {
      try {
        const response = await API.get(
          `balances/group/${balanceGroupId}/`
        );

        if (!cancelled) {
          setBalanceData(response.data);
        }
      } catch (error) {
        if (!cancelled) {
          setBalanceError("Unable to load balances.");
        }
        console.error(error);
      }
    }

    fetchBalances();

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, balanceGroupId, expenses, groups]);

  // Fetch groups from Django
  useEffect(() => {
    async function fetchGroups() {
      setGroupsLoading(true);
      setGroupsError("");

      try {
  const response = await API.get("groups/");
  const data = response.data;

  const groupList = Array.isArray(data)
    ? data
    : Array.isArray(data.groups)
      ? data.groups
      : Array.isArray(data.results)
        ? data.results
        : [];

        setGroups(groupList);

        if (groupList.length > 0) {
          const firstGroupId = String(groupList[0].id);
          setSelectedGroupId(firstGroupId);
          setBalanceGroupId(firstGroupId);
        } else {
          setSelectedGroupId("");
          setBalanceGroupId("");
        }
      } catch (error) {
        console.error("Error fetching groups:", error);

        if (error.response?.status === 401) {
          setGroupsError(
            "Your login session has expired. Please log in again."
          );
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          setIsLoggedIn(false);
        } else {
          setGroupsError("Unable to load groups. Please try again.");
        }
      } finally {
        setGroupsLoading(false);
      }
    }

    if (isLoggedIn) {
      fetchGroups();
    }
  }, [isLoggedIn]);

  // All hooks are above this condition
  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }

  // Helpers
  function getMemberName(member) {
    if (typeof member === "string") {
      return member;
    }

    if (typeof member === "object" && member !== null) {
      return member.username || member.name || String(member.id);
    }

    return String(member);
  }

  function getGroupMembers(group) {
    if (Array.isArray(group?.member_details)) {
      return group.member_details.map(getMemberName);
    }

    return Array.isArray(group?.members)
      ? group.members.map(getMemberName)
      : [];
  }

  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  );

  const selectedGroup = groups.find(
    (group) => String(group.id) === String(selectedGroupId)
  );

  // Create group (frontend only for now)
  async function addGroup(e) {
    e.preventDefault();

    const name = groupName.trim();

    if (!name) return;

    if (groups.some(group =>
      group.name.toLowerCase() === name.toLowerCase()
    )) {
      alert("Group already exists.");
      return;
    }

    try {
      const response = await API.post("groups/create/", {
        name: name,
        description: "",
        members: []
      });

      const newGroup = response.data.group;

      setGroups(previous => [...previous, newGroup]);
      setSelectedGroupId(String(newGroup.id));
      setBalanceGroupId(String(newGroup.id));
      setGroupName("");
      setMemberNames("");

      alert("Group created successfully!");
    } catch (error) {
      console.error(error.response?.data || error);
      alert("Failed to create group.");
    }
  }
  // Delete group (frontend only for now)
  async function deleteGroup(id) {
    if (!window.confirm("Delete this group and its expenses?")) {
      return;
    }

    try {
      await API.delete(`groups/${id}/delete/`);

      setGroups(previous =>
        previous.filter(group => Number(group.id) !== Number(id))
      );

      setExpenses(previous =>
        previous.filter(expense =>
          Number(expense.groupId) !== Number(id)
        )
      );

      alert("Group deleted successfully!");
    } catch (error) {
      console.error(error.response?.data || error);
      alert("Failed to delete group.");
    }
  }
  // Add expense (frontend only for now)
  async function addExpense(e) {
    e.preventDefault();

    if (!title.trim() || Number(amount) <= 0 || !selectedGroup) {
      return;
    }

    try {
      await API.post("expenses/create/", {
        group: selectedGroup.id,
        title: title.trim(),
        amount: Number(amount).toFixed(2),
        description: ""
      });

      const response = await API.get("expenses/");

      setExpenses(response.data.expenses.map(expense => ({
        id: expense.id,
        title: expense.title,
        amount: Number(expense.amount),
        paidBy: String(expense.paid_by),
        groupId: expense.group,
        description: expense.description
      })));

      setTitle("");
      setAmount("");

      alert("Expense added successfully!");
    } catch (error) {
      console.error(error.response?.data || error);
      alert("Could not add or reload expenses. Check the expense list before retrying.");
    }
  }
  // Delete expense
  async function deleteExpense(id) {
    if (!window.confirm("Delete this expense?")) {
      return;
    }

    try {
      await API.delete(`expenses/${id}/delete/`);

      setExpenses(previous =>
        previous.filter(expense =>
          Number(expense.id) !== Number(id)
        )
      );

      alert("Expense deleted successfully!");
    } catch (error) {
      console.error(error.response?.data || error);
      alert("Failed to delete expense.");
    }
  }
  // Render expenses
  function renderExpenses(expenseList = expenses) {
    if (expenseList.length === 0) {
      return <p className="subtitle">No expenses recorded yet.</p>;
    }

    return expenseList.slice().reverse().map((expense) => {
      const group = groups.find(
        (item) => Number(item.id) === Number(expense.groupId)
      );

      return (
        <div className="expense-row" key={expense.id}>
          <div className="expense-icon">₹</div>

          <div className="expense-info">
            <b>{expense.title}</b>
            <small>
              Paid by {group?.member_details?.find(member => String(member.id) === String(expense.paidBy))?.username || expense.paidBy} · {group?.name || "Unknown group"}
            </small>
          </div>

          <strong>
            ₹{Number(expense.amount).toLocaleString("en-IN")}
          </strong>

          <button
            type="button"
            className="delete-btn"
            onClick={() => deleteExpense(expense.id)}
          >
            Delete
          </button>
        </div>
      );
    });
  }

  // Calculate balances (temporary frontend calculation)
  function calculateBalances(group) {
    if (!group) {
      return { total: 0, balances: [], settlements: [] };
    }

    const groupTotal = Number(balanceData?.total_expense || 0);

    const balances = (balanceData?.balances || []).map(person => ({
      member: person.username,
      paid: Number(person.total_paid),
      share: Number(person.share),
      balance: Number(person.net_balance)
    }));

const debtors = balances
      .filter((person) => person.balance < -0.005)
      .map((person) => ({
        member: person.member,
        amount: -person.balance,
      }));

    const creditors = balances
      .filter((person) => person.balance > 0.005)
      .map((person) => ({
        member: person.member,
        amount: person.balance,
      }));

    const settlements = [];
    let i = 0;
    let j = 0;

    while (i < debtors.length && j < creditors.length) {
      const amountToPay = Math.min(
        debtors[i].amount,
        creditors[j].amount
      );

      if (amountToPay > 0.005) {
        settlements.push({
          from: debtors[i].member,
          to: creditors[j].member,
          amount: amountToPay,
        });
      }

      debtors[i].amount -= amountToPay;
      creditors[j].amount -= amountToPay;

      if (debtors[i].amount < 0.005) i++;
      if (creditors[j].amount < 0.005) j++;
    }

    return {
      total: groupTotal,
      balances,
      settlements,
    };
  }

  // Dashboard
  function renderDashboard() {
    return (
      <>
        <section className="stats">
          <div className="stat-card">
            <p>Total Expenses</p>
            <h2>₹{total.toLocaleString("en-IN")}</h2>
            <small>Across all groups</small>
          </div>

          <div className="stat-card">
            <p>Total Transactions</p>
            <h2>{expenses.length}</h2>
            <small>Recorded expenses</small>
          </div>

          <div className="stat-card">
            <p>My Groups</p>
            <h2>{groups.length}</h2>
            <small>Active groups</small>
          </div>
        </section>

        <section className="content">
          <div className="expense-panel">
            <h2>Recent Expenses</h2>
            <p className="subtitle">Your latest transactions</p>
            {renderExpenses()}
          </div>

          <div className="form-panel">
            <h2>Add New Expense</h2>
            <p className="subtitle">Record a group expense</p>

            <form onSubmit={addExpense}>
              <label>Expense Name</label>
              <input
                placeholder="e.g. Shopping"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <label>Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />

              <label>Select Group</label>
              <select
                value={selectedGroupId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedGroupId(id);

                  const group = groups.find(
                    (item) => String(item.id) === id
                  );

                  setPaidBy(getGroupMembers(group)[0] || "");
                }}
                required
                disabled={groups.length === 0}
              >
                {groups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>

              <label>Paid By</label>
              <input
                type="text"
                value="You (logged-in user)"
                readOnly
              />

              <button type="submit" disabled={!groups.length}>
                Add Expense
              </button>
            </form>
          </div>
        </section>
      </>
    );
  }

  // Groups page
  async function addMember(groupId) {
    const username = window.prompt("Enter the registered username:");

    if (!username || !username.trim()) return;

    try {
      await API.post(`groups/${groupId}/add-member/`, {
        username: username.trim()
      });

      const response = await API.get("groups/");
      setGroups(response.data.groups);

      alert("Member added successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to add or reload members. Check the group before retrying."
      );
    }
  }

  function renderGroups() {
    return (
      <section className="groups-layout">
        <div className="form-panel">
          <h2>Create New Group</h2>

          <form onSubmit={addGroup}>
            <label>Group Name</label>
            <input
              placeholder="e.g. Goa Trip"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              required
            />

            <p className="subtitle">
  You are automatically added as a member.
  Add other members after creating the group.
</p>

            <button type="submit">+ Create Group</button>
          </form>
        </div>

        <div className="groups-list">
          <h2>My Groups ({groups.length})</h2>

          {groupsLoading && (
            <p className="subtitle">Loading groups...</p>
          )}

          {groupsError && (
            <p className="subtitle">{groupsError}</p>
          )}

          {!groupsLoading && !groupsError && groups.length === 0 && (
            <p className="subtitle">No groups found. Create your first group.</p>
          )}

          {groups.map((group) => {
            const groupExpenses = expenses.filter(
              (expense) => Number(expense.groupId) === Number(group.id)
            );

            const groupTotal = groupExpenses.reduce(
              (sum, expense) => sum + Number(expense.amount),
              0
            );

            return (
              <div className="group-card" key={group.id}>
                <h3>{group.name}</h3>
                <p>{getGroupMembers(group).join(", ")}</p>

                <div className="group-summary">
                  <span>{groupExpenses.length} expenses</span>
                  <strong>
                    ₹{groupTotal.toLocaleString("en-IN")}
                  </strong>
                </div>

                <button
                    type="button"
                    style={{ marginRight: "10px" }}
                    onClick={() => addMember(group.id)}
                  >
                    + Add Member
                  </button>

<button
                  type="button"
                  className="delete-btn"
                  onClick={() => deleteGroup(group.id)}
                >
                  Delete Group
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
    const group = groups.find(
      (item) => String(item.id) === String(balanceGroupId)
    );

    const result = calculateBalances(group);

    return (
      <div className="expense-panel">
        <h2>Smart Balances</h2>
        <p className="subtitle">
          See who owes money and who should receive it.
        </p>

        <label>Select Group</label>

        <select
          value={balanceGroupId}
          onChange={(e) => setBalanceGroupId(e.target.value)}
          style={{ maxWidth: "350px", marginTop: "12px" }}
          disabled={groups.length === 0}
        >
          {groups.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

        {!group ? (
          <p className="subtitle" style={{ marginTop: "25px" }}>
            Create a group to view balances.
          </p>
        ) : (
          <>
            <div className="balance-total">
              <p>Total Group Expenses</p>
              <h2>
                ₹{result.total.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </h2>
            </div>

            <h3 style={{ marginTop: "30px" }}>
              Individual Contributions
            </h3>

            <div className="balance-table">
              {result.balances.map((person) => (
                <div className="balance-row" key={person.member}>
                  <div>
                    <b>{person.member}</b>
                    <small>
                      Paid ₹{person.paid.toFixed(2)} · Share ₹
                      {person.share.toFixed(2)}
                    </small>
                  </div>

                  <strong
                    className={
                      person.balance >= -0.005
                        ? "positive-balance"
                        : "negative-balance"
                    }
                  >
                    {person.balance >= -0.005 ? "+" : "-"}₹
                    {Math.abs(person.balance).toFixed(2)}
                  </strong>
                </div>
              ))}
            </div>

            <h3 style={{ marginTop: "30px" }}>
              Suggested Settlements
            </h3>

            {result.settlements.length === 0 ? (
              <p className="subtitle" style={{ marginTop: "15px" }}>
                {balanceError || (!balanceData ? "Loading balances..." : "Everyone is settled up!")}
              </p>
            ) : (
              result.settlements.map((settlement, index) => (
                <div className="settlement-row" key={index}>
                  <span>
                    <b>{settlement.from}</b> pays <b>{settlement.to}</b>
                  </span>

                  <strong>
                    ₹{settlement.amount.toFixed(2)}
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
      case "Dashboard":
        return renderDashboard();

      case "My Groups":
        return renderGroups();

      case "Expenses":
        return (
          <div className="expense-panel">
            <h2>All Expenses</h2>
            {renderExpenses()}
          </div>
        );

      case "Balances":
        return renderBalances();

      default:
        return renderDashboard();
    }
  }

  // Main UI
  return (
    <div className="app">
      <aside className="sidebar">
        <h2>
          Split<span>Easy.</span>
        </h2>

        <p className="menu-label">MENU</p>

        {["Dashboard", "My Groups", "Expenses", "Balances"].map(
          (page) => (
            <div
              key={page}
              className={activePage === page ? "active" : ""}
              onClick={() => setActivePage(page)}
            >
              {page === "Dashboard" && "▦ "}
              {page === "My Groups" && "👥 "}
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
            <small>Personal Account</small>
          </div>
        </div>
      <button
          type="button"
          style={{
            width: "100%",
            marginTop: "15px",
            background: "#dc2626",
            color: "white"
          }}
          onClick={async () => {
            try {
              await API.post("logout/", {
                refresh: localStorage.getItem("refreshToken")
              });
            } catch (error) {
              console.error("Server logout failed:", error);
            } finally {
              localStorage.removeItem("accessToken");
              localStorage.removeItem("refreshToken");
              window.location.reload();
            }
          }}
        >
          Logout
        </button>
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

          {activePage === "Dashboard" && (
            <button
              onClick={() =>
                document
                  .querySelector('input[placeholder="e.g. Shopping"]')
                  ?.focus()
              }
            >
              + Add Expense
            </button>
          )}
        </header>

        {renderPage()}
      </main>
    </div>
  );
}

export default App;












