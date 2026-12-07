import { Link } from "react-router-dom";
import { Bell, LogOut, Plus, Search, Settings } from "lucide-react";
import ThemeToggle from "../ui/ThemeToggle";
import { useAuth } from "../../hooks/useAuth";
import { ROLES } from "../../constants/roles";

export default function Navbar() {
  const { currentUser, logout, switchRole } = useAuth();

  return (
    <nav className="flex min-h-[68px] min-w-0 items-center justify-between gap-2 px-2 sm:gap-3 sm:px-6">
      {/* Brand */}
      <Link
        to="/"
        className="shrink-0 text-base font-extrabold text-[#1B2858] no-underline sm:text-xl"
      >
        Gradify
      </Link>

      {/* Global search — matches the Figma top bar */}
      <form
        role="search"
        onSubmit={(event) => event.preventDefault()}
        className="hidden min-w-0 flex-1 justify-center px-2 md:flex"
      >
        <label className="relative flex w-full max-w-[420px] items-center">
          <span className="sr-only">Search projects, tasks, team members</span>
          <Search
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 text-slate-400"
          />
          <input
            type="search"
            placeholder="Search projects, tasks, team members..."
            className="w-full rounded-xl border border-[#E8ECF5] bg-[#F8F9FC] py-2.5 pl-9 pr-3 text-xs text-[#1B2858] placeholder:text-slate-400 focus:border-[#6057F5] focus:bg-white focus:outline-none"
          />
        </label>
      </form>

      {/* Actions */}
      <div className="flex min-w-0 shrink-0 items-center justify-end gap-1 sm:gap-2">
        <Link
          to="/tasks/create"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B2858] px-3 py-2 text-xs font-semibold text-white no-underline transition-colors hover:bg-[#16204a]"
        >
          <Plus size={15} />
          <span className="hidden sm:inline">Quick Create</span>
        </Link>

        <Link
          to="/dashboard/notifications"
          title="Notifications"
          aria-label="Notifications"
          className="relative flex shrink-0 items-center rounded-lg p-2 text-[#1B2858] no-underline transition-colors hover:bg-[#F2F4FF]"
        >
          <Bell size={19} />
          <span className="absolute right-1.5 top-1.5 h-[6px] w-[6px] rounded-full bg-rose-500" aria-hidden="true" />
        </Link>

        {currentUser && (
          <select
            value={currentUser.role}
            onChange={(e) => switchRole(e.target.value)}
            title="Dev: Switch Role"
            aria-label="Switch role"
            className="hidden max-w-[75px] rounded-lg border border-[#E8ECF5] bg-white px-1 py-2 text-xs text-[#1B2858] sm:block sm:max-w-none sm:px-3 sm:text-sm"
          >
            {Object.values(ROLES).map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        )}

        <div className="shrink-0">
          <ThemeToggle />
        </div>

        {currentUser && (
          <>
            {/* Settings Button */}
            <Link
              to="/profile/settings"
              title="Settings"
              aria-label="Settings"
              className="flex shrink-0 items-center gap-1 rounded-lg px-2 py-2 text-sm font-semibold text-[#1B2858] no-underline transition-colors hover:bg-[#F2F4FF]"
            >
              <Settings size={19} />
              <span className="hidden xl:inline">Settings</span>
            </Link>

            {/* User Name */}
            <span className="hidden max-w-[220px] truncate text-sm font-medium text-[#1B2858] xl:block">
              {currentUser.name} ({currentUser.role})
            </span>

            {/* Logout Button */}
            <button
              type="button"
              onClick={logout}
              title="Logout"
              aria-label="Logout"
              className="flex shrink-0 items-center gap-2 rounded-lg border border-[#E8ECF5] bg-white px-2 py-2 text-sm font-semibold text-[#1B2858] transition-colors hover:bg-[#F2F4FF] sm:px-3"
            >
              <LogOut size={17} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
