
"use client";
import { useProjects } from "@/contexts/ProjectContext";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import apiRequest from "@/lib/api";

// Task priority options
export type TaskPriority = "High" | "Medium" | "Low";

// Task data structure
export type Task = {
  id: number;
  title: string;
  projectId: number;
  priority: TaskPriority;
  done: boolean;
};

// Context interface
type TaskContextType = {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  addTask: (task: Omit<Task, "id">) => Promise<void>;
  updateTask: (
    id: number,
    updates: Partial<Omit<Task, "id">>
  ) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
  toggleTask: (id: number) => Promise<void>;
};

// Backend task structure
type BackendTask = {
  id: number;
  title: string;
  project_id: number;
  project_name: string;
  priority: TaskPriority;
  done: boolean;
};

type TasksResponse = {
  data: BackendTask[];
};

type TaskResponse = {
  data: BackendTask;
};

// Convert backend task format into frontend format
function mapTask(task: BackendTask): Task {
  return {
    id: task.id,
    title: task.title,
    projectId: task.project_id,
    priority: task.priority,
    done: task.done,
  };
}

// Create context
const TaskContext = createContext<TaskContextType | undefined>(
  undefined
);

// Provider component
export function TaskProvider({
  children,
}: {
  children: ReactNode;
}) {
  const {
    projects,
    loading: projectsLoading,
  } = useProjects();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch tasks from Flask when application starts
  useEffect(() => {
    async function fetchTasks() {
      try {
        setLoading(true);
        setError(null);

        const response = await apiRequest<TasksResponse>(
          "/tasks/"
        );

        setTasks(response.data.map(mapTask));
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to fetch tasks"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchTasks();
  }, []);

  useEffect(() => {
    if (projectsLoading) return;

    const validProjectIds = new Set(
      projects.map((project) => project.id)
    );

    setTasks((currentTasks) => {
      const validTasks = currentTasks.filter((task) =>
        validProjectIds.has(task.projectId)
      );

      return validTasks.length === currentTasks.length
        ? currentTasks
        : validTasks;
    });
  }, [projects, projectsLoading]);

  // Add task
  async function addTask(task: Omit<Task, "id">) {
    try {
      setError(null);

      const response = await apiRequest<TaskResponse>("/tasks/", {
        method: "POST",
        body: {
          title: task.title,
          project_id: task.projectId,
          priority: task.priority,
          done: task.done,
        },
      });

      const newTask = mapTask(response.data);
      setTasks((current) => [...current, newTask]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create task";

      setError(message);
      throw new Error(message);
    }
  }

  // Update task
  async function updateTask(
    id: number,
    updates: Partial<Omit<Task, "id">>
  ) {
    try {
      setError(null);

      const response = await apiRequest<TaskResponse>(`/tasks/${id}`, {
        method: "PUT",
        body: {
          ...(updates.title !== undefined && { title: updates.title }),
          ...(updates.projectId !== undefined && {
            project_id: updates.projectId,
          }),
          ...(updates.priority !== undefined && {
            priority: updates.priority,
          }),
          ...(updates.done !== undefined && { done: updates.done }),
        },
      });

      const updatedTask = mapTask(response.data);

      setTasks((current) =>
        current.map((task) => (task.id === id ? updatedTask : task))
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update task";

      setError(message);
      throw new Error(message);
    }
  }

  // Delete task
  async function deleteTask(id: number) {
    try {
      setError(null);

      await apiRequest<{ message: string }>(`/tasks/${id}`, {
        method: "DELETE",
      });

      setTasks((current) => current.filter((task) => task.id !== id));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete task";

      setError(message);
      throw new Error(message);
    }
  }

  // Toggle task completion
  async function toggleTask(id: number) {
    const task = tasks.find((item) => item.id === id);

    if (!task) return;

    await updateTask(id, {
      done: !task.done,
    });
  }

  return (
    <TaskContext.Provider
      value={{
        tasks,
        loading,
        error,
        addTask,
        updateTask,
        deleteTask,
        toggleTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

// Custom hook
export function useTasks() {
  const context = useContext(TaskContext);

  if (!context) {
    throw new Error(
      "useTasks must be used inside TaskProvider"
    );
  }

  return context;
}
