import { useState, useEffect } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";

const STATUSES = ["todo", "in-progress", "done"];
const STATUS_LABELS = { "todo": "To Do", "in-progress": "In Progress", "done": "Done" };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [view, setView] = useState("board");
  const [filter, setFilter] = useState("all");

  const fetchTasks = async () => {
    try {
      const { data } = await api.get("/tasks");
      setTasks(data);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTasks(); }, []);

  const handleSave = async (taskData) => {
    try {
      if (editTask) {
        await api.put(`/tasks/${editTask._id}`, taskData);
      } else {
        await api.post("/tasks", taskData);
      }
      setShowForm(false);
      setEditTask(null);
      fetchTasks();
    } catch {
      alert("Failed to save task");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    } catch {
      alert("Failed to delete task");
    }
  };

  const handleEdit = (task) => {
    setEditTask(task);
    setShowForm(true);
  };

  const filtered = filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800">Task Manager</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500 hidden sm:inline">Hi, {user?.name}</span>
            <button onClick={logout} className="text-sm text-red-500 hover:text-red-700">Logout</button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <button
            onClick={() => { setEditTask(null); setShowForm(true); }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium"
          >
            + New Task
          </button>

          <div className="flex gap-2">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              <option value="all">All Tasks</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>

            <div className="border rounded-lg overflow-hidden flex">
              <button
                onClick={() => setView("board")}
                className={`px-3 py-2 text-sm ${view === "board" ? "bg-blue-600 text-white" : "bg-white"}`}
              >
                Board
              </button>
              <button
                onClick={() => setView("list")}
                className={`px-3 py-2 text-sm ${view === "list" ? "bg-blue-600 text-white" : "bg-white"}`}
              >
                List
              </button>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && <p className="text-gray-400 text-center py-10">Loading tasks...</p>}

        {/* Board View */}
        {!loading && view === "board" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {STATUSES.map((status) => {
              const colTasks = filtered.filter((t) => t.status === status);
              return (
                <div key={status} className="bg-gray-100 rounded-xl p-4">
                  <h2 className="font-semibold text-sm uppercase tracking-wide text-gray-600 mb-3">
                    {STATUS_LABELS[status]} ({colTasks.length})
                  </h2>
                  <div className="space-y-3">
                    {colTasks.map((task) => (
                      <TaskCard key={task._id} task={task} onEdit={handleEdit} onDelete={handleDelete} />
                    ))}
                    {colTasks.length === 0 && (
                      <p className="text-gray-400 text-sm text-center py-4">No tasks</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* List View */}
        {!loading && view === "list" && (
          <div className="space-y-3">
            {filtered.length === 0 && (
              <p className="text-gray-400 text-center py-10">No tasks found</p>
            )}
            {filtered.map((task) => (
              <TaskCard key={task._id} task={task} onEdit={handleEdit} onDelete={handleDelete} listMode />
            ))}
          </div>
        )}

        {/* Stats */}
        {!loading && tasks.length > 0 && (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            {STATUSES.map((s) => (
              <div key={s} className="bg-white rounded-lg shadow-sm p-4">
                <p className="text-2xl font-bold">{tasks.filter((t) => t.status === s).length}</p>
                <p className="text-sm text-gray-500">{STATUS_LABELS[s]}</p>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      {showForm && (
        <TaskForm
          task={editTask}
          onSave={handleSave}
          onClose={() => { setShowForm(false); setEditTask(null); }}
        />
      )}
    </div>
  );
}
