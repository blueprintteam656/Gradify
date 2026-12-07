import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BarChart3, CalendarDays, CheckCircle2, ClipboardCheck,
  Clock3, FolderKanban, MessageSquare, RefreshCw, Users,
} from 'lucide-react';
import ProfileShell from '../../profile/components/ProfileShell';
import { getSupervisorDashboard } from '../../../services/api/supervisorService';

const card = 'rounded-2xl border border-slate-200 bg-white shadow-sm';
const statusStyles = {
  ON_TRACK: 'bg-emerald-50 text-emerald-700',
  BEHIND_SCHEDULE: 'bg-amber-50 text-amber-700',
  COMPLETED: 'bg-slate-100 text-slate-600',
};
const statusNames = {
  ON_TRACK: 'On Track',
  BEHIND_SCHEDULE: 'Behind Schedule',
  COMPLETED: 'Completed',
};

function formatDate(value) {
  if (!value) return 'Not set';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Not set'
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function Metric({ label, value, detail, icon: Icon, color }) {
  return (
    <article className={`${card} p-5`}>
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold text-slate-500">{label}</span>
        <span className={`rounded-xl p-2.5 ${color}`}><Icon size={19} /></span>
      </div>
      <p className="mt-3 text-3xl font-extrabold text-[#0f1d4a]">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{detail}</p>
    </article>
  );
}

function Panel({ title, icon: Icon, action, children }) {
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <h2 className="flex items-center gap-2 text-sm font-bold text-[#0f1d4a]">
          <Icon size={18} className="text-indigo-500" />{title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function SupervisorDashboard() {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const result = await getSupervisorDashboard({ signal: controller.signal });
        if (!mounted) return;
        setProjects(result.projects || []);
        setTasks(result.tasks || []);
        setRequests(result.requests || []);
      } catch (err) {
        if (mounted && !controller.signal.aborted) {
          setProjects([]);
          setTasks([]);
          setRequests([]);
          setError(err?.message || 'Unable to load supervisor dashboard.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => { mounted = false; controller.abort(); };
  }, [reload]);

  const projectRows = useMemo(() => projects.map((project) => {
    const projectTasks = tasks.filter((task) => task.projectId === project.id);
    const done = projectTasks.filter((task) => task.status === 'DONE').length;
    const progress = project.status === 'COMPLETED'
      ? 100
      : projectTasks.length ? Math.round((done / projectTasks.length) * 100) : 60;
    const delayed = projectTasks.filter(
      (task) => task.status !== 'DONE' && task.dueDate && new Date(task.dueDate) < new Date()
    ).length;
    return { ...project, progress, delayed, taskCount: projectTasks.length, done };
  }), [projects, tasks]);

  const pendingRequests = requests.filter((request) => request.status === 'PENDING');
  const delayedTotal = projectRows.reduce((sum, project) => sum + project.delayed, 0);

  function decideRequest(id, status) {
    setRequests((current) =>
      current.map((request) => (request.id === id ? { ...request, status } : request))
    );
    setNotice(status === 'ACCEPTED' ? 'Supervisor request accepted.' : 'Supervisor request declined.');
  }

  return (
    <ProfileShell active="Supervisor Dashboard" pageTitle="Supervisor Dashboard">
      <div className="mx-auto w-full max-w-7xl px-5 py-6 sm:px-7">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">Workspace › <b className="text-slate-800">Supervisor Dashboard</b></p>
            <h1 className="mt-2 text-2xl font-bold text-[#0f1d4a]">Supervisor Dashboard</h1>
            <p className="mt-1 text-sm text-slate-500">Review assigned teams and pending supervision requests.</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link to="/supervisor/analytics" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 no-underline hover:bg-slate-50">Analytics</Link>
            <Link to="/supervisor/activity-log" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 no-underline hover:bg-slate-50">Activity Log</Link>
            <button type="button" onClick={() => { setReload((v) => v + 1); setNotice(''); }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        </div>

        {error && <p role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="mb-5 rounded-lg bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">{notice}</p>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Metric label="Assigned Projects" value={loading ? '—' : projectRows.length} detail="Projects you supervise" icon={FolderKanban} color="bg-indigo-50 text-indigo-600" />
          <Metric label="Pending Requests" value={loading ? '—' : pendingRequests.length} detail="Teams waiting for your answer" icon={ClipboardCheck} color="bg-amber-50 text-amber-600" />
          <Metric label="Delayed Tasks" value={loading ? '—' : delayedTotal} detail="Past due and not completed" icon={Clock3} color="bg-rose-50 text-rose-600" />
        </div>

        <div className="mt-5 space-y-5">
          <Panel title="Supervisor Requests" icon={Users}>
            {loading ? (
              <p className="px-5 py-6 text-sm text-slate-500">Loading requests...</p>
            ) : requests.length === 0 ? (
              <p className="px-5 py-6 text-sm text-slate-500">No supervision requests right now.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {requests.map((request) => (
                  <div key={request.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0f1d4a]">{request.projectName}</p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {request.team} · {request.term} · {request.status === 'PENDING' ? 'Pending supervisor approval' : request.status === 'ACCEPTED' ? 'Accepted' : 'Declined'}
                      </p>
                    </div>

                    {request.status === 'PENDING' ? (
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => decideRequest(request.id, 'ACCEPTED')}
                          className="rounded-lg bg-[#1B2858] px-3 py-2 text-xs font-semibold text-white hover:bg-[#16204a]">
                          Accept Request
                        </button>
                        <button type="button" onClick={() => decideRequest(request.id, 'DECLINED')}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                          Decline Request
                        </button>
                      </div>
                    ) : (
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">
                        {request.status === 'ACCEPTED' ? 'Accepted' : 'Declined'}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel title="Assigned Projects" icon={FolderKanban}>
            {loading ? (
              <p className="px-5 py-6 text-sm text-slate-500">Loading projects...</p>
            ) : projectRows.length === 0 ? (
              <p className="px-5 py-6 text-sm text-slate-500">No projects found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] uppercase tracking-wide text-slate-400">
                      <th className="px-5 py-3 font-bold">Project / Team</th>
                      <th className="px-3 py-3 font-bold">Progress</th>
                      <th className="px-3 py-3 font-bold">Delayed Tasks</th>
                      <th className="px-3 py-3 font-bold">Last Activity</th>
                      <th className="px-5 py-3 text-right font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projectRows.map((project) => (
                      <tr key={project.id} className="border-b border-slate-50 last:border-0">
                        <td className="px-5 py-4">
                          <Link to={`/projects/${project.id}`} className="font-bold text-[#0f1d4a] no-underline hover:text-indigo-600">
                            {project.name}
                          </Link>
                          <p className="mt-1 text-[11px] text-slate-500">{project.team || 'Team'} · {statusNames[project.status] || project.status}</p>
                        </td>
                        <td className="px-3 py-4">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                              <div className="h-full rounded-full bg-[#6057F5]" style={{ width: `${project.progress}%` }} />
                            </div>
                            <b className="text-[#0f1d4a]">{project.progress}%</b>
                          </div>
                        </td>
                        <td className="px-3 py-4">
                          <span className={`rounded-md px-2 py-1 text-[10px] font-bold ${project.delayed > 0 ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                            {project.delayed} delayed
                          </span>
                        </td>
                        <td className="px-3 py-4 text-slate-500">{project.lastActivity || formatDate(project.deadline)}</td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap items-center justify-end gap-2">
                            <Link to={`/projects/${project.id}`} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-[#0f1d4a] no-underline hover:bg-slate-50">
                              View Project Details
                            </Link>
                            <Link to={`/projects/${project.id}/members`} className="inline-flex items-center gap-1 rounded-lg bg-[#1B2858] px-2.5 py-1.5 text-[11px] font-semibold text-white no-underline hover:bg-[#16204a]">
                              <MessageSquare size={12} /> Give Feedback
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <Panel title="Tasks Awaiting Review" icon={ClipboardCheck}>
              {tasks.filter((task) => task.status === 'IN_REVIEW').length === 0 ? (
                <p className="px-5 py-6 text-sm text-slate-500">No tasks currently in review.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {tasks.filter((task) => task.status === 'IN_REVIEW').map((task) => (
                    <Link key={task.id} to={`/tasks/${task.id}`} className="flex items-center justify-between gap-3 px-5 py-3 no-underline hover:bg-slate-50">
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-[#0f1d4a]">{task.title}</span>
                        <span className="mt-1 block text-[11px] text-slate-500">Due {formatDate(task.dueDate)}</span>
                      </span>
                      <span className="shrink-0 rounded-md bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">In Review</span>
                    </Link>
                  ))}
                </div>
              )}
            </Panel>

            <Panel title="Upcoming Project Deadlines" icon={CalendarDays}>
              {projectRows.length === 0 ? (
                <p className="px-5 py-6 text-sm text-slate-500">No upcoming project deadlines found.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {projectRows
                    .filter((project) => project.status !== 'COMPLETED')
                    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
                    .slice(0, 4)
                    .map((project) => (
                      <Link key={project.id} to={`/projects/${project.id}`} className="flex items-center gap-3 px-5 py-3 no-underline hover:bg-slate-50">
                        <span className="rounded-lg bg-indigo-50 p-2 text-indigo-600"><CalendarDays size={15} /></span>
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-bold text-[#0f1d4a]">{project.name}</span>
                          <span className="mt-1 block text-[11px] text-slate-500">{formatDate(project.deadline)}</span>
                        </span>
                      </Link>
                    ))}
                </div>
              )}
            </Panel>
          </div>

          <Panel title="Supervisor Workspace" icon={BarChart3}>
            <div className="grid grid-cols-1 gap-2 px-5 py-4 sm:grid-cols-3">
              <Link to="/supervisor/analytics" className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-3 text-xs font-semibold text-slate-700 no-underline hover:bg-indigo-50">Analytics <ArrowRight size={14} /></Link>
              <Link to="/supervisor/activity-log" className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-3 text-xs font-semibold text-slate-700 no-underline hover:bg-indigo-50">Activity Log <ArrowRight size={14} /></Link>
              <Link to="/projects" className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-3 text-xs font-semibold text-slate-700 no-underline hover:bg-indigo-50">Browse Projects <CheckCircle2 size={14} /></Link>
            </div>
          </Panel>
        </div>
      </div>
    </ProfileShell>
  );
}
