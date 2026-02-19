// import { useState, useEffect } from "react";
// import "./App.css";

// const API = "http://localhost:5000";

// export default function App() {
//   const [members, setMembers] = useState([]);
//   const [expenses, setExpenses] = useState([]);
//   const [debts, setDebts] = useState([]);
//   const [activeTab, setActiveTab] = useState("dashboard");
//   const [filterMember, setFilterMember] = useState("all");

//   const [newMember, setNewMember] = useState("");
//   const [expense, setExpense] = useState({ paidBy: "", amount: "", description: "", splitType: "equal" });
//   const [customSplits, setCustomSplits] = useState({});
//   const [message, setMessage] = useState({ text: "", type: "" });

//   const fetchAll = async () => {
//     const [m, e, d] = await Promise.all([
//       fetch(`${API}/members`).then(r => r.json()),
//       fetch(`${API}/expenses`).then(r => r.json()),
//       fetch(`${API}/debts`).then(r => r.json()),
//     ]);
//     setMembers(m);
//     setExpenses(e);
//     setDebts(d);
//   };

//   useEffect(() => { fetchAll(); }, []);

//   // When members change, reset custom splits with 0 for each
//   useEffect(() => {
//     const init = {};
//     members.forEach(m => { init[m] = ""; });
//     setCustomSplits(init);
//   }, [members]);

//   // When payer or amount changes in equal mode, no extra work needed
//   // When switching to custom, pre-fill equal amounts as starting point
//   const handleSplitTypeChange = (type) => {
//     setExpense(prev => ({ ...prev, splitType: type }));
//     if (type === "custom" && expense.amount && members.length > 0) {
//       const share = (parseFloat(expense.amount) / members.length).toFixed(2);
//       const prefilled = {};
//       members.forEach(m => { prefilled[m] = m === expense.paidBy ? "0" : share; });
//       setCustomSplits(prefilled);
//     }
//   };

//   const handleAmountChange = (val) => {
//     setExpense(prev => ({ ...prev, amount: val }));
//     // Auto-update custom splits if already in custom mode
//     if (expense.splitType === "custom" && val && members.length > 0) {
//       const share = (parseFloat(val) / members.length).toFixed(2);
//       const updated = {};
//       members.forEach(m => { updated[m] = m === expense.paidBy ? "0" : share; });
//       setCustomSplits(updated);
//     }
//   };

//   const handlePayerChange = (payer) => {
//     setExpense(prev => ({ ...prev, paidBy: payer }));
//     if (expense.splitType === "custom") {
//       setCustomSplits(prev => ({ ...prev, [payer]: "0" }));
//     }
//   };

//   const customTotal = members
//     .filter(m => m !== expense.paidBy)
//     .reduce((sum, m) => sum + (parseFloat(customSplits[m]) || 0), 0);

//   const remaining = expense.amount
//     ? Math.round((parseFloat(expense.amount) - customTotal) * 100) / 100
//     : 0;

//   const showMsg = (text, type = "success") => {
//     setMessage({ text, type });
//     setTimeout(() => setMessage({ text: "", type: "" }), 3000);
//   };

//   const addMember = async () => {
//     if (!newMember.trim()) return;
//     const res = await fetch(`${API}/members`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ name: newMember.trim() }),
//     });
//     const data = await res.json();
//     if (res.ok) {
//       showMsg(`Member "${newMember.trim()}" added!`);
//       setNewMember("");
//       fetchAll();
//     } else {
//       showMsg(data.error, "error");
//     }
//   };

//   const addExpense = async () => {
//     if (!expense.paidBy || !expense.amount || !expense.description) {
//       showMsg("All fields required", "error");
//       return;
//     }

//     if (expense.splitType === "custom") {
//       if (Math.abs(remaining) > 0.02) {
//         showMsg(`Splits must add up to ₹${expense.amount}. Remaining: ₹${remaining}`, "error");
//         return;
//       }
//     }

