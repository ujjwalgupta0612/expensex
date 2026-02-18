import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import jsPDF from "jspdf";

const GroupDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [balance, setBalance] = useState(null);

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  /* collect data */
  const fetchData = async () => {
    try {
      const groupRes = await api.get(`/groups/${id}`);
      const expRes = await api.get(`/expenses?group=${id}`);
      const balRes = await api.get(`/groups/${id}/balance`);

      setGroup(groupRes.data);
      setExpenses(expRes.data);
      setBalance(balRes.data);

      if (groupRes.data.members.length > 0) {
        setPaidBy(groupRes.data.members[0]._id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  /* add member */
  const addMember = async (e) => {
    e.preventDefault();
    if (!memberEmail) return;

    try {
      await api.put(`/groups/${id}/add-member`, {
        email: memberEmail
      });
      setMemberEmail("");
      fetchData();
    } catch (err) {
      alert("User not found or already added.");
    }
  };

  /* add expense */
  const addExpense = async (e) => {
    e.preventDefault();
    if (!description || !amount || !paidBy) return;

    await api.post("/expenses", {
      groupId: id,
      description,
      amount: Number(amount),
      paidBy
    });

    setDescription("");
    setAmount("");
    fetchData();
  };

  /* paid by Name */
  const getPaidByName = (exp) => {
    const paidId =
      typeof exp.paidBy === "object"
        ? exp.paidBy._id
        : exp.paidBy;

    const member = group?.members?.find(
      (m) => m._id.toString() === paidId?.toString()
    );

    return member ? member.name : "Unknown";
  };

  /* Sorting */
  const sortedExpenses = [...expenses].sort((a, b) => {
    if (sortBy === "newest")
      return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortBy === "oldest")
      return new Date(a.createdAt) - new Date(b.createdAt);
    if (sortBy === "amount-high")
      return b.amount - a.amount;
    if (sortBy === "amount-low")
      return a.amount - b.amount;
    return 0;
  });

  /* export expenses in CSV format */
  const exportCSV = () => {
    const rows = [["Description", "Amount", "Paid By", "Date"]];

    sortedExpenses.forEach((exp) => {
      rows.push([
        exp.description,
        exp.amount,
        getPaidByName(exp),
        new Date(exp.createdAt).toLocaleDateString()
      ]);
    });

    rows.push([]);
    rows.push(["Settlement"]);
    rows.push(["From", "To", "Amount"]);

    balance?.settlements?.forEach((s) => {
      rows.push([s.from, s.to, s.amount]);
    });

    const csvContent =
      "data:text/csv;charset=utf-8," +
      rows.map((e) => e.join(",")).join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "group-report.csv";
    link.click();
  };

  /* export expenses in pdf format */
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text(`Group: ${group?.name}`, 20, 20);
    doc.text("Expenses:", 20, 30);

    let y = 40;

    sortedExpenses.forEach((exp) => {
      doc.text(
        `${exp.description} - $${exp.amount.toFixed(
          2
        )} (Paid by ${getPaidByName(exp)})`,
        20,
        y
      );
      y += 8;
    });

    y += 10;
    doc.text("Settlement:", 20, y);
    y += 10;

    balance?.settlements?.forEach((s) => {
      doc.text(
        `${s.from} owes ${s.to} $${s.amount.toFixed(
          2
        )}`,
        20,
        y
      );
      y += 8;
    });

    doc.save("group-report.pdf");
  };

  /* render */
  return (
    <div style={{ padding: 40 }}>
      <button onClick={() => navigate("/dashboard")}>
        ← Back to Dashboard
      </button>

      <h2>{group?.name}</h2>

      {/* MEMBERS */}
      <h3>Members</h3>
      {group?.members?.map((member) => (
        <div key={member._id}>
          {member.name} ({member.email})
        </div>
      ))}

      <form onSubmit={addMember} style={{ marginTop: 10 }}>
        <input
          placeholder="User Email"
          value={memberEmail}
          onChange={(e) => setMemberEmail(e.target.value)}
        />
        <button type="submit">Add Member</button>
      </form>

      <hr />

      {/* ADD EXPENSE */}
      <h3>Add Expense</h3>
      <form onSubmit={addExpense}>
        <input
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <select
          value={paidBy}
          onChange={(e) => setPaidBy(e.target.value)}
        >
          {group?.members?.map((member) => (
            <option key={member._id} value={member._id}>
              {member.name}
            </option>
          ))}
        </select>
        <button type="submit">Add</button>
      </form>

      <hr />

      {/* SORT */}
      <label>Sort By: </label>
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
      >
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
        <option value="amount-high">Amount High → Low</option>
        <option value="amount-low">Amount Low → High</option>
      </select>

      {/* EXPENSES */}
      <h3>Expenses</h3>
      {sortedExpenses.map((exp) => (
        <div key={exp._id} style={{ marginBottom: 10 }}>
          <strong>{exp.description}</strong>
          <div>Amount: ${exp.amount.toFixed(2)}</div>
          <div>Paid by: {getPaidByName(exp)}</div>
          <div style={{ fontSize: 12 }}>
            Date: {new Date(exp.createdAt).toLocaleDateString()}
          </div>
        </div>
      ))}

      <hr />

      {/* PER MEMBER SUMMARY */}
      <h3>Per Member Summary</h3>
      {group?.members?.map((member) => {
        let paid = 0;
        let owed = 0;

        expenses.forEach((exp) => {
          const paidId =
            typeof exp.paidBy === "object"
              ? exp.paidBy._id
              : exp.paidBy;

          if (paidId?.toString() === member._id.toString()) {
            paid += exp.amount;
          }

          exp.participants?.forEach((p) => {
            const participantId =
              typeof p.user === "object"
                ? p.user._id
                : p.user;

            if (
              participantId?.toString() ===
              member._id.toString()
            ) {
              owed += p.share;
            }
          });
        });

        const net = paid - owed;

        return (
          <div key={member._id}>
            <strong>{member.name}</strong>
            <div>Total Paid: ${paid.toFixed(2)}</div>
            <div>Total Share: ${owed.toFixed(2)}</div>
            <div>
              Net:{" "}
              <span
                style={{
                  color: net >= 0 ? "green" : "red"
                }}
              >
                ${net.toFixed(2)}
              </span>
            </div>
          </div>
        );
      })}

      <hr />

      {/* SETTLEMENT */}
      <h3>Settlement</h3>
      {balance?.settlements?.length === 0 ? (
        <div>All settled up - Yeh!!!! </div>
      ) : (
        balance?.settlements?.map((s, i) => (
          <div key={i}>
            {s.from} owes {s.to} ${s.amount.toFixed(2)}
          </div>
        ))
      )}

      <hr />

      <button onClick={exportCSV}>Export CSV</button>
      <button onClick={exportPDF}>Export PDF</button>
    </div>
  );
};

export default GroupDetails;
