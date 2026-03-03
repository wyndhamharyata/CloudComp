import { useState, useEffect } from "react";
import { ref, get, set, update, remove } from "firebase/database";
import { db } from "./firebase";
import ItemRow from "./ItemRow";
import type { User } from "./UsersSection";

interface Post {
  id: string;
  userId: string;
  title: string;
  body: string;
  createdAt: number;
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

export default function PostsSection({ users }: { users: User[] }) {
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
              <ItemRow key={p.id} id={p.id} isEditing={editId === p.id} onEdit={() => startEdit(p)} onDelete={() => del(p.id)} onSave={() => save(p.id)} onCancel={() => setEditId(null)}>
                <td>{getUserName(p.userId)}</td>
                {editId === p.id ? (
                  <>
                    <td><input className="input input-sm w-full" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} /></td>
                    <td><input className="input input-sm w-full" value={editBody} onChange={(e) => setEditBody(e.target.value)} /></td>
                  </>
                ) : (
                  <>
                    <td>{p.title}</td>
                    <td>{p.body}</td>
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
