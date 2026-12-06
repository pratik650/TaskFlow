
"use client";

import { useState } from "react";
import { useTasks, type TaskPriority } from "@/contexts/TaskContext";
import { useProjects } from "@/contexts/ProjectContext";

type TaskFilter = "All Tasks" | "Pending" | "Completed";

export default function TasksPage() {
  const {
    tasks,
    loading: tasksLoading,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    error: taskError,
  } = useTasks();

  const {
    projects,
    loading: projectsLoading,
  } = useProjects();

  const [filter, setFilter] = useState<TaskFilter>("All Tasks");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("Medium");

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.done).length;
  const pendingTasks = totalTasks - completedTasks;

  const filteredTasks = tasks.filter((task) => {
    if (filter === "Pending") return !task.done;
    if (filter === "Completed") return task.done;
    return true;
  });

  function resetForm() {
    setTitle("");
    setSelectedProject("");
    setPriority("Medium");
    setEditingTaskId(null);
    setIsModalOpen(false);
  }

  function openCreateModal() {
    setEditingTaskId(null);
    setTitle("");
    setSelectedProject(projects[0]?.id.toString() ?? "");
    setPriority("Medium");
    setIsModalOpen(true);
  }

  function openEditModal(task: (typeof tasks)[number]) {
    setEditingTaskId(task.id);
    setTitle(task.title);
    setSelectedProject(task.projectId.toString());
    setPriority(task.priority);
    setIsModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const projectId = Number(selectedProject);

    if (
      !title.trim() ||
      !projects.some((project) => project.id === projectId)
    ) {
      return;
    }

    try {
      if (editingTaskId !== null) {
        await updateTask(editingTaskId, {
          title: title.trim(),
          projectId,
          priority,
        });
      } else {
        await addTask({
          title: title.trim(),
          projectId,
          priority,
          done: false,
        });
      }

      resetForm();
    } catch {
      // Keep the modal open. TaskContext stores the error.
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await deleteTask(id);
    } catch {
      // TaskContext stores the error.
    }
  }

  async function handleToggle(id: number) {
    try {
      await toggleTask(id);
    } catch {
      // TaskContext stores the error.
    }
  }

  function getProjectName(projectId: number) {
    return (
      projects.find((project) => project.id === projectId)?.name ??
      "Project unavailable"
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Tasks</h1>
          <p className="mt-2 text-slate-500">
            Manage and track all your tasks.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          disabled={projectsLoading || projects.length === 0}
          className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Create Task
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard title="Total Tasks" value={totalTasks} />
        <StatCard title="Pending Tasks" value={pendingTasks} />
        <StatCard title="Completed Tasks" value={completedTasks} />
      </div>

      {/* Task List */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h2 className="text-xl font-semibold text-slate-800">
            All Tasks
          </h2>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as TaskFilter)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option>All Tasks</option>
            <option>Pending</option>
            <option>Completed</option>
          </select>
        </div>

        {taskError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {taskError}
          </div>
        )}

        {tasksLoading ? (
          <div className="py-12 text-center">
            <p className="text-slate-500">Loading tasks...</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-slate-500">No tasks found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-slate-100 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => handleToggle(task.id)}
                    className="h-5 w-5 cursor-pointer accent-blue-600"
                  />

                  <div className="min-w-0">
                    <p
                      className={`font-medium ${
                        task.done
                          ? "text-slate-400 line-through"
                          : "text-slate-800"
                      }`}
                    >
                      {task.title}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {getProjectName(task.projectId)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      task.priority === "High"
                        ? "bg-red-100 text-red-700"
                        : task.priority === "Medium"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-green-100 text-green-700"
                    }`}
                  >
                    {task.priority}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      task.done
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {task.done ? "Completed" : "Pending"}
                  </span>

                  <button
                    onClick={() => openEditModal(task)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(task.id)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                {editingTaskId !== null ? "Edit Task" : "Create Task"}
              </h2>

              <button
                onClick={resetForm}
                className="text-2xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Task Title
                </label>

                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter task title"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Project
                </label>

                <select
                  required
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  disabled={projectsLoading}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 disabled:opacity-50"
                >
                  <option value="">
                    {projectsLoading
                      ? "Loading projects..."
                      : "Select a project"}
                  </option>

                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Priority
                </label>

                <select
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as TaskPriority)
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={projectsLoading || projects.length === 0}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {editingTaskId !== null ? "Save Changes" : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-bold text-slate-800">{value}</p>
    </div>
  );
}
