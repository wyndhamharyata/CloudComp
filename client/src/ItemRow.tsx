import { PencilIcon, TrashIcon, CheckIcon, XMarkIcon } from "@heroicons/react/24/outline";

interface ItemRowProps {
  id: string;
  isEditing: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onSave: () => void;
  onCancel: () => void;
  children: React.ReactNode;
}

export default function ItemRow({ id, isEditing, onEdit, onDelete, onSave, onCancel, children }: ItemRowProps) {
  return (
    <tr>
      <td className="font-mono text-sm">{id.slice(0, 8)}</td>
      {children}
      <td>
        <div className="flex gap-1">
          {isEditing ? (
            <>
              <button className="btn btn-ghost btn-sm btn-square text-success" title="Save" onClick={onSave}><CheckIcon className="size-4" /></button>
              <button className="btn btn-ghost btn-sm btn-square" title="Cancel" onClick={onCancel}><XMarkIcon className="size-4" /></button>
            </>
          ) : (
            <>
              <button className="btn btn-ghost btn-sm btn-square" title="Edit" onClick={onEdit}><PencilIcon className="size-4" /></button>
              <button className="btn btn-ghost btn-sm btn-square text-error" title="Delete" onClick={onDelete}><TrashIcon className="size-4" /></button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
