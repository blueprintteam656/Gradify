import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CloudUpload,
  Sparkles,
  SquareCheckBig,
} from "lucide-react";

import ProfileShell from "../../profile/components/ProfileShell";

// Quick Actions — Figma Module 02 (02 / Quick Actions / Default).
// Each card points at the route that already performs the action.
const QUICK_ACTIONS = [
  {
    id: "task",
    title: "Create Task",
    description: "Assign a new project task.",
    cta: "Create Task",
    icon: SquareCheckBig,
    to: "/tasks/create",
  },
  {
    id: "upload",
    title: "Upload File",
    description: "Add a project deliverable.",
    cta: "Upload File",
    icon: CloudUpload,
    to: "/ai-workspace/upload",
  },
  {
    id: "meeting",
    title: "Schedule Meeting",
    description: "Plan your next team meeting.",
    cta: "Schedule Meeting",
    icon: CalendarDays,
    to: "/collaboration/meetings",
  },
  {
    id: "ai",
    title: "Open AI Assistant",
    description: "Get project-specific AI help.",
    cta: "Open AI Assistant",
    icon: Sparkles,
    to: "/ai-workspace/chat",
  },
];

export default function QuickActions() {
  return (
    <ProfileShell active="Quick Actions" pageTitle="Quick Actions">
      <div className="mx-auto w-full max-w-7xl px-6 py-5">
        <div className="mb-5">
          <p className="text-xs text-slate-500">
            Workspace › <b className="text-slate-800">Quick Actions</b>
          </p>

          <h1 className="mt-1 text-2xl font-bold text-[#0f1d4a]">
            Quick Actions
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Shortcuts to your most-used workspace features.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {QUICK_ACTIONS.map(({ id, title, description, cta, icon: Icon, to }) => (
            <article
              key={id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <span className="flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500">
                <Icon size={16} />
              </span>

              <h2 className="mt-3 text-sm font-bold text-[#0f1d4a]">
                {title}
              </h2>

              <p className="mt-1 flex-1 text-xs leading-5 text-slate-500">
                {description}
              </p>

              <Link
                to={to}
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0f1d4a] no-underline hover:text-indigo-600"
              >
                {cta}
                <ArrowRight size={12} />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </ProfileShell>
  );
}
