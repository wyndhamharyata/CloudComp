import pencilIcon from "./assets/pencil.svg";
import trashIcon from "./assets/trash.svg";

interface ItemRowProps {
  id: string;
  onEdit: () => void;
  onDelete: () => void;
  children: React.ReactNode;
}

export default function ItemRow({ id, onEdit, onDelete, children }: ItemRowProps) {
  return (
    <tr>
      <td className="font-mono text-sm">{id.slice(0, 8)}</td>
      {children}
      <td>
        <div className="flex gap-1">
          <button className="btn btn-ghost btn-sm btn-square" title="Edit" onClick={onEdit}>
            <img src={pencilIcon} alt="Edit" className="size-4" />
          </button>
          <button className="btn btn-ghost btn-sm btn-square text-error" title="Delete" onClick={onDelete}>
            <img src={trashIcon} alt="Delete" className="size-4" />
          </button>
        </div>
      </td>
    </tr>
  );
}
