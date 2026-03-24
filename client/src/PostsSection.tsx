import { useState, useEffect, Fragment } from "react";
import { ref, get, set, update, remove, push } from "firebase/database";
import { db } from "./firebase";
import ItemRow from "./ItemRow";
import HistoryPanel from "./HistoryPanel";
import PostFormModal from "./PostFormModal";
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
  const [showCreate, setShowCreate] = useState(false);
  const [editPost, setEditPost] = useState<Post | null>(null);

  const getUserName = (userId: string) =>
    users.find(u => u.id === userId || u.id.startsWith(userId))?.name ?? userId.slice(0, 8);

  const create = async (data: { userId?: string; title: string; body: string; tags: string[] }) => {
    if (!data.userId?.trim() || !data.title.trim()) return;
    const id = crypto.randomUUID();
    const postData = { id, userId: data.userId, title: data.title, body: data.body, tags: data.tags, createdAt: Date.now() };
    await set(ref(db, `posts/${id}`), postData);
    await recordHistory(id, "create", {
      title: { after: data.title },
      body: { after: data.body },
      tags: { after: data.tags },
    });
    setShowCreate(false);
    reload();
    reloadHistory();
  };

  const save = async (data: { userId?: string; title: string; body: string; tags: string[] }) => {
    if (!editPost) return;
    const changes: Record<string, { before?: unknown; after?: unknown }> = {};
    if (editPost.title !== data.title) changes.title = { before: editPost.title, after: data.title };
    if (editPost.body !== data.body) changes.body = { before: editPost.body, after: data.body };
    if (JSON.stringify(editPost.tags) !== JSON.stringify(data.tags)) changes.tags = { before: editPost.tags, after: data.tags };

    await update(ref(db, `posts/${editPost.id}`), { title: data.title, body: data.body, tags: data.tags });
    if (Object.keys(changes).length > 0) {
      await recordHistory(editPost.id, "update", changes);
    }
    setEditPost(null);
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

  return (
    <details className="collapse collapse-arrow bg-base-100 border border-base-300" open>
      <summary className="collapse-title flex items-center justify-between">
        <h2 className="text-xl font-semibold">Posts</h2>
        <button className="btn btn-primary btn-sm" onClick={(e) => { e.preventDefault(); setShowCreate(true); }}>+ Add</button>
      </summary>
      <div className="collapse-content">
        {error && <p className="text-error mb-2">Error: {error}</p>}

        <PostFormModal
          open={showCreate}
          onClose={() => setShowCreate(false)}
          onSubmit={create}
          users={users}
          title="Add Post"
        />

        <PostFormModal
          open={editPost !== null}
          onClose={() => setEditPost(null)}
          onSubmit={save}
          initialValues={editPost ? { userId: editPost.userId, title: editPost.title, body: editPost.body, tags: editPost.tags } : undefined}
          title="Edit Post"
        />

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
                    <ItemRow id={p.id} onEdit={() => setEditPost(p)} onDelete={() => del(p.id)}>
                      <td>{getUserName(p.userId)}</td>
                      <td>{p.title}</td>
                      <td className="max-w-xs"><div className="line-clamp-3">{p.body}</div></td>
                      <td>
                        <div className="flex gap-1 flex-wrap">
                          {p.tags.map((tag) => (
                            <span key={tag} className="badge badge-sm">{tag}</span>
                          ))}
                        </div>
                      </td>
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
      </div>
    </details>
  );
}
