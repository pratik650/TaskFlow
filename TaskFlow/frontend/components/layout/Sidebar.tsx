
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { name: "Dashboard", href: "/", icon: "⌂" },
  { name: "Projects", href: "/projects", icon: "▦" },
  { name: "Tasks", href: "/tasks", icon: "✓" },
  { name: "Settings", href: "/settings", icon: "⚙" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex min-h-screen w-64 flex-col border-r border-slate-200 bg-white p-5">
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-blue-600">
          TaskFlow
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Manage work. Stay productive.
        </p>
      </div>

      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Workspace
      </p>

      <nav className="space-y-2">
        {navigation.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                active
                  ? "bg-blue-50 text-blue-600"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-xl bg-slate-50 p-4">
        <p className="text-sm font-semibold text-slate-800">
          TaskFlow Workspace
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Stay focused and get things done.
        </p>
      </div>
    </aside>
  );
}
