
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FolderKanban,
  Layers3,
  ListTodo,
  MessageSquareText,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../../../hooks/useAuth";
import { getTasks } from "../../../services/mock/mockTasksService";
import { getProjects } from "../../../services/mock/mockProjectsService";
import usersData from "../../../mocks/data/users.json";
import ProfileShell from "../../profile/components/ProfileShell";

// PLACEHOLDER — design values from Figma Module 02. Replace with the student
// dashboard endpoint once the backend exposes it; nothing in the app computes
// these today (the mock dataset would report 25% / 1 / 3 / 1 for the demo user).
const DESIGN_PLACEHOLDER_STATS = {
  overallProgress: 72,
  activeProjects: 2,
  pendingTasks: 8,
  completedTasks: 12,
};

const FILTERS = ["All Tasks", "In Progress", "Under Review", "Completed"];

const STATUS = {
  TODO: ["To Do", "bg-slate-100 text-slate-600"],
  IN_PROGRESS: ["In Progress", "bg-emerald-50 text-emerald-700"],
  IN_REVIEW: ["Under Review", "bg-indigo-50 text-indigo-700"],
  DONE: ["Completed", "bg-emerald-50 text-emerald-700"],
};

const PRIORITY = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-sky-50 text-sky-700",
  HIGH: "bg-amber-50 text-amber-700",
  CRITICAL: "bg-rose-100 text-rose-800",
};

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
}

function daysUntil(value) {
  const today = new Date();
  const due = new Date(value);
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);

  return Math.round((due - today) / 86400000);
}

