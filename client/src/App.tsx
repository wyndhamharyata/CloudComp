import { useEffect } from "react";
import { Routes, Route } from "react-router";
import { signOut } from "firebase/auth";
import { ref, get, update } from "firebase/database";
import { auth, db } from "./firebase";
import { useAuth } from "./useAuth";
import LoginPage from "./LoginPage";
import EmailVerificationGate from "./EmailVerificationGate";
import HomePage from "./HomePage";
import UsersSection, { useUsers } from "./UsersSection";
import PostsSection from "./PostsSection";

function Dashboard() {
  const { user, loading } = useAuth();
  const { users, error: usersError, reload: reloadUsers } = useUsers();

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
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">CloudComp</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm opacity-70">{user.email}</span>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => signOut(auth)}
          >
            Sign Out
          </button>
        </div>
      </div>
      <UsersSection users={users} error={usersError} reload={reloadUsers} />
      <div className="divider"></div>
      <PostsSection users={users} />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="*" element={<Dashboard />} />
    </Routes>
  );
}
