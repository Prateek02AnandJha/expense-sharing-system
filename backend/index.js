// const express = require('express');
// const fs = require('fs');
// const path = require('path');
// const cors = require('cors');

// const app = express();
// app.use(cors());
// app.use(express.json());

// const DATA_FILE = path.join(__dirname, 'data.json');

// function initData() {
//   if (!fs.existsSync(DATA_FILE)) {
//     fs.writeFileSync(DATA_FILE, JSON.stringify({ members: [], expenses: [] }, null, 2));
//   }
// }

// function readData() {
//   initData();
//   return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
// }

// function writeData(data) {
//   fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
// }

// // Calculate pair-wise debts from all expenses
// // Each expense has a "splits" object: { memberName: amountTheyOwe }
// function calculateDebts(members, expenses) {
//   const net = {};
//   members.forEach(m => {
//     net[m] = {};
//     members.forEach(n => { if (m !== n) net[m][n] = 0; });
//   });

//   expenses.forEach(exp => {
//     const paidBy = exp.paidBy;
//     const splits = exp.splits;

//     Object.entries(splits).forEach(([member, owedAmount]) => {
//       if (member !== paidBy && owedAmount > 0) {
//         net[member][paidBy] = (net[member][paidBy] || 0) + owedAmount;
//         net[paidBy][member] = (net[paidBy][member] || 0) - owedAmount;
//       }
//     });
//   });

//   const debts = [];
//   const seen = new Set();
//   members.forEach(a => {
//     members.forEach(b => {
//       if (a !== b) {
//         const key = [a, b].sort().join('|');
//         if (!seen.has(key)) {
//           seen.add(key);
//           const netAB = (net[a][b] || 0);
//           if (Math.abs(netAB) > 0.001) {
//             if (netAB > 0) {
//               debts.push({ from: a, to: b, amount: Math.round(netAB * 100) / 100 });
//             } else {
//               debts.push({ from: b, to: a, amount: Math.round(-netAB * 100) / 100 });
//             }
//           }
//         }
//       }
//     });
//   });
//   return debts;
// }

// // POST /members
// app.post('/members', (req, res) => {
//   const { name } = req.body;
//   if (!name || !name.trim())
//     return res.status(400).json({ error: 'Name is required' });

//   const data = readData();
//   const trimmed = name.trim();

//   // Prevent duplicates (case-insensitive)
//   const exists = data.members.some(
//     m => m.toLowerCase() === trimmed.toLowerCase()
//   );

//   if (exists)
//     return res.status(400).json({ error: 'Member already exists' });

//   data.members.push(trimmed);
//   writeData(data);

//   res.json({ message: 'Member added', members: data.members });
// });


// // GET /members
// app.get('/members', (req, res) => {
//   const data = readData();
//   res.json(data.members);
// });

// // POST /expenses
// // Body: { paidBy, amount, description, splitType: "equal"|"custom", splits?: { name: amount } }
// app.post('/expenses', (req, res) => {
//   const { paidBy, amount, description, splitType, splits } = req.body;

//   if (!paidBy || !amount || !description || !splitType) {
//     return res.status(400).json({ error: 'paidBy, amount, description, and splitType are required' });
//   }

//   const data = readData();
//   if (!data.members.includes(paidBy)) return res.status(400).json({ error: 'Payer is not a member' });
//   if (data.members.length < 2) return res.status(400).json({ error: 'Need at least 2 members' });

//   const totalAmount = parseFloat(amount);
//   let finalSplits = {};

//   if (splitType === 'equal') {
//     const share = totalAmount / data.members.length;
//     data.members.forEach(m => {
//       finalSplits[m] = m === paidBy ? 0 : Math.round(share * 100) / 100;
//     });

//   } else if (splitType === 'custom') {
//     if (!splits || typeof splits !== 'object') {
//       return res.status(400).json({ error: 'Custom splits object is required' });
//     }
//     for (const m of data.members) {
//       if (splits[m] === undefined || splits[m] === null) {
//         return res.status(400).json({ error: `Split amount missing for member: ${m}` });
//       }
//       if (isNaN(parseFloat(splits[m])) || parseFloat(splits[m]) < 0) {
//         return res.status(400).json({ error: `Invalid split amount for member: ${m}` });
//       }
//     }
//     const sumOfOwed = data.members
//       .filter(m => m !== paidBy)
//       .reduce((sum, m) => sum + parseFloat(splits[m]), 0);

//     if (Math.abs(sumOfOwed - totalAmount) > 0.02) {
//       return res.status(400).json({
//         error: `Custom splits sum (${sumOfOwed.toFixed(2)}) must equal total amount (${totalAmount.toFixed(2)})`
//       });
//     }
//     data.members.forEach(m => {
//       finalSplits[m] = m === paidBy ? 0 : Math.round(parseFloat(splits[m]) * 100) / 100;
//     });

//   } else {
//     return res.status(400).json({ error: 'splitType must be "equal" or "custom"' });
//   }

//   const expense = {
//     id: Date.now(),
//     paidBy,
//     amount: totalAmount,
//     description,
//     splitType,
//     splits: finalSplits,
//     date: new Date().toISOString()
//   };

//   data.expenses.push(expense);
//   writeData(data);
//   res.json({ message: 'Expense added', expense });
// });

// // GET /expenses
// app.get('/expenses', (req, res) => {
//   const data = readData();
//   res.json(data.expenses);
// });

// // GET /debts
// app.get('/debts', (req, res) => {
//   const data = readData();
//   const debts = calculateDebts(data.members, data.expenses);
//   res.json(debts);
// });