// Month grid used by the "Calendar Preview" card (Figma Module 02).
function CalendarPreview() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const first = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: first }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const monthLabel = today.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div className="px-5 py-4">
      <p className="mb-3 text-xs font-bold text-[#0f1d4a]">{monthLabel}</p>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-400">
        {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
          <span key={`${day}-${index}`}>{day}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1 text-center text-[11px] text-slate-600">
        {cells.map((day, index) => (
          <span
            key={index}
            className={
              day === today.getDate()
                ? "rounded-md bg-[#E7E4FF] py-1 font-bold text-[#4B3BB8]"
                : "py-1"
            }
          >
            {day || ""}
          </span>
        ))}
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, iconStyle, progress }) {
  return (
    <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
          {title}
        </p>
        <span className={`rounded-xl p-2.5 ${iconStyle}`}>
          <Icon size={18} />
        </span>
      </div>

      <h2 className="mt-3 text-3xl font-extrabold text-[#0f1d4a]">
        {value}
      </h2>
      <p className="mt-1 text-xs text-slate-400">{subtitle}</p>

      {progress !== undefined && (
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </article>
  );
}

function initialsOf(name) {
  return String(name || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

function timeAgo(value) {
  if (!value) return "—";

  const diff = Date.now() - new Date(value).getTime();
  const minutes = Math.max(0, Math.round(diff / 60000));

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;

  const days = Math.round(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return formatDate(value);
}

function Section({ title, icon: Icon, action, children }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <h2 className="flex items-center gap-2 text-sm font-bold text-[#0f1d4a]">
          <Icon size={17} className="text-indigo-500" />
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function Dashboard() {
  const { currentUser } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All Tasks");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let alive = true;

    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const [taskData, projectData] = await Promise.all([
          getTasks(),
          getProjects(),
        ]);

        if (alive) {
          setTasks(Array.isArray(taskData) ? taskData : []);
          setProjects(Array.isArray(projectData) ? projectData : []);
        }
      } catch {
        if (alive) setError("Failed to load dashboard data.");
      } finally {
        if (alive) setLoading(false);
      }
    }

    loadData();

    return () => {
      alive = false;
    };
  }, [refresh]);

  const myProjects = useMemo(
    () =>
      projects.filter(
        (project) =>
          project.ownerId === currentUser?.id ||
          project.members?.includes(currentUser?.id)
      ),
    [projects, currentUser?.id]
  );

  const myProjectIds = useMemo(
    () => new Set(myProjects.map((project) => project.id)),
    [myProjects]
  );

  const projectTasks = useMemo(
    () => tasks.filter((task) => myProjectIds.has(task.projectId)),
    [tasks, myProjectIds]
  );

  const completed = projectTasks.filter(
    (task) => task.status === "DONE"
  ).length;

  const pending = projectTasks.filter(
    (task) => task.status === "IN_REVIEW"
  ).length;

  const active = projectTasks.filter(
    (task) => task.status !== "DONE"
  ).length;

  const progress = projectTasks.length
    ? Math.round((completed / projectTasks.length) * 100)
    : 0;

  const filteredTasks = useMemo(() => {
    const query = search.toLowerCase().trim();

    return projectTasks.filter((task) => {
      const project = myProjects.find(
        (p) => p.id === task.projectId
      );

      const matchesSearch =
        !query ||
        task.title?.toLowerCase().includes(query) ||
        project?.name?.toLowerCase().includes(query);

      const matchesFilter =
        filter === "All Tasks" ||
        (filter === "In Progress" && task.status === "IN_PROGRESS") ||
        (filter === "Under Review" && task.status === "IN_REVIEW") ||
        (filter === "Completed" && task.status === "DONE");

      return matchesSearch && matchesFilter;
    });
  }, [projectTasks, myProjects, search, filter]);

  const deadlines = useMemo(
    () =>
      projectTasks
        .filter((task) => task.status !== "DONE" && task.dueDate)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 4),
    [projectTasks]
  );

  // PLACEHOLDER — the Figma "Active Projects" card shows 72% / 55%; per-project
  // progress will come from the projects endpoint once it exists.
  const ACTIVE_PROJECT_SAMPLES = [
    { progress: 72, status: "In Progress" },
    { progress: 55, status: "Under Review" },
  ];

  const activeProjects = useMemo(() => {
    const pool = projects.filter((project) => project.status !== "COMPLETED");
    const preferred = myProjects.filter((project) => project.status !== "COMPLETED");
    const merged = [...preferred, ...pool.filter((p) => !preferred.some((q) => q.id === p.id))];

    return merged.slice(0, 2).map((project, index) => ({
      ...project,
      progress: ACTIVE_PROJECT_SAMPLES[index]?.progress ?? 60,
      statusLabel: ACTIVE_PROJECT_SAMPLES[index]?.status ?? "In Progress",
    }));
  }, [projects, myProjects]);

  const recentActivity = useMemo(() => {
    return [...tasks]
      .filter((task) => task.updatedAt || task.dueDate)
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt || b.dueDate) -
          new Date(a.updatedAt || a.createdAt || a.dueDate)
      )
      .slice(0, 3)
      .map((task) => {
        const person = usersData.find(
          (user) => user.id === task.assigneeId
        );
        const actor =
          task.assignee ||
          person?.name ||
          task.assigneeName ||
          task.owner ||
          "Team member";

        return {
          id: task.id,
          actor,
          initials: initialsOf(actor),
          title: task.title || "Untitled task",
          action: task.updatedAt ? "updated a task" : "created a task",
          ago: timeAgo(task.updatedAt || task.createdAt || task.dueDate),
        };
      });
  }, [tasks]);

  const firstName =
    currentUser?.firstName ||
    currentUser?.name?.split(" ")[0] ||
    "Student";

  return (
    <ProfileShell active="Dashboard" pageTitle="Dashboard">
      <div className="mx-auto w-full max-w-7xl px-6 py-5">
        {/* HEADER */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">
              Workspace › <b className="text-slate-800">Dashboard</b>
            </p>

            <h1 className="mt-1 text-2xl font-bold text-[#0f1d4a]">
              Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Welcome back, {firstName}. Here is your graduation workspace at a glance.
            </p>
          </div>

          <div className="flex flex-wrap items-start gap-2">
            <button
              type="button"
              onClick={() => setRefresh((value) => value + 1)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw size={14} />
              Refresh Dashboard
            </button>

            <div className="flex flex-col items-end gap-1">
              {myProjects.length === 0 ? (
                <Link
                  to="/projects/create"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0f1d4a] px-4 py-3 text-xs font-semibold text-white no-underline hover:bg-[#16295f]"
                >
                  <Plus size={15} />
                  Create Project
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  title="Available only to eligible students not leading an active project"
                  className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-[#0f1d4a]/50 px-4 py-3 text-xs font-semibold text-white"
                >
                  <Plus size={15} />
                  Create Project
                </button>
              )}

              <span className="text-[10px] text-slate-400">
                Available only to eligible students not leading an active project
              </span>
            </div>
          </div>
        </div>

        {/* STATS — Figma Module 02 dashboard KPIs.
            PLACEHOLDER: the Auth API in this repo has no dashboard endpoints yet
            (only auth, lookups and upload). These four values are the design
            figures and must be replaced by a student-dashboard endpoint
            (e.g. GET /api/dashboard/student) returning overallProgress,
            activeProjects, pendingTasks, completedTasks. */}
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Overall Progress"
            value={`${DESIGN_PLACEHOLDER_STATS.overallProgress}%`}
            subtitle="Across your active projects"
            icon={ArrowUpRight}
            iconStyle="bg-indigo-50 text-indigo-500"
            progress={DESIGN_PLACEHOLDER_STATS.overallProgress}
          />

          <StatCard
            title="Active Projects"
            value={String(DESIGN_PLACEHOLDER_STATS.activeProjects)}
            subtitle="Projects you are part of"
            icon={FolderKanban}
            iconStyle="bg-blue-50 text-blue-500"
          />

          <StatCard
            title="Pending Tasks"
            value={String(DESIGN_PLACEHOLDER_STATS.pendingTasks)}
            subtitle="Tasks still open"
            icon={ListTodo}
            iconStyle="bg-amber-50 text-amber-500"
          />

          <StatCard
            title="Completed Tasks"
            value={String(DESIGN_PLACEHOLDER_STATS.completedTasks)}
            subtitle="Completed project tasks"
            icon={CheckCircle2}
            iconStyle="bg-emerald-50 text-emerald-500"
          />
        </div>

        {/* ACTIVE PROJECTS + CALENDAR PREVIEW — Figma Module 02 */}
        <div className="mb-5 grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,1fr)]">
          <Section
            title="Active Projects"
            icon={FolderKanban}
            action={
              <Link
                to="/projects"
                className="flex items-center gap-1 text-xs font-semibold text-indigo-600 no-underline"
              >
                View Projects <ArrowRight size={13} />
              </Link>
            }
          >
            {activeProjects.length === 0 ? (
              <p className="px-5 py-6 text-sm text-slate-500">No active projects yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {activeProjects.map((project) => (
                  <div key={project.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#0f1d4a]">{project.name}</p>
                      <span className="rounded-md bg-[#EEF1FF] px-2 py-1 text-[10px] font-bold text-[#4059bb]">
                        {project.statusLabel}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#6057F5]"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                      <b className="text-xs text-[#0f1d4a]">{project.progress}%</b>
                      <Link
                        to={`/projects/${project.id}`}
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#0f1d4a] no-underline hover:bg-slate-50"
                      >
                        View Project
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Section>

          <Section
            title="Calendar Preview"
            icon={CalendarDays}
            action={
              <Link
                to="/tasks/calendar"
                className="flex items-center gap-1 text-xs font-semibold text-indigo-600 no-underline"
              >
                Open Calendar <ArrowRight size={13} />
              </Link>
            }
          >
            <CalendarPreview />
          </Section>
        </div>

        {/* AI SUGGESTIONS — Figma Module 02 */}
        <section className="mb-5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#3A2A8C] via-[#4B33B5] to-[#5B3FD1] p-5 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Sparkles size={17} /> AI Suggestions
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
                Smart insights
              </span>
            </h2>

            <Link
              to="/ai-workspace/chat"
              className="rounded-lg bg-white px-3 py-2 text-[11px] font-bold text-[#3A2A8C] no-underline"
            >
              Open AI Assistant
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              {
                title: "Workload balance",
                body: "Two tasks are due this week; move one to next sprint to keep velocity steady.",
              },
              {
                title: "SRS review prep",
                body: "Finalise the database design section before the supervisor review.",
              },
              {
                title: "Milestone velocity",
                body: "Your project is on track for the next milestone at the current pace.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-xl bg-white/10 p-4">
                <p className="text-xs font-bold">{item.title}</p>
                <p className="mt-1 text-[11px] leading-5 text-white/80">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CONTENT */}
        <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)]">
          <div className="min-w-0 space-y-5">
            {/* TASKS TABLE */}
            <Section
              title="Active Tasks & Milestones"
              icon={ListTodo}
              action={
                <Link
                  to="/tasks"
                  className="flex items-center gap-1 text-xs font-semibold text-indigo-600 no-underline"
                >
                  View All <ArrowRight size={13} />
                </Link>
              }
            >
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="flex flex-wrap gap-1">
                  {FILTERS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setFilter(item)}
                      className={`rounded-lg px-3 py-2 text-[11px] font-semibold ${
                        filter === item
                          ? "bg-indigo-50 text-indigo-600"
                          : "text-slate-400 hover:bg-slate-50"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                  <Search size={14} className="text-slate-400" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search tasks..."
                    className="w-28 bg-transparent text-xs outline-none"
                  />
                </label>
              </div>

              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[590px] border-collapse text-left">
                  <thead className="bg-slate-50">
                    <tr className="text-[10px] uppercase text-slate-400">
                      <th className="px-4 py-3">Task & Project</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3">Priority</th>
                      <th className="px-3 py-3">Due Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {!loading &&
                      !error &&
                      filteredTasks.map((task) => {
                        const project = myProjects.find(
                          (p) => p.id === task.projectId
                        );

                        const status = STATUS[task.status] || STATUS.TODO;

                        return (
                          <tr
                            key={task.id}
                            className="border-t border-slate-100"
                          >
                            <td className="px-4 py-4">
                              <Link
                                to={`/tasks/${task.id}`}
                                className="block text-xs font-bold text-[#0f1d4a] no-underline hover:text-indigo-600"
                              >
                                {task.title}
                              </Link>
                              <p className="mt-1 text-[11px] text-slate-400">
                                {project?.name || "Project"}
                              </p>
                            </td>

                            <td className="px-3 py-4">
                              <span
                                className={`rounded-md px-2 py-1 text-[10px] font-semibold ${status[1]}`}
                              >
                                {status[0]}
                              </span>
                            </td>

                            <td className="px-3 py-4">
                              <span
                                className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
                                  PRIORITY[task.priority] || PRIORITY.LOW
                                }`}
                              >
                                {task.priority || "LOW"}
                              </span>
                            </td>

                            <td className="px-3 py-4 text-[11px] text-slate-500">
                              {formatDate(task.dueDate)}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>

                {(loading || error || filteredTasks.length === 0) && (
                  <p className="px-5 py-10 text-center text-xs text-slate-400">
                    {loading
                      ? "Loading tasks..."
                      : error || "No matching tasks found."}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
                <span className="text-xs text-slate-400">
                  Showing {filteredTasks.length} tasks
                </span>
                <Link
                  to="/tasks/kanban"
                  className="text-xs font-semibold text-indigo-600 no-underline"
                >
                  Open Kanban Board →
                </Link>
              </div>
            </Section>

            {/* PROJECTS */}
            <Section
              title="My Projects"
              icon={FolderKanban}
              action={
                <Link
                  to="/projects"
                  className="text-xs font-semibold text-indigo-600 no-underline"
                >
                  View All →
                </Link>
              }
            >
              <div className="grid gap-3 p-5 sm:grid-cols-2">
                {myProjects.map((project) => {
                  const list = projectTasks.filter(
                    (task) => task.projectId === project.id
                  );
                  const done = list.filter(
                    (task) => task.status === "DONE"
                  ).length;
                  const percent = list.length
                    ? Math.round((done / list.length) * 100)
                    : 0;

                  return (
                    <Link
                      key={project.id}
                      to={`/projects/${project.id}`}
                      className="rounded-xl border border-slate-200 bg-[#f8f9fc] p-4 no-underline hover:bg-indigo-50"
                    >
                      <div className="flex items-center justify-between">
                        <FolderKanban size={18} className="text-indigo-500" />
                        <ArrowUpRight size={15} className="text-slate-400" />
                      </div>

                      <h3 className="mt-3 text-sm font-bold text-[#0f1d4a]">
                        {project.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {done}/{list.length} tasks completed
                      </p>

                      <div className="mt-4 h-1.5 rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-indigo-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </Link>
                  );
                })}

                {!loading && myProjects.length === 0 && (
                  <p className="text-xs text-slate-500">
                    No assigned projects yet.
                  </p>
                )}
              </div>
            </Section>
          </div>

          {/* RIGHT SIDE */}
          <aside className="min-w-0 space-y-5">
            <Section
              title="Recent Activity"
              icon={ListTodo}
              action={
                <Link
                  to="/dashboard/recent-activity"
                  className="flex items-center gap-1 text-xs font-semibold text-indigo-600 no-underline"
                >
                  View all
                  <ArrowRight size={12} />
                </Link>
              }
            >
              <div className="divide-y divide-slate-100">
                {recentActivity.map((item) => (
                  <Link
                    key={item.id}
                    to={`/tasks/${item.id}`}
                    className="flex items-center gap-3 px-5 py-3 no-underline hover:bg-indigo-50"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[10px] font-bold text-indigo-600">
                      {item.initials}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#0f1d4a]">
                        {item.actor} {item.action}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">
                        {item.title} · Task
                      </p>
                    </div>

                    <span className="shrink-0 text-[10px] text-slate-400">
                      {item.ago}
                    </span>
                  </Link>
                ))}

                {!loading && recentActivity.length === 0 && (
                  <p className="px-5 py-9 text-center text-xs text-slate-400">
                    No activity yet.
                  </p>
                )}
              </div>
            </Section>

            <Section
              title="Upcoming Deadlines"
              icon={CalendarDays}
              action={
                <Link
                  to="/dashboard/upcoming-deadlines"
                  className="flex items-center gap-1 text-xs font-semibold text-indigo-600 no-underline"
                >
                  View all
                  <ArrowRight size={12} />
                </Link>
              }
            >
              <div className="space-y-3 p-4">
                {deadlines.map((task) => {
                  const days = daysUntil(task.dueDate);

                  return (
                    <Link
                      key={task.id}
                      to={`/tasks/${task.id}`}
                      className="flex items-center gap-3 rounded-xl bg-[#f8f9fc] p-3 no-underline hover:bg-indigo-50"
                    >
                      <span className="rounded-lg bg-indigo-50 p-2 text-indigo-500">
                        <Clock3 size={17} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-[#0f1d4a]">
                          {task.title}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {formatDate(task.dueDate)}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold ${
                          PRIORITY[task.priority] || PRIORITY.LOW
                        }`}
                      >
                        {task.priority === "HIGH"
                          ? "High"
                          : task.priority === "MEDIUM"
                          ? "Medium"
                          : task.priority === "LOW"
                          ? "Low"
                          : task.priority || "—"}
                      </span>
                    </Link>
                  );
                })}

                {!loading && deadlines.length === 0 && (
                  <p className="py-5 text-center text-xs text-slate-400">
                    No deadlines found.
                  </p>
                )}
              </div>
            </Section>

            {/* AI CARD */}
            <div className="rounded-2xl bg-gradient-to-br from-[#1b2559] to-indigo-600 p-5 text-white shadow-sm">
              <div className="flex size-10 items-center justify-center rounded-xl bg-white/15">
                <Sparkles size={20} />
              </div>

              <h3 className="mt-4 text-base font-bold">
                AI Suggestions
              </h3>

              <p className="mt-2 text-xs leading-5 text-indigo-100">
                Explore AI-powered recommendations to improve
                your project workflow.
              </p>

              <Link
                to="/ai-workspace/recommendations"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-indigo-700 no-underline hover:bg-indigo-50"
              >
                Explore AI Insights
                <ArrowRight size={14} />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </ProfileShell>
  );
}
