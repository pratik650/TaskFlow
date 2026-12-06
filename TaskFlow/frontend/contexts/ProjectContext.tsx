
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import apiRequest from "@/lib/api";

// Project data structure
export type Project = {
  id: number;
  name: string;
  category: string;
  description: string;
  progress: number;
  color: string;
  deadline: string;
};

// Context interface
type ProjectContextType = {
  projects: Project[];
  loading: boolean;
  error: string | null;
  addProject: (project: Omit<Project, "id">) => Promise<void>;
  updateProject: (
    id: number,
    updates: Partial<Omit<Project, "id">>
  ) => Promise<void>;
  deleteProject: (id: number) => Promise<void>;
};

// Backend project response
type ProjectResponse = {
  data: {
    id: number;
    name: string;
    category: string;
    description: string | null;
    progress: number;
    color: string | null;
    deadline: string | null;
  };
};

type ProjectsResponse = {
  data: ProjectResponse["data"][];
};

// Create context
const ProjectContext = createContext<ProjectContextType | undefined>(
  undefined
);

// Provider component
export function ProjectProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load projects from Flask when the application starts
  useEffect(() => {
    async function fetchProjects() {
      try {
        setLoading(true);
        setError(null);

        const response = await apiRequest<ProjectsResponse>(
          "/projects/"
        );

        setProjects(
          response.data.map((project) => ({
            ...project,
            description: project.description ?? "",
            color: project.color ?? "",
            deadline: project.deadline ?? "",
          }))
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to fetch projects"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  // Add project

  async function addProject(project: Omit<Project, "id">) {
    try {
      setError(null);

      const response = await apiRequest<ProjectResponse>(
        "/projects/",
        {
          method: "POST",
          body: {
            ...project,
            deadline: project.deadline || null,
          },
        }
      );

      const newProject: Project = {
        ...response.data,
        description: response.data.description ?? "",
        color: response.data.color ?? "",
        deadline: response.data.deadline ?? "",
      };

      setProjects((current) => [...current, newProject]);

    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to create project";

      setError(message);
      throw new Error(message);
    }
  }


  // Update project

  async function updateProject(
    id: number,
    updates: Partial<Omit<Project, "id">>
  ) {
    try {
      setError(null);

      const response = await apiRequest<ProjectResponse>(
        `/projects/${id}`,
        {
          method: "PUT",
          body: {
            ...updates,
            ...(updates.deadline !== undefined && {
              deadline: updates.deadline || null,
            }),
          },
        }
      );

      const updatedProject: Project = {
        ...response.data,
        description: response.data.description ?? "",
        color: response.data.color ?? "",
        deadline: response.data.deadline ?? "",
      };

      setProjects((current) =>
        current.map((project) =>
          project.id === id ? updatedProject : project
        )
      );

    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update project";

      setError(message);
      throw new Error(message);
    }
  }


  // Delete project

  async function deleteProject(id: number) {
    try {
      setError(null);

      await apiRequest<{ message: string }>(
        `/projects/${id}`,
        {
          method: "DELETE",
        }
      );

      setProjects((current) =>
        current.filter((project) => project.id !== id)
      );

    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to delete project";

      setError(message);
      throw new Error(message);
    }
  }


  return (
    <ProjectContext.Provider
      value={{
        projects,
        loading,
        error,
        addProject,
        updateProject,
        deleteProject,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

// Custom hook
export function useProjects() {
  const context = useContext(ProjectContext);

  if (!context) {
    throw new Error(
      "useProjects must be used inside ProjectProvider"
    );
  }

  return context;
}