//     const body = {
//       paidBy: expense.paidBy,
//       amount: expense.amount,
//       description: expense.description,
//       splitType: expense.splitType,
//     };
//     if (expense.splitType === "custom") {
//       body.splits = customSplits;
//     }

//     const res = await fetch(`${API}/expenses`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(body),
//     });
//     const data = await res.json();
//     if (res.ok) {
//       showMsg("Expense added!");
//       setExpense({ paidBy: "", amount: "", description: "", splitType: "equal" });
//       const reset = {};
//       members.forEach(m => { reset[m] = ""; });
//       setCustomSplits(reset);
//       fetchAll();
//     } else {
//       showMsg(data.error, "error");
//     }
//   };

//   const filteredDebts = filterMember === "all"
//     ? debts
//     : debts.filter(d => d.from === filterMember || d.to === filterMember);

//   return (
//     <div className="app">
//       <header className="header">
//         <h1>💸 Expense Sharing</h1>
//         <p>Track who owes whom, automatically</p>
//       </header>

//       {message.text && (
//         <div className={`message ${message.type}`}>{message.text}</div>
//       )}

//       <nav className="tabs">
//         {["dashboard", "members", "add-expense", "transactions"].map(tab => (
//           <button
//             key={tab}
//             className={activeTab === tab ? "tab active" : "tab"}
//             onClick={() => setActiveTab(tab)}
//           >
//             {tab === "dashboard" && "📊 Dashboard"}
//             {tab === "members" && "👥 Members"}
//             {tab === "add-expense" && "➕ Add Expense"}
//             {tab === "transactions" && "📋 Transactions"}
//           </button>
//         ))}
//       </nav>

//       <main className="content">

//         {/* DASHBOARD */}
//         {activeTab === "dashboard" && (
//           <div className="section">
//             <h2>Pair-wise Debts</h2>
//             <div className="filter-row">
//               <label>Filter by member: </label>
//               <select value={filterMember} onChange={e => setFilterMember(e.target.value)}>
//                 <option value="all">All Members</option>
//                 {members.map(m => <option key={m} value={m}>{m}</option>)}
//               </select>
//             </div>
//             {filteredDebts.length === 0 ? (
//               <div className="empty">No debts — everyone is settled up! 🎉</div>
//             ) : (
//               <div className="debt-list">
//                 {filteredDebts.map((d, i) => (
//                   <div key={i} className="debt-card">
//                     <span className="debtor red">{d.from}</span>
//                     <span className="arrow">→ owes →</span>
//                     <span className="creditor green">{d.to}</span>
//                     <span className="amount">₹{d.amount.toFixed(2)}</span>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         )}

//         {/* MEMBERS */}
//         {activeTab === "members" && (
//           <div className="section">
//             <h2>Group Members</h2>
//             <div className="form-row">
//               <input
//                 placeholder="Enter member name"
//                 value={newMember}
//                 onChange={e => setNewMember(e.target.value)}
//                 onKeyDown={e => e.key === "Enter" && addMember()}
//               />
//               <button className="btn primary" onClick={addMember}>Add Member</button>
//             </div>
//             {members.length === 0 ? (
//               <div className="empty">No members yet. Add some above!</div>
//             ) : (
//               <ul className="member-list">
//                 {members.map(m => (
//                   <li key={m} className="member-item">
//                     <span className="avatar">{m[0].toUpperCase()}</span>
//                     <span>{m}</span>
//                   </li>
//                 ))}
//               </ul>
//             )}
//           </div>
//         )}

//         {/* ADD EXPENSE */}
//         {activeTab === "add-expense" && (
//           <div className="section">
//             <h2>Add New Expense</h2>
//             {members.length < 2 ? (
//               <div className="empty">Add at least 2 members before adding expenses.</div>
//             ) : (
//               <div className="form-card">
//                 <div className="form-group">
//                   <label>Paid By</label>
//                   <select value={expense.paidBy} onChange={e => handlePayerChange(e.target.value)}>
//                     <option value="">-- Select member --</option>
//                     {members.map(m => <option key={m} value={m}>{m}</option>)}
//                   </select>
//                 </div>

