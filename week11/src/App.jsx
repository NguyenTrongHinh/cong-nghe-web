import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "https://jsonplaceholder.typicode.com/users";

export default function App() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ id: null, name: "", email: "", phone: "" });

  const [page, setPage] = useState(1);
  const limit = 5;

  const filtered = list.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase())
  );

  const start = (page - 1) * limit;
  const current = filtered.slice(start, start + limit);
  const totalPage = Math.ceil(filtered.length / limit);

  const loadData = async () => {
    try {
      const res = await axios.get(API);
      setList(res.data);
    } catch (e) {
      console.log("Load error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openPanel = (user = null) => {
    if (user) {
      setEditing(true);
      setForm(user);
    } else {
      setEditing(false);
      setForm({ id: null, name: "", email: "", phone: "" });
    }
    setPanelOpen(true);
  };

  const changeInput = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const saveUser = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email) {
      alert("Name & Email are required!");
      return;
    }

    try {
      if (editing) {
        setList(list.map((u) => (u.id === form.id ? form : u)));
      } else {
        const newUser = {
          ...form,
          id: list.length + 101, 
        };
        setList([newUser, ...list]);
      }
      setPanelOpen(false);
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const removeUser = async (id) => {
    if (!confirm("Delete this user?")) return;

    try {
      await axios.delete(`${API}/${id}`);
      setList(list.filter((u) => u.id !== id));
    } catch (err) {
      alert("Delete failed!");
    }
  };

  return (
    <div className="wrapper">
      <header className="top-bar">
        <h2 className="title">User Manager – Neon Edition</h2>
        <button className="btn neon" onClick={() => openPanel()}>
          + Create User
        </button>
      </header>

      <div className="search-box">
        <input
          className="search-input"
          placeholder="Search user by name..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
      </div>

      {loading ? (
        <p className="loading">Loading...</p>
      ) : (
        <table className="grid">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th style={{ textAlign: "center" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {current.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.phone}</td>
                <td className="actions">
                  <button className="btn edit" onClick={() => openPanel(u)}>
                    Edit
                  </button>
                  <button className="btn delete" onClick={() => removeUser(u.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {current.length === 0 && (
              <tr>
                <td colSpan="5" className="empty">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      <div className="pager">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          Prev
        </button>

        {[...Array(totalPage)].map((_, i) => (
          <button
            key={i}
            className={page === i + 1 ? "active" : ""}
            onClick={() => setPage(i + 1)}
          >
            {i + 1}
          </button>
        ))}

        <button
          disabled={page === totalPage}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>

      <div className={`side-panel ${panelOpen ? "open" : ""}`}>
        <div className="panel-header">
          <h3>{editing ? "Update User" : "Add User"}</h3>
          <button className="close-btn" onClick={() => setPanelOpen(false)}>
            ✕
          </button>
        </div>

        <form onSubmit={saveUser}>
          <label>Name</label>
          <input name="name" value={form.name} onChange={changeInput} />

          <label>Email</label>
          <input name="email" value={form.email} onChange={changeInput} />

          <label>Phone</label>
          <input name="phone" value={form.phone} onChange={changeInput} />

          <button type="submit" className="btn neon save-btn">
            {editing ? "Save Changes" : "Create"}
          </button>
        </form>
      </div>
    </div>
  );
}
