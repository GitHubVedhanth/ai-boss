import { useNavigate } from "react-router-dom";
import { Project } from "@/lib/api";
import RiskBadge from "./RiskBadge";

const ProjectCard = ({ project }: { project: Project }) => {
  const navigate = useNavigate();
  const completed = project.tasks.filter((t) => t.status === "Completed").length;
  const pct = project.tasks.length ? Math.round((completed / project.tasks.length) * 100) : 0;

  return (
    <div
      onClick={() => navigate(`/project/${project.id}`)}
      className="bg-surface border border-border rounded-2xl p-5 cursor-pointer transition-all hover:bg-[rgba(255,255,255,0.07)] hover:-translate-y-0.5"
    >
      <div className="flex justify-between items-center mb-3">
        <RiskBadge label={`${project.risk_level} Risk`} type="risk" level={project.risk_level} />
        <RiskBadge label={project.status} type="status" level={project.status} />
      </div>
      <div className="text-[15px] font-semibold text-foreground mb-1">{project.title}</div>
      <div className="text-xs text-muted-foreground leading-relaxed mb-3.5">
        {project.description.slice(0, 85)}{project.description.length > 85 ? "…" : ""}
      </div>
      <div className="flex gap-4 mb-3.5 text-xs text-muted-foreground">
        <span>👥 {project.team_size} members</span>
        <span>⏱ {project.predicted_duration}</span>
      </div>
      <div>
        <div className="flex justify-between mb-1.5">
          <span className="text-[11px] text-muted-foreground">{completed}/{project.tasks.length} tasks</span>
          <span className="text-[11px] text-primary font-semibold">{pct}%</span>
        </div>
        <div className="h-1 rounded bg-muted overflow-hidden">
          <div className="h-full rounded gradient-progress transition-all duration-700" style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="flex justify-between items-center mt-3.5">
        <span className="text-[11px] text-muted-foreground">📅 {project.created_date}</span>
        <span className="text-xs text-primary">View Details →</span>
      </div>
    </div>
  );
};

export default ProjectCard;
