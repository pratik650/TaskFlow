
"use client";
import { useState } from "react";
import { useTasks } from "@/contexts/TaskContext";
import { useProjects } from "@/contexts/ProjectContext";

export default function Dashboard() {
  const {
    projects,
    loading: projectsLoading,
    error: projectsError,
    addProject,
    updateProject,
    deleteProject: removeProject,
  } = useProjects();

  const {
    tasks,
    loading: tasksLoading,
    error: tasksError,
    toggleTask,
  } = useTasks();

  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [projectName, setProjectName] = useState("");
  const [projectCategory, setProjectCategory] = useState("");
  const [projectDeadline, setProjectDeadline] = useState("");

  // Dashboard metrics calculated from database-backed data
  const completedTasks = tasks.filter((task) => task.done).length;
  const activeTasks = tasks.filter((task) => !task.done).length;

  const taskCompletion =
    tasks.length > 0
      ? Math.round((completedTasks / tasks.length) * 100)
      : 0;

  const dashboardLoading = projectsLoading || tasksLoading;
  const dashboardError = projectsError || tasksError;



  // Create or update project using shared Context
  async function createProject(e: React.FormEvent) {
    e.preventDefault();

    try {
      if (editingProjectId !== null) {
        await updateProject(editingProjectId, {
          name: projectName,
          category: projectCategory,
          deadline: projectDeadline,
        });
      } else {
        await addProject({
          name: projectName,
          category: projectCategory,
          description: "",
          progress: 0,
          color: "bg-blue-600",
          deadline: projectDeadline,
        });
      }

      resetProjectForm();
    } catch (error) {
      // ProjectContext already stores the API error.
      // Keep the form open so the user can correct or retry.
    }
  }

  // Reset modal form
  function resetProjectForm() {
    setProjectName("");
    setProjectCategory("");
    setProjectDeadline("");
    setEditingProjectId(null);
    setIsModalOpen(false);
  }

  // Delete project using shared Context
  async function deleteProject(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    try {
      await removeProject(id);
    } catch (error) {
      // ProjectContext already stores the API error.
    }
  }

  // Edit project using shared Context
  function editProject(project: (typeof projects)[number]) {
    setEditingProjectId(project.id);
    setProjectName(project.name);
    setProjectCategory(project.category);
    setProjectDeadline(project.deadline ?? "");
    setIsModalOpen(true);
  }


  const stats = [
    {
      label: "Total Projects",
      value: projects.length.toString(),
      detail: "Across your workspace",
      icon: "▦",
    },
    {
      label: "Active Tasks",
      value: activeTasks.toString(),
      detail: "Tasks yet to be completed",
      icon: "◷",
    },
    {
      label: "Completed",
      value: completedTasks.toString(),
      detail: "Tasks completed",
      icon: "✓",
    },
    {
      label: "Team Members",
      value: "08",
      detail: "Working together",
      icon: "♙",
    },
  ];


  return (
    <div className="space-y-8 text-slate-900">

      {/* Page heading */}
      <section>
        <p className="text-sm text-slate-500">
          Workspace / Overview
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Dashboard
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Here's an overview of your workspace and ongoing activities.
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            + Create Project
          </button>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                {stat.label}
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-xl text-blue-600">
                {stat.icon}
              </span>
            </div>

            <p className="mt-4 text-3xl font-bold">
              {stat.value}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              {stat.detail}
            </p>
          </div>
        ))}
      </section>

      {/* Main dashboard content */}
      <section className="grid items-start gap-6 xl:grid-cols-5">

        {/* Projects */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-3">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                Recent Projects
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Track your project progress
              </p>
            </div>

            <button className="text-sm font-medium text-blue-600 hover:text-blue-700">
              View all →
            </button>
          </div>

          <div className="space-y-7">
            {projects.map((project) => (
              <div key={project.id}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">
                      {project.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {project.category}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-slate-600">
                      {project.progress}%
                    </span>

                    <button
                      onClick={() => editProject(project)}
                      title="Edit project"
                      className="rounded-md px-2 py-1 text-sm text-blue-600 hover:bg-blue-50"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteProject(project.id)}
                      title="Delete project"
                      className="rounded-md px-2 py-1 text-sm text-red-500 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${project.color} transition-all`}
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>
            ))}

            {projects.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-500">
                No projects available. Create your first project.
              </p>
            )}
          </div>
        </div>

        {/* Create/Edit Project Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl">

              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {editingProjectId !== null
                      ? "Edit Project"
                      : "Create Project"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Add a new project to your workspace.
                  </p>
                </div>

                <button
                  onClick={resetProjectForm}
                  className="text-xl text-slate-400 hover:text-slate-700"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={createProject} className="space-y-5">

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Project Name
                  </label>

                  <input
                    required
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="e.g. Website Development"
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Category
                  </label>

                  <input
                    required
                    value={projectCategory}
                    onChange={(e) => setProjectCategory(e.target.value)}
                    placeholder="e.g. Development"
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Deadline
                  </label>

                  <input
                    type="date"
                    required
                    value={projectDeadline}
                    onChange={(e) => setProjectDeadline(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={resetProjectForm}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    {editingProjectId !== null
                      ? "Save Changes"
                      : "Create Project"}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

        {/* Tasks */}

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                My Tasks
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {completedTasks} of {tasks.length} completed
              </p>
            </div>

            <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-600">
              {taskCompletion}%
            </span>
          </div>

          {/* Task completion progress */}
          <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${taskCompletion}%` }}
            />
          </div>

          {/* Task list */}
          {tasksLoading ? (
            <p className="py-6 text-center text-sm text-slate-500">
              Loading tasks...
            </p>
          ) : tasksError ? (
            <p className="py-6 text-center text-sm text-red-500">
              Unable to load tasks: {tasksError}
            </p>
          ) : tasks.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No tasks available. Add your first task to get started.
            </p>
          ) : (
            <div className="space-y-5">
              {tasks.slice(0, 5).map((task) => (
                <div key={task.id} className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggleTask(task.id)}
                    className="mt-1 h-4 w-4 cursor-pointer accent-blue-600"
                  />

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium ${task.done
                        ? "text-slate-400 line-through"
                        : "text-slate-800"
                        }`}
                    >
                      {task.title}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {projects.find(
                        (project) => project.id === task.projectId
                      )?.name ?? "Project unavailable"}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-md px-2 py-1 text-xs font-medium ${task.priority === "High"
                      ? "bg-red-50 text-red-600"
                      : task.priority === "Medium"
                        ? "bg-amber-50 text-amber-600"
                        : "bg-slate-100 text-slate-500"
                      }`}
                  >
                    {task.priority}
                  </span>
                </div>
              ))}
            </div>
          )}

          <button className="mt-7 w-full rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50">
            View all tasks →
          </button>
        </div>
      </section>
    </div>
  );
}
