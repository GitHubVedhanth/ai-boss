import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchProjects, Project } from "@/lib/api";
import MetricCard from "@/components/MetricCard";
import ProjectCard from "@/components/ProjectCard";

const parseDur = (d: string) => parseInt(d) || 2;

const Dashboard = () => {
  const navigate = useNavigate();
  const { data: ps = [], isLoading, error } = useQuery<Project[]>({
    queryKey: ["projects"],
    queryFn: fetchProjects,
  });

  const totalTeam = ps.reduce((s, p) => s + p.team_size, 0);
  const highRisk = ps.filter((p) => p.risk_level === "High").length;
  const onTrack = ps.filter((p) => p.status === "On Track").length;
  const onTrackPct = ps.length ? Math.round((onTrack / ps.length) * 100) : 0;
  const avgDur = ps.length ? Math.round(ps.reduce((s, p) => s + parseDur(p.predicted_duration), 0) / ps.length) : 0;

  const chartItems = ps.slice(0, 8);
  const maxDur = Math.max(...chartItems.map((p) => parseDur(p.predicted_duration)), 1);

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-start mb-7">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Command Center</h1>
          <p className="text-[13px] text-muted-foreground">AI-powered project intelligence at a glance</p>
        </div>
        <button
          onClick={() => navigate("/create")}
          className="flex items-center gap-2 px-5 py-2.5 rounded-[10px] border-none gradient-primary text-primary-foreground text-[13px] font-semibold hover:opacity-85 transition-opacity"
        >
          ＋ New Project
        </button>
      </div>

      {/* Loading / Error */}
      {isLoading && (
        <div className="text-center py-20 text-muted-foreground">
          <span className="inline-block animate-spin text-2xl mb-3">⟳</span>
          <div>Loading projects...</div>
        </div>
      )}

      {error && (
        <div className="bg-surface border border-destructive/30 rounded-2xl p-6 mb-7 text-center">
          <div className="text-destructive font-semibold mb-1">⚠ Could not connect to backend</div>
          <div className="text-xs text-muted-foreground">Make sure your FastAPI server is running on <code className="text-primary">http://localhost:8000</code></div>
        </div>
      )}

      {!isLoading && !error && (
        <>
          {/* Metrics */}
          <div className="grid grid-cols-5 gap-3.5 mb-7">
            <MetricCard icon="📁" label="Total Projects" value={ps.length} color="#00c4ff" />
            <MetricCard icon="⚠" label="High Risk" value={highRisk} sub="projects at risk" color="#ef4444" />
            <MetricCard icon="📈" label="On Track" value={`${onTrackPct}%`} sub="of all projects" color="#22c55e" />
            <MetricCard icon="👥" label="Team Members" value={totalTeam} sub="across all projects" color="#8b5cf6" />
            <MetricCard icon="⏱" label="Avg Duration" value={`${avgDur}d`} sub="average timeline" color="#f59e0b" />
          </div>

          {/* Chart */}
          {chartItems.length > 0 && (
            <div className="bg-surface border border-border rounded-2xl p-6 mb-7">
              <div className="text-sm font-semibold text-foreground mb-1">Project Analytics</div>
              <div className="text-[11px] text-muted-foreground mb-4">Duration (cyan) vs Risk % (violet)</div>
              <div className="flex items-end gap-3 h-[140px]">
                {chartItems.map((p) => {
                  const durH = Math.round((parseDur(p.predicted_duration) / maxDur) * 120);
                  const riskH = Math.round((p.risk_probability / 100) * 120);
                  return (
                    <div key={p.id} className="flex flex-col items-center gap-1.5 flex-1">
                      <div className="flex items-end gap-1 h-[120px]">
                        <div
                          className="w-5 rounded-t"
                          style={{ height: durH, background: "linear-gradient(to top, #00c4ff88, #00c4ff)" }}
                          title={`${parseDur(p.predicted_duration)} days`}
                        />
                        <div
                          className="w-5 rounded-t"
                          style={{ height: riskH, background: "linear-gradient(to top, #8b5cf688, #8b5cf6)" }}
                          title={`${p.risk_probability}% risk`}
                        />
                      </div>
                      <span className="text-[10px] text-muted-foreground text-center truncate max-w-[56px]">
                        {p.title.length > 10 ? p.title.slice(0, 10) + "…" : p.title}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-5 mt-3.5">
                <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: "#00c4ff" }} /> Duration
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: "#8b5cf6" }} /> Risk %
                </span>
              </div>
            </div>
          )}

          {/* Projects Grid */}
          <div className="text-[15px] font-semibold text-foreground mb-3.5">Active Projects</div>
          {ps.length === 0 ? (
            <div className="bg-surface border border-border rounded-2xl p-12 text-center">
              <div className="text-4xl mb-3">📭</div>
              <div className="text-muted-foreground mb-4">No projects yet. Generate your first AI project plan.</div>
              <button
                onClick={() => navigate("/create")}
                className="flex items-center gap-2 px-5 py-2.5 rounded-[10px] border-none gradient-primary text-primary-foreground text-[13px] font-semibold hover:opacity-85 transition-opacity mx-auto"
              >
                ＋ Create Project
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-4">
              {ps.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
