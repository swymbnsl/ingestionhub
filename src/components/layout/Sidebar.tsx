"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GitBranch,
  Store,
  Activity,
  Settings,
  Zap,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/pipelines",
    label: "Pipelines",
    icon: GitBranch,
  },
  {
    href: "/monitor",
    label: "Monitor",
    icon: Activity,
  },
  {
    href: "/marketplace",
    label: "Marketplace",
    icon: Store,
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 h-screen flex flex-col border-r border-[#2e2e38] bg-[#0f0f10] fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-[#2e2e38]">
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center glow-primary flex-shrink-0">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-bold text-sm text-[#f4f4f5] leading-tight">
              IngestionHub
            </div>
            <div className="text-[10px] text-[#a1a1aa] leading-tight">
              Metadata Pipelines
            </div>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group",
                active
                  ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30"
                  : "text-[#a1a1aa] hover:text-[#f4f4f5] hover:bg-[#1a1a1e]"
              )}
            >
              <item.icon
                className={cn(
                  "w-4 h-4 flex-shrink-0",
                  active ? "text-indigo-400" : "text-[#a1a1aa] group-hover:text-[#f4f4f5]"
                )}
              />
              {item.label}
              {active && (
                <ChevronRight className="w-3 h-3 ml-auto text-indigo-400" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-[#2e2e38]">
        <div className="text-[10px] text-[#a1a1aa] text-center">
          Phase 1 MVP · OpenMetadata
        </div>
      </div>
    </aside>
  );
}
