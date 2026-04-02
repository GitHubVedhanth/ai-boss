import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchProject, updateTasks, Project, ApiTask } from "@/lib/api";
import MetricCard from "@/components/MetricCard";
import RiskBadge, { riskColor } from "@/components/RiskBadge";

const parseDur = (d: string) => parseInt(d) || 2;

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: project, isLoading, error } = useQuery<Project>({
    queryKey: ["project", id],
    queryFn: () => fetchProject(id!),
    enabled: !!id,
  });

  const [taskStatuses, setTaskStatuses] = useState<Record<string, string>>({});
  const [initialized, setInitialized] = useState(false);

  // Initialize task statuses when project loads
  if (project && !initialized) {
    setTaskStatuses(Object.fromEntries(project.tasks.map((t) => [t.id, t.status])));
    setInitialized(true);
  }

  const taskMutation = useMutation({
    mutationFn: (tasks: ApiTask[]) => updateTasks(id!, tasks),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["projects"] }),
  });

  const toggleTask = (taskId: string, task: Project["tasks"][0]) => {
    const newStatus = taskStatuses[taskId] === "Completed" ? "Pending" : "Completed";
    setTaskStatuses((prev) => ({ ...prev, [taskId]: newStatus }));

    // Send update to backend
    if (project) {
      const updatedTasks: ApiTask[] = project.tasks.map((t) => ({
        task_name: t.task_name,
        duration: parseDur(t.duration),
        status: t.id === taskId ? newStatus : (taskStatuses[t.id] || t.status),
        risk_flag: t.risk_flag,
      }));
      taskMutation.mutate(updatedTasks);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-20 text-muted-foreground animate-fade-in">
        <span className="inline-block animate-spin text-2xl mb-3">⟳</span>
        <div>Loading project...</div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="p-12 text-center text-muted-foreground animate-fade-in">
        <div className="text-destructive font-semibold mb-2">⚠ {error ? "Could not load project" : "Project not found"}</div>
        <button onClick={() => navigate("/")} className="text-primary bg-transparent border-none cursor-pointer">
          Go back to Dashboard
        </button>
      </div>
    );
  }

  const tasks = project.tasks;
  const completed = tasks.filter((t) => taskStatuses[t.id] === "Completed").length;
  const pct = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const maxDur = Math.max(...tasks.map((t) => parseDur(t.duration)), 1);
  const aiConf = 100 - project.risk_probability;
  const rc = riskColor(project.risk_level);

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-start mb-7">
        <div>
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-1.5 border-none bg-transparent text-muted-foreground text-xs mb-3.5 hover:text-foreground transition-colors cursor-pointer"
          >
            ← Dashboard
          </button>
          <h1 className="text-2xl font-bold text-foreground">{project.title}</h1>
          <div className="flex gap-2.5 mt-2.5">
            <RiskBadge label={project.status} type="status" level={project.status} />
            <RiskBadge label={`${project.risk_level} Risk`} type="risk" level={project.risk_level} />
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-[10px] border border-border bg-[rgba(255,255,255,0.05)] text-foreground text-[13px] font-medium hover:bg-[rgba(255,255,255,0.09)] transition-colors cursor-pointer">
          📥 Export Excel
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-4 gap-3.5 mb-5">
        <MetricCard icon="👥" label="Team Size" value={`${project.team_size} people`} color="#00c4ff" />
        <MetricCard icon="⏱" label="Duration" value={project.predicted_duration} sub="estimated" color="#8b5cf6" />
        <MetricCard icon="🛡" label="Risk Probability" value={`${project.risk_probability}%`} sub="chance of issues" color={rc} />
        <MetricCard icon="📅" label="Created" value={project.created_date} color="#f59e0b" />
      </div>

      {/* Progress + Risk */}
      <div className="grid grid-cols-2 gap-3.5 mb-5">
        <div className="bg-surface border border-border rounded-2xl p-6">
          <div className="text-sm font-semibold text-foreground mb-4">Task Progress</div>
          <div className="flex justify-between mb-2">
            <span className="text-[13px] text-muted-foreground">{completed} of {tasks.length} completed</span>
            <span className="text-[13px] text-primary font-bold">{pct}%</span>
          </div>
          <div className="h-2.5 rounded bg-muted overflow-hidden">
            <div className="h-full rounded gradient-progress animate-progress" style={{ "--target-width": `${pct}%` } as React.CSSProperties} />
          </div>
          <div className="text-[28px] font-extrabold text-foreground mt-4 leading-none">{pct}%</div>
          <div className="text-xs text-muted-foreground mt-1">overall completion</div>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-6">
          <div className="text-sm font-semibold text-foreground mb-4">Risk Assessment</div>
          <div className="flex items-center gap-4 mb-5">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-[22px] flex-shrink-0"
              style={{ background: `${rc}22`, border: `3px solid ${rc}` }}
            >
              {project.risk_level === "High" ? "⚠" : project.risk_level === "Medium" ? "⚡" : "✓"}
            </div>
            <div>
              <div className="text-lg font-bold" style={{ color: rc }}>{project.risk_level} Risk</div>
              <div className="text-xs text-muted-foreground">overall risk level</div>
            </div>
          </div>
          <div className="bg-[rgba(255,255,255,0.04)] rounded-[10px] p-3.5">
            <div className="flex justify-between mb-1.5">
              <span className="text-xs text-muted-foreground">AI Confidence</span>
              <span className="text-xs text-primary font-bold">{aiConf}%</span>
            </div>
            <div className="h-[7px] rounded bg-muted overflow-hidden">
              <div className="h-full rounded bg-primary transition-all duration-700" style={{ width: `${aiConf}%` }} />
            </div>
            <div className="text-[11px] text-muted-foreground mt-2">Risk probability: {project.risk_probability}%</div>
          </div>
        </div>
      </div>

      {/* Task Duration Chart */}
      <div className="bg-surface border border-border rounded-2xl p-6 mb-5">
        <div className="text-sm font-semibold text-foreground mb-1">Task Duration Breakdown</div>
        <div className="text-[11px] text-muted-foreground mb-4">Estimated duration per task</div>
        <div className="flex items-end gap-2.5 h-[140px]">
          {tasks.map((t, i) => {
            const h = Math.max(Math.round((parseDur(t.duration) / maxDur) * 120), 8);
            const color = i % 2 === 0 ? "#00c4ff" : "#8b5cf6";
            return (
              <div key={t.id} className="flex flex-col items-center gap-1 flex-1">
                <span className="text-[10px] text-muted-foreground">{t.duration}</span>
                <div
                  className="w-full rounded-t"
                  style={{ height: h, background: `linear-gradient(to top, ${color}66, ${color})` }}
                  title={`${t.task_name}: ${t.duration}`}
                />
                <span className="text-[9px] text-muted-foreground text-center truncate max-w-[55px]">
                  {t.task_name.split(" ")[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Task Table */}
      <div className="bg-surface border border-border rounded-2xl p-6">
        <div className="text-sm font-semibold text-foreground mb-4">
          📋 Subtasks <span className="text-xs text-muted-foreground font-normal">(click checkbox to toggle completion)</span>
        </div>
        <div className="grid grid-cols-[36px_30px_1fr_100px_110px_80px] px-4 py-2 text-[10px] text-muted-foreground tracking-wider uppercase border-b border-border">
          <span>Done</span><span>#</span><span>Task Name</span><span>Duration</span><span>Status</span><span>Risk</span>
        </div>
        {tasks.map((t, i) => {
          const currentStatus = taskStatuses[t.id] || t.status;
          const isCompleted = currentStatus === "Completed";
          const statusCol = isCompleted ? "#22c55e" : currentStatus === "In Progress" ? "#00c4ff" : "#f59e0b";
          return (
            <div
              key={t.id}
              className="grid grid-cols-[36px_30px_1fr_100px_110px_80px] px-4 py-3 rounded-lg items-center hover:bg-[rgba(255,255,255,0.04)] transition-colors"
            >
              <span>
                <button
                  onClick={() => toggleTask(t.id, t)}
                  className={`w-[18px] h-[18px] rounded border-2 flex items-center justify-center transition-all cursor-pointer ${
                    isCompleted
                      ? "bg-success border-success"
                      : "bg-transparent border-muted-foreground/40 hover:border-primary"
                  }`}
                  style={{ background: isCompleted ? "#22c55e" : "transparent" }}
                >
                  {isCompleted && <span className="text-[11px] text-foreground leading-none">✓</span>}
                </button>
              </span>
              <span className="text-xs text-muted-foreground">{i + 1}</span>
              <span className={`text-[13px] transition-all ${isCompleted ? "line-through text-muted-foreground" : "text-foreground"}`}>
                {t.task_name}
              </span>
              <span className="text-xs text-muted-foreground font-mono">{t.duration}</span>
              <span
                className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase w-fit"
                style={{ background: `${statusCol}22`, color: statusCol }}
              >
                {currentStatus}
              </span>
              <span>
                {t.risk_flag ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded" style={{ background: "#ef444422", color: "#ef4444" }}>
                    ⚠ RISK
                  </span>
                ) : (
                  <span className="text-[10px] text-muted-foreground">—</span>
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProjectDetails;
