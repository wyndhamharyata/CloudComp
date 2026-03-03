import { useState, useEffect } from "react";
import { ref, get, set, update, remove } from "firebase/database";
import { db } from "./firebase";
import { PencilIcon, TrashIcon, CheckIcon, XMarkIcon } from "@heroicons/react/24/outline";

interface User {
  id: string;
  name: string;
  email: string;
}

interface Post {
  id: string;
  userId: string;
  title: string;
  body: string;
  createdAt: number;
}

function useUsers() {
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

function usePosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [error, setError] = useState<string | null>(null);
  const load = async () => {
    try {
      const snapshot = await get(ref(db, "posts"));
      const data = snapshot.val() as Record<string, Post> | null;
      setPosts(data ? Object.values(data) : []);
      setError(null);
    } catch (e) {
      console.error("Failed to load posts:", e);
      setError(String(e));
    }
  };
  useEffect(() => { load(); }, []);
  return { posts, error, reload: load };
}

function UsersSection({ users, error, reload }: { users: User[]; error: string | null; reload: () => void }) {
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
              <tr key={u.id}>
                <td className="font-mono text-sm">{u.id.slice(0, 8)}</td>
                {editId === u.id ? (
                  <>
                    <td><input className="input input-sm w-full" value={editName} onChange={(e) => setEditName(e.target.value)} /></td>
                    <td><input className="input input-sm w-full" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} /></td>
                    <td>
                      <div className="flex gap-1">
                        <button className="btn btn-ghost btn-sm btn-square text-success" title="Save" onClick={() => save(u.id)}><CheckIcon className="size-4" /></button>
                        <button className="btn btn-ghost btn-sm btn-square" title="Cancel" onClick={() => setEditId(null)}><XMarkIcon className="size-4" /></button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <div className="flex gap-1">
                        <button className="btn btn-ghost btn-sm btn-square" title="Edit" onClick={() => startEdit(u)}><PencilIcon className="size-4" /></button>
                        <button className="btn btn-ghost btn-sm btn-square text-error" title="Delete" onClick={() => del(u.id)}><TrashIcon className="size-4" /></button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function PostsSection({ users }: { users: User[] }) {
  const { posts, error, reload } = usePosts();
  const [userId, setUserId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");

  const getUserName = (userId: string) =>
    users.find(u => u.id === userId || u.id.startsWith(userId))?.name ?? userId.slice(0, 8);

  const create = async () => {
    if (!userId.trim() || !title.trim()) return;
    const id = crypto.randomUUID();
    await set(ref(db, `posts/${id}`), { id, userId, title, body, createdAt: Date.now() });
    setUserId("");
    setTitle("");
    setBody("");
    reload();
  };

  const save = async (id: string) => {
    await update(ref(db, `posts/${id}`), { title: editTitle, body: editBody });
    setEditId(null);
    reload();
  };

  const del = async (id: string) => {
    await remove(ref(db, `posts/${id}`));
    reload();
  };

  const startEdit = (p: Post) => {
    setEditId(p.id);
    setEditTitle(p.title);
    setEditBody(p.body);
  };

  return (
    <section>
      <h2 className="text-xl font-semibold mb-3">Posts</h2>
      {error && <p className="text-error mb-2">Error: {error}</p>}
      <div className="flex gap-2 mb-4">
        <select className="select select-sm" value={userId} onChange={(e) => setUserId(e.target.value)}>
          <option value="" disabled>Select user</option>
          {users.map(u => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>
        <input className="input input-sm" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className="input input-sm" placeholder="Body" value={body} onChange={(e) => setBody(e.target.value)} />
        <button className="btn btn-primary btn-sm" onClick={create}>Add</button>
      </div>
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Title</th>
              <th>Body</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((p) => (
              <tr key={p.id}>
                <td className="font-mono text-sm">{p.id.slice(0, 8)}</td>
                <td>{getUserName(p.userId)}</td>
                {editId === p.id ? (
                  <>
                    <td><input className="input input-sm w-full" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} /></td>
                    <td><input className="input input-sm w-full" value={editBody} onChange={(e) => setEditBody(e.target.value)} /></td>
                    <td>
                      <div className="flex gap-1">
                        <button className="btn btn-ghost btn-sm btn-square text-success" title="Save" onClick={() => save(p.id)}><CheckIcon className="size-4" /></button>
                        <button className="btn btn-ghost btn-sm btn-square" title="Cancel" onClick={() => setEditId(null)}><XMarkIcon className="size-4" /></button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td>{p.title}</td>
                    <td>{p.body}</td>
                    <td>
                      <div className="flex gap-1">
                        <button className="btn btn-ghost btn-sm btn-square" title="Edit" onClick={() => startEdit(p)}><PencilIcon className="size-4" /></button>
                        <button className="btn btn-ghost btn-sm btn-square text-error" title="Delete" onClick={() => del(p.id)}><TrashIcon className="size-4" /></button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function App() {
  const { users, error: usersError, reload: reloadUsers } = useUsers();

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">CloudComp</h1>
      <UsersSection users={users} error={usersError} reload={reloadUsers} />
      <PostsSection users={users} />
    </div>
  );
}
