const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export interface ApiTask {
  task_name: string;
  duration: number;
  status: string;
  risk_flag: boolean;
}

export interface ApiProject {
  id: string;
  title: string;
  description: string;
  team_size: number;
  predicted_duration: number;
  risk_level: string;
  risk_probability: number;
  tasks: ApiTask[];
}

export interface ProjectCreate {
  title: string;
  description: string;
  team_size: number;
}

// Normalized project for UI use
export interface Project {
  id: string;
  title: string;
  description: string;
  team_size: number;
  predicted_duration: string;
  risk_level: "Low" | "Medium" | "High";
  risk_probability: number;
  status: "On Track" | "Delayed";
  created_date: string;
  tasks: {
    id: string;
    task_name: string;
    duration: string;
    status: "Completed" | "Pending" | "In Progress";
    risk_flag: boolean;
  }[];
}

function normalizeProject(p: ApiProject): Project {
  const durationDays = p.predicted_duration;
  const durationStr = durationDays >= 7
    ? `${Math.round(durationDays / 7)} weeks`
    : `${Math.round(durationDays)} days`;

  // Derive status from risk
  const status: "On Track" | "Delayed" = p.risk_probability > 60 ? "Delayed" : "On Track";

  return {
    id: p.id,
    title: p.title,
    description: p.description,
    team_size: p.team_size,
    predicted_duration: durationStr,
    risk_level: (p.risk_level as Project["risk_level"]) || "Medium",
    risk_probability: p.risk_probability,
    status,
    created_date: new Date().toISOString().split("T")[0],
    tasks: p.tasks.map((t, i) => ({
      id: `${p.id}-task-${i}`,
      task_name: t.task_name,
      duration: t.duration >= 7
        ? `${Math.round(t.duration / 7)} weeks`
        : `${Math.round(t.duration)} days`,
      status: (t.status as Project["tasks"][0]["status"]) || "Pending",
      risk_flag: t.risk_flag,
    })),
  };
}

export async function fetchProjects(): Promise<Project[]> {
  const res = await fetch(`${API_BASE}/projects`);
  if (!res.ok) throw new Error("Failed to fetch projects");
  const data: ApiProject[] = await res.json();
  return data.map(normalizeProject);
}

export async function fetchProject(id: string): Promise<Project> {
  const res = await fetch(`${API_BASE}/projects/${id}`);
  if (!res.ok) throw new Error("Project not found");
  const data: ApiProject = await res.json();
  return normalizeProject(data);
}

export async function createProject(body: ProjectCreate): Promise<Project> {
  const res = await fetch(`${API_BASE}/projects`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Failed to create project" }));
    throw new Error(err.detail || "Failed to create project");
  }
  const data: ApiProject = await res.json();
  return normalizeProject(data);
}

export async function updateTasks(projectId: string, tasks: ApiTask[]): Promise<Project> {
  const res = await fetch(`${API_BASE}/projects/${projectId}/tasks`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tasks }),
  });
  if (!res.ok) throw new Error("Failed to update tasks");
  const data: ApiProject = await res.json();
  return normalizeProject(data);
}
