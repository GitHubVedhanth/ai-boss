import { LayoutDashboard, Plus, FolderOpen } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useQuery } from "@tanstack/react-query";
import { fetchProjects, Project } from "@/lib/api";

const AppSidebar = () => {
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["projects"],
    queryFn: fetchProjects,
  });

  return (
    <aside className="w-[220px] flex-shrink-0 bg-sidebar border-r border-sidebar-border p-5 flex flex-col gap-1">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-2.5 pb-5 mb-1.5">
        <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-base flex-shrink-0">
          ⚡
        </div>
        <div>
          <div className="text-[15px] font-bold text-foreground leading-tight">AI Boss</div>
          <div className="text-[9px] text-muted-foreground tracking-[1.5px] uppercase">Project AI</div>
        </div>
      </div>

      {/* Nav */}
      <NavLink
        to="/"
        end
        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg border border-transparent text-muted-foreground text-[13px] hover:bg-sidebar-accent hover:text-foreground transition-all"
        activeClassName="gradient-primary/15 border-primary/25 text-foreground font-semibold"
      >
        <LayoutDashboard size={15} /> Dashboard
      </NavLink>

      <NavLink
        to="/create"
        end
        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg border border-transparent text-muted-foreground text-[13px] hover:bg-sidebar-accent hover:text-foreground transition-all"
        activeClassName="gradient-primary/15 border-primary/25 text-foreground font-semibold"
      >
        <Plus size={15} /> New Project
      </NavLink>

      {/* Recent projects */}
      {projects.length > 0 && (
        <>
          <div className="text-[10px] text-muted-foreground tracking-[1.2px] uppercase pt-4 pb-1.5 px-3">
            Recent
          </div>
          {projects.slice(0, 5).map((p) => (
            <NavLink
              key={p.id}
              to={`/project/${p.id}`}
              className="flex items-center gap-1.5 w-full px-3 py-1.5 rounded-lg text-muted-foreground text-xs hover:text-foreground transition-colors truncate"
              activeClassName="text-foreground"
            >
              <FolderOpen size={12} className="flex-shrink-0" />
              <span className="truncate">{p.title}</span>
            </NavLink>
          ))}
        </>
      )}
    </aside>
  );
};

export default AppSidebar;
