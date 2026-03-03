import { useState, useEffect } from "react";
import { ref, get, set, update, remove } from "firebase/database";
import { db } from "./firebase";
import ItemRow from "./ItemRow";

export interface User {
  id: string;
  name: string;
  email: string;
}

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);
  const load = async () => {
    try {
      const snapshot = await get(ref(db, "users"));
      const data = snapshot.val() as Record<string, User> | null;
      setUsers(data ? Object.values(data) : []);
      setError(null);
    } catch (e) {
      console.error("Failed to load users:", e);
      setError(String(e));
    }
  };
  useEffect(() => { load(); }, []);
  return { users, error, reload: load };
}

export default function UsersSection({ users, error, reload }: { users: User[]; error: string | null; reload: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");

  const create = async () => {
    if (!name.trim() || !email.trim()) return;
    const id = crypto.randomUUID();
    await set(ref(db, `users/${id}`), { id, name, email });
    setName("");
    setEmail("");
    reload();
  };

  const save = async (id: string) => {
    await update(ref(db, `users/${id}`), { name: editName, email: editEmail });
    setEditId(null);
    reload();
  };

  const del = async (id: string) => {
    await remove(ref(db, `users/${id}`));
    reload();
  };

  const startEdit = (u: User) => {
    setEditId(u.id);
    setEditName(u.name);
    setEditEmail(u.email);
  };

  return (
    <section className="mb-10">
      <h2 className="text-xl font-semibold mb-3">Users</h2>
      {error && <p className="text-error mb-2">Error: {error}</p>}
      <div className="flex gap-2 mb-4">
        <input className="input input-sm" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="input input-sm" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn btn-primary btn-sm" onClick={create}>Add</button>
      </div>
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <ItemRow key={u.id} id={u.id} isEditing={editId === u.id} onEdit={() => startEdit(u)} onDelete={() => del(u.id)} onSave={() => save(u.id)} onCancel={() => setEditId(null)}>
                {editId === u.id ? (
                  <>
                    <td><input className="input input-sm w-full" value={editName} onChange={(e) => setEditName(e.target.value)} /></td>
                    <td><input className="input input-sm w-full" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} /></td>
                  </>
                ) : (
                  <>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                  </>
                )}
              </ItemRow>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
