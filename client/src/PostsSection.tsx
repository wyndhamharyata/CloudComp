import { useState, useEffect, Fragment } from "react";
import { ref, get, set, update, remove, push } from "firebase/database";
import { db } from "./firebase";
import ItemRow from "./ItemRow";
import HistoryPanel from "./HistoryPanel";
import type { User } from "./UsersSection";

interface Post {
  id: string;
  userId: string;
  title: string;
  body: string;
  tags: string[];
  createdAt: number;
}

export interface HistoryEntry {
  id: string;
  postId: string;
  operation: "create" | "update" | "delete";
  timestamp: number;
  changes: Record<string, { before?: unknown; after?: unknown }>;
}

async function recordHistory(
  postId: string,
  operation: "create" | "update" | "delete",
  changes: Record<string, { before?: unknown; after?: unknown }>
) {
  const historyRef = push(ref(db, "history"));
  await set(historyRef, {
    id: historyRef.key,
    postId,
    operation,
    timestamp: Date.now(),
    changes,
  });
}

function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const load = async () => {
    try {
      const snapshot = await get(ref(db, "history"));
      const data = snapshot.val() as Record<string, HistoryEntry> | null;
      setHistory(data ? Object.values(data) : []);
    } catch (e) {
      console.error("Failed to load history:", e);
    }
  };
  useEffect(() => { load(); }, []);
  return { history, reloadHistory: load };
}

function usePosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [error, setError] = useState<string | null>(null);
  const load = async () => {
    try {
      const snapshot = await get(ref(db, "posts"));
      const data = snapshot.val() as Record<string, Post> | null;
      setPosts(
        data
          ? Object.values(data).map((p) => ({ ...p, tags: p.tags ?? [] }))
          : []
      );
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
  const { history, reloadHistory } = useHistory();
  const [userId, setUserId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editTagInput, setEditTagInput] = useState("");

  const getUserName = (userId: string) =>
    users.find(u => u.id === userId || u.id.startsWith(userId))?.name ?? userId.slice(0, 8);

  // Tag helpers — create form
  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput("");
  };
  const removeTag = (tag: string) => setTags(tags.filter((t) => t !== tag));

  // Tag helpers — edit form
  const addEditTag = () => {
    const t = editTagInput.trim();
    if (t && !editTags.includes(t)) setEditTags([...editTags, t]);
    setEditTagInput("");
  };
  const removeEditTag = (tag: string) => setEditTags(editTags.filter((t) => t !== tag));

  const create = async () => {
    if (!userId.trim() || !title.trim()) return;
    const id = crypto.randomUUID();
    const postData = { id, userId, title, body, tags, createdAt: Date.now() };
    await set(ref(db, `posts/${id}`), postData);
    await recordHistory(id, "create", {
      title: { after: title },
      body: { after: body },
      tags: { after: tags },
    });
    setUserId("");
    setTitle("");
    setBody("");
    setTags([]);
    setTagInput("");
    reload();
    reloadHistory();
  };

  const save = async (id: string) => {
    const oldPost = posts.find((p) => p.id === id);
    const changes: Record<string, { before?: unknown; after?: unknown }> = {};
    if (oldPost && oldPost.title !== editTitle) changes.title = { before: oldPost.title, after: editTitle };
    if (oldPost && oldPost.body !== editBody) changes.body = { before: oldPost.body, after: editBody };
    if (oldPost && JSON.stringify(oldPost.tags) !== JSON.stringify(editTags)) changes.tags = { before: oldPost.tags, after: editTags };

    await update(ref(db, `posts/${id}`), { title: editTitle, body: editBody, tags: editTags });
    if (Object.keys(changes).length > 0) {
      await recordHistory(id, "update", changes);
    }
    setEditId(null);
    reload();
    reloadHistory();
  };

  const del = async (id: string) => {
    const oldPost = posts.find((p) => p.id === id);
    await remove(ref(db, `posts/${id}`));
    if (oldPost) {
      await recordHistory(id, "delete", {
        title: { before: oldPost.title },
        body: { before: oldPost.body },
        tags: { before: oldPost.tags },
      });
    }
    reload();
    reloadHistory();
  };

  const startEdit = (p: Post) => {
    setEditId(p.id);
    setEditTitle(p.title);
    setEditBody(p.body);
    setEditTags(p.tags ?? []);
    setEditTagInput("");
  };

  return (
    <section>
      <h2 className="text-xl font-semibold mb-3">Posts</h2>
      {error && <p className="text-error mb-2">Error: {error}</p>}
      <div className="flex gap-2 mb-2">
        <select className="select select-sm" value={userId} onChange={(e) => setUserId(e.target.value)}>
          <option value="" disabled>Select user</option>
          {users.map(u => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>
        <input className="input input-sm" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className="input input-sm" placeholder="Body" value={body} onChange={(e) => setBody(e.target.value)} />
        <input
          className="input input-sm"
          placeholder="Add tag"
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
        />
        <button className="btn btn-ghost btn-sm" onClick={addTag}>+</button>
        <button className="btn btn-primary btn-sm" onClick={create}>Add</button>
      </div>
      {tags.length > 0 && (
        <div className="flex gap-1 mb-4 flex-wrap">
          {tags.map((tag) => (
            <span key={tag} className="badge badge-outline gap-1">
              {tag}
              <button className="text-xs" onClick={() => removeTag(tag)}>✕</button>
            </span>
          ))}
        </div>
      )}
      {tags.length === 0 && <div className="mb-4" />}
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Title</th>
              <th>Body</th>
              <th>Tags</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((p) => {
              const postHistory = history
                .filter((h) => h.postId === p.id)
                .sort((a, b) => b.timestamp - a.timestamp);

              return (
                <Fragment key={p.id}>
                  <ItemRow id={p.id} isEditing={editId === p.id} onEdit={() => startEdit(p)} onDelete={() => del(p.id)} onSave={() => save(p.id)} onCancel={() => setEditId(null)}>
                    <td>{getUserName(p.userId)}</td>
                    {editId === p.id ? (
                      <>
                        <td><input className="input input-sm w-full" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} /></td>
                        <td><input className="input input-sm w-full" value={editBody} onChange={(e) => setEditBody(e.target.value)} /></td>
                        <td>
                          <div className="flex gap-1 flex-wrap mb-1">
                            {editTags.map((tag) => (
                              <span key={tag} className="badge badge-outline badge-sm gap-1">
                                {tag}
                                <button className="text-xs" onClick={() => removeEditTag(tag)}>✕</button>
                              </span>
                            ))}
                          </div>
                          <div className="flex gap-1">
                            <input
                              className="input input-sm input-xs w-20"
                              placeholder="Tag"
                              value={editTagInput}
                              onChange={(e) => setEditTagInput(e.target.value)}
                              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addEditTag(); } }}
                            />
                            <button className="btn btn-ghost btn-xs" onClick={addEditTag}>+</button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td>{p.title}</td>
                        <td>{p.body}</td>
                        <td>
                          <div className="flex gap-1 flex-wrap">
                            {p.tags.map((tag) => (
                              <span key={tag} className="badge badge-sm">{tag}</span>
                            ))}
                          </div>
                        </td>
                      </>
                    )}
                  </ItemRow>
                  <tr>
                    <td colSpan={6} className="p-0">
                      <details className="collapse collapse-arrow bg-base-300">
                        <summary className="collapse-title text-sm font-medium min-h-0 py-2 px-4">
                          History ({postHistory.length})
                        </summary>
                        <div className="collapse-content px-4">
                          <HistoryPanel entries={postHistory} />
                        </div>
                      </details>
                    </td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
