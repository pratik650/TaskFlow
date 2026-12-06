
import type { Metadata } from "next";
import "./globals.css";

import { ProjectProvider } from "@/contexts/ProjectContext";
import { TaskProvider } from "@/contexts/TaskContext";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "TaskFlow | Project Management",
  description: "Manage projects and tasks efficiently.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 antialiased">
        <ProjectProvider>
          <TaskProvider>
            <div className="flex min-h-screen">
              <Sidebar />

              <div className="flex min-w-0 flex-1 flex-col">
                <Header />

                <main className="min-w-0 flex-1 bg-slate-50 p-8">
                  {children}
                </main>
              </div>
            </div>
          </TaskProvider>
        </ProjectProvider>
      </body>
    </html>
  );
}
