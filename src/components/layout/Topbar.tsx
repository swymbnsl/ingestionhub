"use client";

import { useSession, signOut } from "next-auth/react";
import { Bell, User, LogOut, ChevronDown } from "lucide-react";
import { useState } from "react";

export function Topbar({ title }: { title?: string }) {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);

  return (
    <header className="h-14 border-b border-[#2e2e38] bg-[#0f0f10]/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-2">
        {title && (
          <h1 className="text-sm font-semibold text-[#f4f4f5]">{title}</h1>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button className="w-8 h-8 rounded-lg hover:bg-[#1a1a1e] flex items-center justify-center transition-colors">
          <Bell className="w-4 h-4 text-[#a1a1aa]" />
        </button>

        <div className="relative">
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[#1a1a1e] transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center">
              <User className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-xs text-[#f4f4f5] font-medium hidden sm:block max-w-28 truncate">
              {session?.user?.name || session?.user?.email || "User"}
            </span>
            <ChevronDown className="w-3 h-3 text-[#a1a1aa]" />
          </button>

          {open && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setOpen(false)}
              />
              <div className="absolute right-0 top-10 z-20 w-48 bg-[#1a1a1e] border border-[#2e2e38] rounded-lg shadow-xl py-1">
                <div className="px-3 py-2 border-b border-[#2e2e38]">
                  <p className="text-xs font-medium text-[#f4f4f5] truncate">
                    {session?.user?.name || "User"}
                  </p>
                  <p className="text-[10px] text-[#a1a1aa] truncate">
                    {session?.user?.email}
                  </p>
                </div>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#a1a1aa] hover:text-red-400 hover:bg-[#0f0f10] transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
