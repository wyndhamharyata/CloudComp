import { useEffect } from "react";
import { signOut } from "firebase/auth";
import { auth } from "./firebase";
import { useAuth } from "./useAuth";
import LoginPage from "./LoginPage";
import EmailVerificationGate from "./EmailVerificationGate";
import UsersSection, { useUsers } from "./UsersSection";
import PostsSection from "./PostsSection";

export default function App() {
  const { user, loading } = useAuth();
  const { users, error: usersError, reload: reloadUsers } = useUsers();

  useEffect(() => {
    if (user) reloadUsers();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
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
