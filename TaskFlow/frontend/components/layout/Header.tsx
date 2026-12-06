
"use client";

import { useState } from "react";

export default function Header() {
  const [search, setSearch] = useState("");

  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Workspace Overview
        </h2>
        <p className="text-xs text-slate-400">
          Manage your work efficiently
        </p>
      </div>

      <div className="flex items-center gap-5">
        <input
          type="text"
          placeholder="Search anything..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm outline-none focus:border-blue-500"
        />

        <button
          type="button"
          aria-label="Notifications"
          className="rounded-lg p-2 text-xl text-slate-500 hover:bg-slate-100"
        >
          ♧
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-600">
            P
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Pratik
            </p>
            <p className="text-xs text-slate-400">
              Administrator
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
