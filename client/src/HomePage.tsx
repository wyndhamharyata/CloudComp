import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ref, get } from "firebase/database";
import { db } from "./firebase";

interface Post {
  id: string;
  userId: string;
  title: string;
  body: string;
  tags: string[];
  createdAt: number;
}

interface User {
  id: string;
  name: string;
}

export default function HomePage({
  userEmail,
}: {
  userEmail?: string;
} = {}) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<Record<string, User>>({});

  useEffect(() => {
    get(ref(db, "posts")).then((snapshot) => {
      const data = snapshot.val() as Record<string, Post> | null;
      if (data) {
        const list = Object.values(data)
          .map((p) => ({ ...p, tags: p.tags ?? [] }))
          .sort((a, b) => b.createdAt - a.createdAt);
        setPosts(list);
      }
    });
    get(ref(db, "users")).then((snapshot) => {
      const data = snapshot.val() as Record<string, User> | null;
      if (data) setUsers(data);
    });
  }, []);

  const getUserName = (userId: string) =>
    users[userId]?.name ?? userId.slice(0, 8);

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  return (
    <div className={userEmail ? "" : "min-h-screen bg-base-200"}>
      {!userEmail && (
        <header className="navbar bg-base-100 shadow-sm px-6">
          <div className="flex-1">
            <h1 className="text-2xl font-bold">CloudComp</h1>
          </div>
          <div className="flex gap-2">
            <Link to="/login" className="btn btn-primary btn-sm">
              Sign In
            </Link>
          </div>
        </header>
      )}

      <main className="max-w-2xl mx-auto p-6">
        {posts.length === 0 ? (
          <p className="text-center opacity-60 mt-10">No posts yet.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {posts.map((post) => (
              <article
                key={post.id}
                className="card bg-base-100 shadow-sm"
              >
                <div className="card-body">
                  <h2 className="card-title text-lg">{post.title}</h2>
                  <p className="text-sm opacity-60">
                    {getUserName(post.userId)} &middot;{" "}
                    {formatDate(post.createdAt)}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap">{post.body}</p>
                  {post.tags.length > 0 && (
                    <div className="flex gap-1 flex-wrap mt-2">
                      {post.tags.map((tag) => (
                        <span key={tag} className="badge badge-sm badge-outline">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
