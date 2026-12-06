
"use client";

import { useState } from "react";
import { useProjects } from "@/contexts/ProjectContext";

type ProjectFilter = "All Projects" | "In Progress" | "Completed";

export default function ProjectsPage() {
  const {
    projects,
    loading: projectsLoading,
    addProject,
    error: projectError,
  } = useProjects();

  // Filter state
  const [filter, setFilter] = useState<ProjectFilter>("All Projects");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [projectName, setProjectName] = useState("");
  const [projectCategory, setProjectCategory] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectDeadline, setProjectDeadline] = useState("");

  // Filter projects based on selected status
  const filteredProjects = projects.filter((project) => {
    if (filter === "In Progress") return project.progress < 100;
    if (filter === "Completed") return project.progress === 100;
    return true;
  });

  // Calculate project statistics
  const totalProjects = projects.length;

  const activeProjects = projects.filter(
    (project) => project.progress < 100
  ).length;

  const completedProjects = projects.filter(
    (project) => project.progress === 100
  ).length;

  const statistics = [
    { label: "Total Projects", value: totalProjects, icon: "▦" },
    { label: "In Progress", value: activeProjects, icon: "◷" },
    { label: "Completed", value: completedProjects, icon: "✓" },
  ];

  // Reset form and close modal
  function resetForm() {
    setProjectName("");
    setProjectCategory("");
    setProjectDescription("");
    setProjectDeadline("");
    setIsModalOpen(false);
  }

  // Create project
  async function createProject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      await addProject({
        name: projectName.trim(),
        category: projectCategory.trim(),
        description: projectDescription.trim(),
        progress: 0,
        color: "bg-blue-600",
        deadline: projectDeadline,
      });

      resetForm();
      setFilter("All Projects");
    } catch {
      // Keep the modal open so the user can retry.
      // ProjectContext already stores the API error.
    }
  }

  return (
    <div className="space-y-8 text-slate-900">

      {/* Page Header */}
      <section>
        <p className="text-sm text-slate-500">
          Workspace / Projects
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Projects
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage, organize and track your projects.
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            disabled={projectsLoading}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Create Project
          </button>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid gap-5 sm:grid-cols-3">
        {statistics.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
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
              {projectsLoading ? "—" : stat.value}
            </p>
          </div>
        ))}
      </section>

      {/* Project List */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">
              {filter}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {projectsLoading
                ? "Loading project information..."
                : `Showing ${filteredProjects.length} of ${totalProjects} projects.`}
            </p>
          </div>

          {/* Functional Filter Dropdown */}
          <select
            value={filter}
            onChange={(e) =>
              setFilter(e.target.value as ProjectFilter)
            }
            disabled={projectsLoading}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="All Projects">All Projects</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Backend Error */}
        {projectError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {projectError}
          </div>
        )}

        {/* Project Content */}
        {projectsLoading ? (
          // Loading State
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-600">
              Loading projects...
            </p>
            <p className="mt-2 text-sm text-slate-400">
              Please wait while we fetch your projects.
            </p>
          </div>
        ) : projectError && projects.length === 0 ? (
          // Initial API Error State
          <div className="rounded-xl border border-red-200 bg-red-50 p-10 text-center">
            <h3 className="text-lg font-semibold text-red-700">
              Unable to load projects
            </h3>
            <p className="mt-2 text-sm text-red-600">
              Please check your backend connection and try again.
            </p>
          </div>
        ) : filteredProjects.length > 0 ? (
          // Project Cards
          <div className="grid gap-5 lg:grid-cols-2">
            {filteredProjects.map((project) => {
              const status =
                project.progress === 100
                  ? "Completed"
                  : "In Progress";

              return (
                <div
                  key={project.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  {/* Project Title */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {project.category}
                      </span>

                      <h3 className="mt-4 text-lg font-semibold">
                        {project.name}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        {project.description || "No description provided."}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                        status === "Completed"
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-blue-50 text-blue-600"
                      }`}
                    >
                      {status}
                    </span>
                  </div>

                  {/* Progress */}
                  <div className="mt-7">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-600">
                        Progress
                      </p>

                      <p className="text-sm font-semibold">
                        {project.progress}%
                      </p>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${project.color}`}
                        style={{
                          width: `${project.progress}%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-xs text-slate-400">
                        Deadline
                      </p>

                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {project.deadline || "Not set"}
                      </p>
                    </div>

                    <button className="text-sm font-medium text-blue-600 hover:text-blue-700">
                      View Details →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          // Empty State
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <h3 className="text-lg font-semibold">
              {projects.length === 0
                ? "No projects yet"
                : "No matching projects"}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {projects.length === 0
                ? "Create your first project to get started."
                : `There are no projects with the "${filter}" status.`}
            </p>
          </div>
        )}
      </section>

      {/* Create Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Create Project
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Add a new project to your workspace.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="text-xl text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={createProject} className="space-y-5">

              {/* Project Name */}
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

              {/* Category */}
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

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  placeholder="Describe your project..."
                  className="w-full resize-none rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              {/* Deadline */}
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

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Create Project
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
