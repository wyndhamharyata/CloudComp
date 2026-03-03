import UsersSection, { useUsers } from "./UsersSection";
import PostsSection from "./PostsSection";

export default function App() {
  const { users, error: usersError, reload: reloadUsers } = useUsers();

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">CloudComp</h1>
      <UsersSection users={users} error={usersError} reload={reloadUsers} />
      <div className="divider"></div>
      <PostsSection users={users} />
    </div>
  );
}
