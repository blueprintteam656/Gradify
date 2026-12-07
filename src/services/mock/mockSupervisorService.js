
import projects from "../../mocks/data/projects.json";
import tasks from "../../mocks/data/tasks.json";
import users from "../../mocks/data/users.json";

const delay = (ms = 300) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export async function getSupervisorDashboard(supervisorId) {
  await delay();

  // Temporary mock fallback.
  // PLACEHOLDER: the Auth API in this repo has no supervisor endpoints yet, so
  // `requests` below is seeded data. Replace with GET /api/supervisor/dashboard
  // (assigned projects, pending requests, delayed tasks) and
  // PATCH /api/supervisor/requests/{id} for Accept/Decline.
  // The backend must return only projects assigned to this supervisor.
  const supervisedProjects = supervisorId
    ? projects.filter((project) => project.supervisorId === supervisorId)
    : projects.filter((project) => Boolean(project.supervisorId));

  const projectIds = new Set(
    supervisedProjects.map((project) => project.id)
  );

  const supervisedTasks = tasks.filter((task) =>
    projectIds.has(task.projectId)
  );

  const studentIds = new Set(
    supervisedProjects.flatMap(
      (project) => project.members ?? []
    )
  );

  const students = users.filter(
    (user) =>
      studentIds.has(user.id) &&
      ["TeamLeader", "TeamMember"].includes(user.role)
  );

  const pendingReviews = supervisedTasks.filter(
    (task) => task.status === "IN_REVIEW"
  );

  return {
    totalProjects: supervisedProjects.length,
    activeStudents: students.length,
    pendingReviews: pendingReviews.length,
    completedProjects: supervisedProjects.filter(
      (project) => project.status === "COMPLETED"
    ).length,
    projects: supervisedProjects,
    tasks: supervisedTasks,
    reviews: pendingReviews,
    requests: [
      {
        id: 'req-1',
        projectName: 'Smart Campus Platform',
        team: 'Team 02',
        term: '2026-2027',
        submittedAt: '2026-12-03T09:00:00Z',
        status: 'PENDING',
      },
    ],
  };
}

export async function getAnalytics() {
  await delay();

  return {
    projectCompletion: [],
    taskDistribution: [],
    activityTrend: [],
  };
}

export async function getActivityLog() {
  await delay();
  return [];
}