//                 <div className="form-group">
//                   <label>Amount (₹)</label>
//                   <input
//                     type="number"
//                     placeholder="e.g. 500"
//                     value={expense.amount}
//                     onChange={e => handleAmountChange(e.target.value)}
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label>Description</label>
//                   <input
//                     placeholder="e.g. Dinner at restaurant"
//                     value={expense.description}
//                     onChange={e => setExpense({ ...expense, description: e.target.value })}
//                   />
//                 </div>

//                 {/* SPLIT TYPE TOGGLE */}
//                 <div className="form-group">
//                   <label>Split Type</label>
//                   <div className="split-toggle">
//                     <button
//                       className={`toggle-btn ${expense.splitType === "equal" ? "active" : ""}`}
//                       onClick={() => handleSplitTypeChange("equal")}
//                     >
//                       ⚖️ Equal Split
//                     </button>
//                     <button
//                       className={`toggle-btn ${expense.splitType === "custom" ? "active" : ""}`}
//                       onClick={() => handleSplitTypeChange("custom")}
//                     >
//                       ✏️ Custom Split
//                     </button>
//                   </div>
//                 </div>

//                 {/* EQUAL SPLIT PREVIEW */}
//                 {expense.splitType === "equal" && (
//                   <div className="note">
//                     Split equally among all {members.length} members —{" "}
//                     <strong>₹{expense.amount ? (parseFloat(expense.amount) / members.length).toFixed(2) : "0.00"}</strong> each
//                   </div>
//                 )}

//                 {/* CUSTOM SPLIT INPUTS */}
//                 {expense.splitType === "custom" && (
//                   <div className="custom-splits">
//                     <div className="custom-splits-header">
//                       <span>Member</span>
//                       <span>Owes (₹)</span>
//                     </div>
//                     {members.map(m => (
//                       <div key={m} className={`split-row ${m === expense.paidBy ? "payer-row" : ""}`}>
//                         <span className="split-name">
//                           <span className="avatar small">{m[0].toUpperCase()}</span>
//                           {m}
//                           {m === expense.paidBy && <span className="payer-tag">paid</span>}
//                         </span>
//                         <input
//                           type="number"
//                           className="split-input"
//                           placeholder="0.00"
//                           value={m === expense.paidBy ? "0" : (customSplits[m] || "")}
//                           disabled={m === expense.paidBy}
//                           onChange={e => setCustomSplits(prev => ({ ...prev, [m]: e.target.value }))}
//                         />
//                       </div>
//                     ))}

//                     {/* Running total indicator */}
//                     <div className={`split-total ${Math.abs(remaining) < 0.02 ? "balanced" : "unbalanced"}`}>
//                       <span>Total assigned: ₹{customTotal.toFixed(2)} / ₹{parseFloat(expense.amount || 0).toFixed(2)}</span>
//                       {Math.abs(remaining) < 0.02
//                         ? <span className="balanced-tag">✓ Balanced</span>
//                         : <span className="remaining-tag">₹{Math.abs(remaining).toFixed(2)} {remaining > 0 ? "left" : "over"}</span>
//                       }
//                     </div>
//                   </div>
//                 )}

//                 <button className="btn primary full" onClick={addExpense}>Add Expense</button>
//               </div>
//             )}
//           </div>
//         )}

