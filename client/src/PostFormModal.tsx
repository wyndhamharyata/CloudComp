import { useState, useEffect, useRef } from "react";
import type { User } from "./UsersSection";

interface PostFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { userId?: string; title: string; body: string; tags: string[] }) => void;
  users?: User[];
  initialValues?: { userId?: string; title: string; body: string; tags: string[] };
  title: string;
}

export default function PostFormModal({ open, onClose, onSubmit, users, initialValues, title }: PostFormModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [userId, setUserId] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  useEffect(() => {
    setUserId(initialValues?.userId ?? "");
    setFormTitle(initialValues?.title ?? "");
    setBody(initialValues?.body ?? "");
    setTags(initialValues?.tags ?? []);
    setTagInput("");
  }, [open]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open) el.showModal();
    else el.close();
  }, [open]);

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput("");
  };
  const removeTag = (tag: string) => setTags(tags.filter((t) => t !== tag));

  const handleSubmit = () => {
    onSubmit({ userId: userId || undefined, title: formTitle, body, tags });
  };

  return (
    <dialog ref={dialogRef} className="modal" onClose={onClose}>
      <div className="modal-box">
        <h3 className="font-bold text-lg mb-4">{title}</h3>
        <div className="flex flex-col gap-3">
          {users && (
            <select className="select select-sm w-full" value={userId} onChange={(e) => setUserId(e.target.value)}>
              <option value="" disabled>Select user</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          )}
          <input className="input input-sm w-full" placeholder="Title" value={formTitle} onChange={(e) => setFormTitle(e.target.value)} />
          <textarea className="textarea textarea-sm w-full" placeholder="Body" value={body} onChange={(e) => setBody(e.target.value)} rows={3} />
          <div className="flex gap-2 items-center">
            <input
              className="input input-sm flex-1"
              placeholder="Add tag"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
            />
            <button className="btn btn-ghost btn-sm" onClick={addTag}>+</button>
          </div>
          {tags.length > 0 && (
            <div className="flex gap-1 flex-wrap">
              {tags.map((tag) => (
                <span key={tag} className="badge badge-outline gap-1">
                  {tag}
                  <button className="text-xs" onClick={() => removeTag(tag)}>✕</button>
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="modal-action">
          <button className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary btn-sm" onClick={handleSubmit}>{initialValues ? "Save" : "Add"}</button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop"><button>close</button></form>
    </dialog>
  );
}
