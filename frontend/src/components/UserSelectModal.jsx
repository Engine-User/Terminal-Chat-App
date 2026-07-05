import { useState, useEffect } from "react";
import { api } from "../services/api";

export default function UserSelectModal({ onSelectUser }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    api
      .getUsers()
      .then((data) => {
        setUsers(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load users:", err);
        setLoading(false);
      });
  }, []);

  const handleSelectUser = (user) => {
    onSelectUser(user);
  };

  const handleNewUser = async () => {
    setCreating(true);
    try {
      const nextNum = users.length + 1;
      const label = `User ${nextNum}`;
      const newUser = await api.createUser(label);
      onSelectUser(newUser);
    } catch (err) {
      console.error("Failed to create user:", err);
      setCreating(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-glow" />
        <div className="modal-content">
          <div className="modal-icon">💬</div>
          <h2 className="modal-title">Welcome Back</h2>
          <p className="modal-subtitle">Who are you?</p>

          {loading ? (
            <div className="modal-loading">
              <div className="spinner" />
              <span>Loading users...</span>
            </div>
          ) : (
            <>
              <div className="user-grid">
                {users.map((user) => (
                  <button
                    key={user.id}
                    className="user-card"
                    onClick={() => handleSelectUser(user)}
                  >
                    <div className="user-card-avatar">
                      {user.label.charAt(user.label.length - 1)}
                    </div>
                    <div className="user-card-info">
                      <span className="user-card-name">{user.label}</span>
                      <span className="user-card-meta">
                        {user.conversation_count}{" "}
                        {user.conversation_count === 1 ? "chat" : "chats"}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              <button
                className="btn-new-user"
                onClick={handleNewUser}
                disabled={creating}
              >
                {creating ? (
                  <>
                    <div className="spinner spinner-sm" /> Creating...
                  </>
                ) : (
                  <>
                    <span className="btn-icon">+</span> New User
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