//         {/* TRANSACTIONS */}
//         {activeTab === "transactions" && (
//           <div className="section">
//             <h2>Transaction History</h2>
//             {expenses.length === 0 ? (
//               <div className="empty">No expenses recorded yet.</div>
//             ) : (
//               <div className="transaction-list">
//                 {[...expenses].reverse().map(exp => (
//                   <div key={exp.id} className="transaction-card">
//                     <div className="txn-top">
//                       <span className="txn-desc">{exp.description}</span>
//                       <span className="txn-amount">₹{exp.amount.toFixed(2)}</span>
//                     </div>
//                     <div className="txn-bottom">
//                       <span>Paid by <strong>{exp.paidBy}</strong></span>
//                       <div className="txn-right">
//                         <span className={`split-badge ${exp.splitType}`}>
//                           {exp.splitType === "equal" ? "⚖️ Equal" : "✏️ Custom"}
//                         </span>
//                         <span className="txn-date">{new Date(exp.date).toLocaleDateString()}</span>
//                       </div>
//                     </div>
//                     {/* Show per-member split breakdown */}
//                     {exp.splits && (
//                       <div className="txn-breakdown">
//                         {Object.entries(exp.splits)
//                           .filter(([, amt]) => amt > 0)
//                           .map(([name, amt]) => (
//                             <span key={name} className="breakdown-chip">
//                               {name}: ₹{amt.toFixed(2)}
//                             </span>
//                           ))}
//                       </div>
//                     )}
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         )}

//       </main>
//     </div>
//   );
// }









import { useState, useEffect } from "react";
import "./App.css";

const API = "http://localhost:5000";

