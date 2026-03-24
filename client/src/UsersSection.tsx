import { useState, useEffect } from "react";
import { ref, get, set, update, remove } from "firebase/database";
import { db } from "./firebase";
import ItemRow from "./ItemRow";
import UserFormModal from "./UserFormModal";

export interface User {
  id: string;
  name: string;
  email: string;
  verified?: boolean;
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
  const [showCreate, setShowCreate] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);

  const create = async (data: { name: string; email: string }) => {
    if (!data.name.trim() || !data.email.trim()) return;
    const id = crypto.randomUUID();
    await set(ref(db, `users/${id}`), { id, name: data.name, email: data.email, verified: false });
    setShowCreate(false);
    reload();
  };

  const save = async (data: { name: string; email: string }) => {
    if (!editUser) return;
    await update(ref(db, `users/${editUser.id}`), { name: data.name, email: data.email });
    setEditUser(null);
    reload();
  };

  const del = async (id: string) => {
    // Delete from Firebase Auth via server API
    try {
      await fetch(`/api/users/${id}`, { method: "DELETE" });
    } catch (e) {
      console.error("Failed to delete Firebase Auth user:", e);
    }
    // Delete from Realtime DB
    await remove(ref(db, `users/${id}`));
    reload();
  };

  return (
    <details className="collapse collapse-arrow bg-base-100 border border-base-300">
      <summary className="collapse-title flex items-center justify-between">
        <h2 className="text-xl font-semibold">Users</h2>
        <button className="btn btn-primary btn-sm" onClick={(e) => { e.preventDefault(); setShowCreate(true); }}>+ Add</button>
      </summary>
      <div className="collapse-content">
        {error && <p className="text-error mb-2">Error: {error}</p>}

        <UserFormModal
          open={showCreate}
          onClose={() => setShowCreate(false)}
          onSubmit={create}
          title="Add User"
        />

        <UserFormModal
          open={editUser !== null}
          onClose={() => setEditUser(null)}
          onSubmit={save}
          initialValues={editUser ? { name: editUser.name, email: editUser.email } : undefined}
          title="Edit User"
        />

        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Verified</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <ItemRow key={u.id} id={u.id} onEdit={() => setEditUser(u)} onDelete={() => del(u.id)}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    {u.verified ? (
                      <span className="badge badge-success badge-sm">Yes</span>
                    ) : (
                      <span className="badge badge-warning badge-sm">No</span>
                    )}
                  </td>
                </ItemRow>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </details>
  );
}
