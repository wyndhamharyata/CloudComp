import { ref, set } from "firebase/database";
import { db } from "../firebase";

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Post {
  id: string;
  userId: string;
  title: string;
  body: string;
  createdAt: number;
}

export async function seedMockData() {
  const users: User[] = [
    { id: "user-1", name: "Alice", email: "alice@example.com" },
    { id: "user-2", name: "Bob", email: "bob@example.com" },
  ];

  const posts: Post[] = [
    { id: "post-1", userId: "user-1", title: "Hello World", body: "First post!", createdAt: Date.now() },
    { id: "post-2", userId: "user-2", title: "CloudComp", body: "Building with SST + Hono", createdAt: Date.now() },
  ];

  for (const user of users) {
    await set(ref(db, `users/${user.id}`), user);
  }

  for (const post of posts) {
    await set(ref(db, `posts/${post.id}`), post);
  }
}
