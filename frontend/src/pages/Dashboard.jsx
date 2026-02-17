import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const { logout } = useContext(AuthContext);
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const navigate = useNavigate();

  const fetchGroups = async () => {
    const res = await api.get("/groups");
    setGroups(res.data);
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const createGroup = async (e) => {
    e.preventDefault();
    if (!groupName) return;

    await api.post("/groups", { name: groupName });
    setGroupName("");
    fetchGroups();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-10">
      <h2 className="text-3xl font-bold mb-6">ExpenseX - Expense Tracking and Split Calculation System Dashboard</h2>
      <button onClick={logout}>Logout</button>

      <hr />

      <h3>Create Group</h3>
      <form onSubmit={createGroup}>
        <input
          placeholder="Group Name"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
        />
        <button type="submit">Create</button>
      </form>

      <hr />

      <h3>Your Groups</h3>

      {groups.length === 0 ? (
        <p>No groups yet.</p>
      ) : (
        groups.map((group) => (
          <div
            key={group._id}
            style={{
              border: "1px solid #ccc",
              padding: 10,
              marginBottom: 10,
              cursor: "pointer"
            }}
            onClick={() => navigate(`/groups/${group._id}`)}
          >
            {group.name}
          </div>
        ))
      )}
    </div>
  );
};

export default Dashboard;