export default function App() {
  const [members, setMembers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [debts, setDebts] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [filterMember, setFilterMember] = useState("all");

  const [newMember, setNewMember] = useState("");
  const [expense, setExpense] = useState({ paidBy: "", amount: "", description: "", splitType: "equal" });
  const [customSplits, setCustomSplits] = useState({});
  const [message, setMessage] = useState({ text: "", type: "" });

  const fetchAll = async () => {
    const [m, e, d] = await Promise.all([
      fetch(`${API}/members`).then(r => r.json()),
      fetch(`${API}/expenses`).then(r => r.json()),
      fetch(`${API}/debts`).then(r => r.json()),
    ]);
    setMembers(m);
    setExpenses(e);
    setDebts(d);
  };

  useEffect(() => { fetchAll(); }, []);

  // When members change, reset custom splits with 0 for each
  useEffect(() => {
    const init = {};
    members.forEach(m => { init[m] = ""; });
    setCustomSplits(init);
  }, [members]);

  // Pre-fill equal shares for ALL members including payer
  const prefillEqual = (amount, payer, memberList) => {
    if (!amount || memberList.length === 0) return {};
    const share = (parseFloat(amount) / memberList.length).toFixed(2);
    const filled = {};
    memberList.forEach(m => { filled[m] = share; });
    return filled;
  };

  const handleSplitTypeChange = (type) => {
    setExpense(prev => ({ ...prev, splitType: type }));
    if (type === "custom") {
      setCustomSplits(prefillEqual(expense.amount, expense.paidBy, members));
    }
  };

  const handleAmountChange = (val) => {
    setExpense(prev => ({ ...prev, amount: val }));
    if (expense.splitType === "custom") {
      setCustomSplits(prefillEqual(val, expense.paidBy, members));
    }
  };

  const handlePayerChange = (payer) => {
    setExpense(prev => ({ ...prev, paidBy: payer }));
    // No need to zero out — payer just has their own share like everyone else
  };

  // Total of ALL members' splits (including payer's own share)
  const customTotal = members.reduce((sum, m) => sum + (parseFloat(customSplits[m]) || 0), 0);

  const remaining = expense.amount
    ? Math.round((parseFloat(expense.amount) - customTotal) * 100) / 100
    : 0;

  const showMsg = (text, type = "success") => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "" }), 3000);
  };

  const addMember = async () => {
    if (!newMember.trim()) return;
    const res = await fetch(`${API}/members`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newMember.trim() }),
    });
    const data = await res.json();
    if (res.ok) {
      showMsg(`Member "${newMember.trim()}" added!`);
      setNewMember("");
      fetchAll();
    } else {
      showMsg(data.error, "error");
    }
  };

  const addExpense = async () => {
    if (!expense.paidBy || !expense.amount || !expense.description) {
      showMsg("All fields required", "error");
      return;
    }

    if (expense.splitType === "custom") {
      if (Math.abs(remaining) > 0.02) {
        showMsg(`Splits must add up to ₹${expense.amount}. Remaining: ₹${remaining}`, "error");
        return;
      }
    }

    const body = {
      paidBy: expense.paidBy,
      amount: expense.amount,
      description: expense.description,
      splitType: expense.splitType,
    };
    if (expense.splitType === "custom") {
      body.splits = customSplits;
    }

    const res = await fetch(`${API}/expenses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (res.ok) {
      showMsg("Expense added!");
      setExpense({ paidBy: "", amount: "", description: "", splitType: "equal" });
      const reset = {};
      members.forEach(m => { reset[m] = ""; });
      setCustomSplits(reset);
      fetchAll();
    } else {
      showMsg(data.error, "error");
    }
  };

  const filteredDebts = filterMember === "all"
    ? debts
    : debts.filter(d => d.from === filterMember || d.to === filterMember);

  return (
    <div className="app">
      <header className="header">
        <h1>💸 Expense Sharing</h1>
        <p>Track who owes whom, automatically</p>
      </header>

      {message.text && (
        <div className={`message ${message.type}`}>{message.text}</div>
      )}

      <nav className="tabs">
        {["dashboard", "members", "add-expense", "transactions"].map(tab => (
          <button
            key={tab}
            className={activeTab === tab ? "tab active" : "tab"}
            onClick={() => setActiveTab(tab)}
          >
            {tab === "dashboard" && "📊 Dashboard"}
            {tab === "members" && "👥 Members"}
            {tab === "add-expense" && "➕ Add Expense"}
            {tab === "transactions" && "📋 Transactions"}
          </button>
        ))}
      </nav>

      <main className="content">

        {/* DASHBOARD */}
        {activeTab === "dashboard" && (
          <div className="section">
            <h2>Pair-wise Debts</h2>
            <div className="filter-row">
              <label>Filter by member: </label>
              <select value={filterMember} onChange={e => setFilterMember(e.target.value)}>
                <option value="all">All Members</option>
                {members.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            {filteredDebts.length === 0 ? (
              <div className="empty">No debts — everyone is settled up! 🎉</div>
            ) : (
              <div className="debt-list">
                {filteredDebts.map((d, i) => (
                  <div key={i} className="debt-card">
                    <span className="debtor red">{d.from}</span>
                    <span className="arrow">→ owes →</span>
                    <span className="creditor green">{d.to}</span>
                    <span className="amount">₹{d.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MEMBERS */}
        {activeTab === "members" && (
          <div className="section">
            <h2>Group Members</h2>
            <div className="form-row">
              <input
                placeholder="Enter member name"
                value={newMember}
                onChange={e => setNewMember(e.target.value)}
                onKeyDown={e => e.key === "Enter" && addMember()}
              />
              <button className="btn primary" onClick={addMember}>Add Member</button>
            </div>
            {members.length === 0 ? (
              <div className="empty">No members yet. Add some above!</div>
            ) : (
              <ul className="member-list">
                {members.map(m => (
                  <li key={m} className="member-item">
                    <span className="avatar">{m[0].toUpperCase()}</span>
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* ADD EXPENSE */}
        {activeTab === "add-expense" && (
          <div className="section">
            <h2>Add New Expense</h2>
            {members.length < 2 ? (
              <div className="empty">Add at least 2 members before adding expenses.</div>
            ) : (
              <div className="form-card">
                <div className="form-group">
                  <label>Paid By</label>
                  <select value={expense.paidBy} onChange={e => handlePayerChange(e.target.value)}>
                    <option value="">-- Select member --</option>
                    {members.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label>Amount (₹)</label>
                  <input
                    type="number"
                    placeholder="e.g. 500"
                    value={expense.amount}
                    onChange={e => handleAmountChange(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <input
                    placeholder="e.g. Dinner at restaurant"
                    value={expense.description}
                    onChange={e => setExpense({ ...expense, description: e.target.value })}
                  />
                </div>

                {/* SPLIT TYPE TOGGLE */}
                <div className="form-group">
                  <label>Split Type</label>
                  <div className="split-toggle">
                    <button
                      className={`toggle-btn ${expense.splitType === "equal" ? "active" : ""}`}
                      onClick={() => handleSplitTypeChange("equal")}
                    >
                      ⚖️ Equal Split
                    </button>
                    <button
                      className={`toggle-btn ${expense.splitType === "custom" ? "active" : ""}`}
                      onClick={() => handleSplitTypeChange("custom")}
                    >
                      ✏️ Custom Split
                    </button>
                  </div>
                </div>

                {/* EQUAL SPLIT PREVIEW */}
                {expense.splitType === "equal" && (
                  <div className="note">
                    Split equally among all {members.length} members —{" "}
                    <strong>₹{expense.amount ? (parseFloat(expense.amount) / members.length).toFixed(2) : "0.00"}</strong> each
                  </div>
                )}

                {/* CUSTOM SPLIT INPUTS */}
                {expense.splitType === "custom" && (
                  <div className="custom-splits">
                    <div className="custom-splits-header">
                      <span>Member</span>
                      <span>Owes (₹)</span>
                    </div>
                    {members.map(m => (
                      <div key={m} className={`split-row ${m === expense.paidBy ? "payer-row" : ""}`}>
                        <span className="split-name">
                          <span className="avatar small">{m[0].toUpperCase()}</span>
                          {m}
                          {m === expense.paidBy && <span className="payer-tag">paid</span>}
                        </span>
                        <input
                          type="number"
                          className="split-input"
                          placeholder="0.00"
                          value={customSplits[m] || ""}
                          onChange={e => setCustomSplits(prev => ({ ...prev, [m]: e.target.value }))}
                        />
                      </div>
                    ))}

                    {/* Running total indicator */}
                    <div className={`split-total ${Math.abs(remaining) < 0.02 ? "balanced" : "unbalanced"}`}>
                      <span>Total assigned: ₹{customTotal.toFixed(2)} / ₹{parseFloat(expense.amount || 0).toFixed(2)}</span>
                      {Math.abs(remaining) < 0.02
                        ? <span className="balanced-tag">✓ Balanced</span>
                        : <span className="remaining-tag">₹{Math.abs(remaining).toFixed(2)} {remaining > 0 ? "left" : "over"}</span>
                      }
                    </div>
                  </div>
                )}

                <button className="btn primary full" onClick={addExpense}>Add Expense</button>
              </div>
            )}
          </div>
        )}

        {/* TRANSACTIONS */}
        {activeTab === "transactions" && (
          <div className="section">
            <h2>Transaction History</h2>
            {expenses.length === 0 ? (
              <div className="empty">No expenses recorded yet.</div>
            ) : (
              <div className="transaction-list">
                {[...expenses].reverse().map(exp => (
                  <div key={exp.id} className="transaction-card">
                    <div className="txn-top">
                      <span className="txn-desc">{exp.description}</span>
                      <span className="txn-amount">₹{exp.amount.toFixed(2)}</span>
                    </div>
                    <div className="txn-bottom">
                      <span>Paid by <strong>{exp.paidBy}</strong></span>
                      <div className="txn-right">
                        <span className={`split-badge ${exp.splitType}`}>
                          {exp.splitType === "equal" ? "⚖️ Equal" : "✏️ Custom"}
                        </span>
                        <span className="txn-date">{new Date(exp.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                    {/* Show per-member split breakdown */}
                    {exp.splits && (
                      <div className="txn-breakdown">
                        {Object.entries(exp.splits)
                          .filter(([, amt]) => amt > 0)
                          .map(([name, amt]) => (
                            <span key={name} className="breakdown-chip">
                              {name}: ₹{amt.toFixed(2)}
                            </span>
                          ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}