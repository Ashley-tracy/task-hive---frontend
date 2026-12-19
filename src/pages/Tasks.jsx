import { useEffect, useState } from "react";
import { tasksApi } from "../api/tasks";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";

const emptyForm = { title: "", description: "", status: "active", priority: "medium" };

export function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState({ status: "", priority: "", search: "" });
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [listError, setListError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setListError("");
    try {
      const list = await tasksApi.list(filters);
      setTasks(list);
    } catch (err) {
      setListError(err.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [filters.status, filters.priority, filters.search]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModalOpen(true);
  }

  function openEdit(task) {
    setEditing(task);
    setForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
      priority: task.priority,
    });
    setError("");
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    try {
      if (editing) {
        await tasksApi.update(editing.id, {
          title: form.title,
          description: form.description || null,
          status: form.status,
          priority: form.priority,
        });
      } else {
        await tasksApi.create({
          title: form.title,
          description: form.description || null,
          status: form.status,
          priority: form.priority,
        });
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err.message || "Failed to save task");
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this task?")) return;
    try {
      await tasksApi.remove(id);
      load();
    } catch (err) {
      setListError(err.message || "Failed to delete task");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-text">Tasks</h1>
          <p className="text-sm text-muted">Manage all your tasks</p>
        </div>
        <Button onClick={openCreate}>+ New task</Button>
      </div>

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
          <input
            type="text"
            placeholder="Search tasks..."
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <select
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
          <select
            value={filters.priority}
            onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value }))}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        {listError && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
          >
            <span>{listError}</span>
            <Button type="button" variant="ghost" onClick={load}>
              Retry
            </Button>
          </div>
        )}

        {loading ? (
          <p className="text-sm text-muted">Loading...</p>
        ) : tasks.length === 0 && !listError ? (
          <p className="text-sm text-muted">No tasks found. Create one to get started.</p>
        ) : (
          <ul className="space-y-2">
            {tasks.map((t) => (
              <li key={t.id} className="flex items-center justify-between border-b border-border pb-3 last:border-0">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text truncate">{t.title}</p>
                  {t.description && (
                    <p className="text-xs text-muted truncate">{t.description}</p>
                  )}
                  <div className="flex gap-2 mt-1">
                    <Badge variant={t.status}>{t.status}</Badge>
                    <Badge variant={t.priority}>{t.priority}</Badge>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <Button variant="ghost" onClick={() => openEdit(t)}>Edit</Button>
                  <Button variant="danger" onClick={() => handleDelete(t.id)}>Delete</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit task" : "New task"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1">Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={3}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text mb-1">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? "Save changes" : "Create task"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
