import { NavLink } from "react-router-dom";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  Bell,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  ListTodo,
  MessagesSquare,
  Settings,
  Sparkles,
} from "lucide-react";

// Mirrors the Figma sidebar (Module 02 — Dashboard & User).
// Every entry points at a route that exists in the router, so nothing 404s.
const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/projects", label: "My Projects", icon: FolderKanban },
  { to: "/tasks", label: "Tasks", icon: ListTodo },
  { to: "/documentation", label: "Documentation", icon: FileText },
  { to: "/ai-workspace/chat", label: "AI Workspace", icon: Sparkles },
  { to: "/collaboration/chat", label: "Collaboration & Files", icon: MessagesSquare },
  { to: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { to: "/profile/settings", label: "Settings", icon: Settings },
];

function NavigationGroup({ items }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0">
      {items.map(({ to, label, icon: Icon, end }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                "group flex min-h-[42px] items-center gap-3 rounded-[10px] px-3 py-2.5",
                "text-[13px] font-semibold no-underline transition-colors duration-150",
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6A2FF]",
                isActive
                  ? "bg-[#6057F5] text-white shadow-[0_4px_14px_rgba(68,58,180,0.16)]"
                  : "text-[#B8C7E7] hover:bg-white/10 hover:text-white",
              ].join(" ")
            }
          >
            <Icon size={17} strokeWidth={1.9} className="shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">{label}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

export default function Sidebar() {
  const { currentUser } = useAuth();

  const fullName =
    currentUser?.name ||
    [currentUser?.firstName, currentUser?.lastName].filter(Boolean).join(" ") ||
    "My Profile";

  const profileImage = currentUser?.profilePictureUrl || currentUser?.avatar || "";

  const initials = fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <aside className="flex h-full min-h-0 w-full flex-col overflow-y-auto bg-[#1B2858] px-3 pb-6 pt-5 text-white">
      <div className="flex items-center gap-2 px-2">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#303E75]">
          <GraduationCap size={21} strokeWidth={2} aria-hidden="true" />
        </div>

        <span className="text-[22px] font-extrabold tracking-tight">Gradify</span>

        <span className="rounded bg-[#354B9A] px-1.5 py-0.5 text-[10px] font-bold text-[#DDE4FF]">
          AI
        </span>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 rounded-lg bg-[#28376B] px-3 py-2 text-[10px] font-bold tracking-wide text-[#CFDAF4]">
        <span className="flex items-center gap-2">
          <GraduationCap size={13} aria-hidden="true" />
          STUDENT VIEW
        </span>
        <span>2026/27</span>
      </div>

      <nav aria-label="Student navigation" className="mt-5 pb-4">
        <NavigationGroup items={navItems} />
      </nav>

      <div className="mt-auto border-t border-white/10 pt-4">
        <Link
          to="/profile"
          className="flex items-center gap-3 rounded-xl bg-white/10 p-3 text-white no-underline transition hover:bg-white/15"
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-400 text-sm font-bold text-white">
            {profileImage ? (
              <img src={profileImage} alt={fullName} className="h-full w-full object-cover" />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{fullName}</p>
            <p className="truncate text-xs text-slate-300">{currentUser?.role || "Student"}</p>
          </div>
        </Link>
      </div>
    </aside>
  );
}