// // GET /transactions
// app.get('/transactions', (req, res) => {
//   const data = readData();
//   res.json(data.expenses);
// });

// // DELETE /members/:name
// app.delete('/members/:name', (req, res) => {
//   const name = req.params.name;

//   const data = readData();

//   if (!data.members.includes(name)) {
//     return res.status(404).json({ error: "Member not found" });
//   }

//   // Remove member
//   data.members = data.members.filter(m => m !== name);

//   // Also remove related expenses (important!)
//   data.expenses = data.expenses.filter(exp => exp.paidBy !== name);

//   writeData(data);

//   res.json({ message: "Member deleted", members: data.members });
// });


// const PORT = 5000;
// app.listen(PORT, () => console.log(`Server running on port ${PORT}`));







const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, 'data.json');

function initData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ members: [], expenses: [] }, null, 2));
  }
}

function readData() {
  initData();
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Calculate pair-wise debts from all expenses
// Each expense has a "splits" object: { memberName: amountTheyOwe }
function calculateDebts(members, expenses) {
  const net = {};
  members.forEach(m => {
    net[m] = {};
    members.forEach(n => { if (m !== n) net[m][n] = 0; });
  });

  expenses.forEach(exp => {
    const paidBy = exp.paidBy;
    const splits = exp.splits;

    // splits[member] = how much that member's share of the expense is.
    // The payer covered the full amount, so everyone except the payer owes the payer their share.
    Object.entries(splits).forEach(([member, shareAmount]) => {
      if (member !== paidBy && shareAmount > 0) {
        net[member][paidBy] = (net[member][paidBy] || 0) + shareAmount;
        net[paidBy][member] = (net[paidBy][member] || 0) - shareAmount;
      }
      // Payer's own share (splits[paidBy]) = what they consumed.
      // They already paid for everyone, so their own share is already accounted for — no debt entry.
    });
  });

  const debts = [];
  const seen = new Set();
  members.forEach(a => {
    members.forEach(b => {
      if (a !== b) {
        const key = [a, b].sort().join('|');
        if (!seen.has(key)) {
          seen.add(key);
          const netAB = (net[a][b] || 0);
          if (Math.abs(netAB) > 0.001) {
            if (netAB > 0) {
              debts.push({ from: a, to: b, amount: Math.round(netAB * 100) / 100 });
            } else {
              debts.push({ from: b, to: a, amount: Math.round(-netAB * 100) / 100 });
            }
          }
        }
      }
    });
  });
  return debts;
}

// POST /members
app.post('/members', (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
  const data = readData();
  const trimmed = name.trim();
  if (data.members.includes(trimmed)) return res.status(400).json({ error: 'Member already exists' });
  data.members.push(trimmed);
  writeData(data);
  res.json({ message: 'Member added', members: data.members });
});

// GET /members
app.get('/members', (req, res) => {
  const data = readData();
  res.json(data.members);
});

// POST /expenses
// Body: { paidBy, amount, description, splitType: "equal"|"custom", splits?: { name: amount } }
app.post('/expenses', (req, res) => {
  const { paidBy, amount, description, splitType, splits } = req.body;

  if (!paidBy || !amount || !description || !splitType) {
    return res.status(400).json({ error: 'paidBy, amount, description, and splitType are required' });
  }

  const data = readData();
  if (!data.members.includes(paidBy)) return res.status(400).json({ error: 'Payer is not a member' });
  if (data.members.length < 2) return res.status(400).json({ error: 'Need at least 2 members' });

  const totalAmount = parseFloat(amount);
  let finalSplits = {};

  if (splitType === 'equal') {
    const share = Math.round((totalAmount / data.members.length) * 100) / 100;
    data.members.forEach(m => {
      finalSplits[m] = share; // everyone including payer gets their share stored
    });

  } else if (splitType === 'custom') {
    if (!splits || typeof splits !== 'object') {
      return res.status(400).json({ error: 'Custom splits object is required' });
    }
    for (const m of data.members) {
      if (splits[m] === undefined || splits[m] === null) {
        return res.status(400).json({ error: `Split amount missing for member: ${m}` });
      }
      if (isNaN(parseFloat(splits[m])) || parseFloat(splits[m]) < 0) {
        return res.status(400).json({ error: `Invalid split amount for member: ${m}` });
      }
    }
    // Validate: sum of ALL members' splits must equal total amount
    const sumAll = data.members.reduce((sum, m) => sum + parseFloat(splits[m]), 0);

    if (Math.abs(sumAll - totalAmount) > 0.02) {
      return res.status(400).json({
        error: `Custom splits sum (${sumAll.toFixed(2)}) must equal total amount (${totalAmount.toFixed(2)})`
      });
    }
    data.members.forEach(m => {
      // Store everyone's share. Payer's share = what they consumed (not a debt).
      finalSplits[m] = Math.round(parseFloat(splits[m]) * 100) / 100;
    });

  } else {
    return res.status(400).json({ error: 'splitType must be "equal" or "custom"' });
  }

  const expense = {
    id: Date.now(),
    paidBy,
    amount: totalAmount,
    description,
    splitType,
    splits: finalSplits,
    date: new Date().toISOString()
  };

  data.expenses.push(expense);
  writeData(data);
  res.json({ message: 'Expense added', expense });
});

// GET /expenses
app.get('/expenses', (req, res) => {
  const data = readData();
  res.json(data.expenses);
});

// GET /debts
app.get('/debts', (req, res) => {
  const data = readData();
  const debts = calculateDebts(data.members, data.expenses);
  res.json(debts);
});

// GET /transactions
app.get('/transactions', (req, res) => {
  const data = readData();
  res.json(data.expenses);
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));