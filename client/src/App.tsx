import { useEffect, useState, lazy, Suspense } from "react";
import { Routes, Route } from "react-router";
import { signOut } from "firebase/auth";
import { ref, get, update } from "firebase/database";
import { auth, db } from "./firebase";
import { useAuth } from "./useAuth";
import EmailVerificationGate from "./EmailVerificationGate";
import UsersSection, { useUsers } from "./UsersSection";
import PostsSection from "./PostsSection";

const LoginPage = lazy(() => import("./LoginPage"));
const HomePage = lazy(() => import("./HomePage"));

function Dashboard() {
  const { user, loading } = useAuth();
  const { users, error: usersError, reload: reloadUsers } = useUsers();
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (user) reloadUsers();
  }, [user]);

  // Sync verified status from Firebase Auth → Realtime DB on login
  useEffect(() => {
    if (user?.emailVerified) {
      get(ref(db, `users/${user.uid}/verified`)).then((snapshot) => {
        if (snapshot.val() !== true) {
          update(ref(db, `users/${user.uid}`), { verified: true });
        }
      });
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  if (!user) {
    return <HomePage />;
  }

  if (!user.emailVerified) {
    return <EmailVerificationGate user={user} />;
  }

  return (
    <div>
      <div className="navbar bg-base-100 px-6 border-b border-base-300">
        <div className="flex-1">
          <h1 className="text-2xl font-bold">CloudComp</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="tabs tabs-border">
            <button
              className={`tab ${!preview ? "tab-active" : ""}`}
              onClick={() => setPreview(false)}
            >
              Dashboard
            </button>
            <button
              className={`tab ${preview ? "tab-active" : ""}`}
              onClick={() => setPreview(true)}
            >
              Preview
            </button>
          </div>
          <span className="text-sm opacity-70">{user.email}</span>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => signOut(auth)}
          >
            Sign Out
          </button>
        </div>
      </div>
      {preview ? (
        <HomePage userEmail={user.email ?? undefined} />
      ) : (
        <div className="max-w-4xl mx-auto p-6">
          <UsersSection users={users} error={usersError} reload={reloadUsers} />
          <div className="divider"></div>
          <PostsSection users={users} />
        </div>
      )}
    </div>
  );
}

const Loading = () => (
  <div className="min-h-screen flex items-center justify-center">
    <span className="loading loading-spinner loading-lg" />
  </div>
);

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>
    </Suspense>
  );
}
