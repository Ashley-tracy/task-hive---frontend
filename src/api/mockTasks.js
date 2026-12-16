const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));
const TASKS_KEY = "mock_tasks";

const seedTasks = [
  {
    id: 1,
    title: "Design login page",
    description: "Create responsive login UI with purple and gold palette",
    due_date: "2026-12-20",
    priority: "high",
    status: "in_progress",
  },
  {
    id: 2,
    title: "Write project README",
    description: "Document setup steps and technologies used",
    due_date: "2026-12-22",
    priority: "medium",
    status: "todo",
  },
  {
    id: 3,
    title: "Setup GitHub Actions",
    description: "Automated deployment pipeline",
    due_date: "2026-12-24",
    priority: "low",
    status: "done",
  },
];

function getAll() {
  const raw = localStorage.getItem(TASKS_KEY);
  if (!raw) {
    localStorage.setItem(TASKS_KEY, JSON.stringify(seedTasks));
    return seedTasks;
  }
  return JSON.parse(raw);
}

function saveAll(tasks) {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

export async function mockGetTasks({ search = "", status = "", priority = "" } = {}) {
  await delay();
  let tasks = getAll();

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    tasks = tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    );
  }
  if (status) tasks = tasks.filter((t) => t.status === status);
  if (priority) tasks = tasks.filter((t) => t.priority === priority);

  return tasks;
}

export async function mockGetTaskById(id) {
  await delay();
  const task = getAll().find((t) => String(t.id) === String(id));
  if (!task) throw new Error("Task not found");
  return task;
}

export async function mockCreateTask(data) {
  await delay();
  if (!data.title || !data.title.trim()) {
    throw new Error("Title is required");
  }
  const tasks = getAll();
  const newTask = {
    id: Date.now(),
    title: data.title.trim(),
    description: data.description?.trim() || "",
    due_date: data.due_date || "",
    priority: data.priority || "medium",
    status: data.status || "todo",
  };
  saveAll([newTask, ...tasks]);
  return newTask;
}

export async function mockUpdateTask(id, data) {
  await delay();
  if (!data.title || !data.title.trim()) {
    throw new Error("Title is required");
  }
  const tasks = getAll();
  const index = tasks.findIndex((t) => String(t.id) === String(id));
  if (index === -1) throw new Error("Task not found");

  const updated = {
    ...tasks[index],
    title: data.title.trim(),
    description: data.description?.trim() || "",
    due_date: data.due_date || "",
    priority: data.priority || "medium",
    status: data.status || "todo",
  };
  tasks[index] = updated;
  saveAll(tasks);
  return updated;
}

export async function mockDeleteTask(id) {
  await delay();
  const tasks = getAll().filter((t) => String(t.id) !== String(id));
  saveAll(tasks);
  return { success: true };
}