import { PRIORITY_COLORS } from "./TaskForm";

export default function TaskCard({ task, onEdit, onDelete, listMode }) {
  const due = task.dueDate ? new Date(task.dueDate).toLocaleDateString() : null;

  if (listMode) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${PRIORITY_COLORS[task.priority]}`}>
              {task.priority}
            </span>
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
              {task.status}
            </span>
          </div>
          <h3 className="font-medium truncate">{task.title}</h3>
          {task.description && <p className="text-sm text-gray-500 truncate">{task.description}</p>}
          {due && <p className="text-xs text-gray-400 mt-1">Due: {due}</p>}
        </div>
        <div className="flex gap-2 shrink-0">
          <button onClick={() => onEdit(task)} className="text-sm text-blue-600 hover:underline">Edit</button>
          <button onClick={() => onDelete(task._id)} className="text-sm text-red-500 hover:underline">Delete</button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-3">
      <div className="flex items-start justify-between mb-2">
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${PRIORITY_COLORS[task.priority]}`}>
          {task.priority}
        </span>
        <div className="flex gap-1">
          <button onClick={() => onEdit(task)} className="text-xs text-blue-600 hover:underline">Edit</button>
          <button onClick={() => onDelete(task._id)} className="text-xs text-red-500 hover:underline">Del</button>
        </div>
      </div>
      <h3 className="font-medium text-sm mb-1">{task.title}</h3>
      {task.description && <p className="text-xs text-gray-500 truncate">{task.description}</p>}
      {due && <p className="text-xs text-gray-400 mt-2">Due: {due}</p>}
    </div>
  );
}
