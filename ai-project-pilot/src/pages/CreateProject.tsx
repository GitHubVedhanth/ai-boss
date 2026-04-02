import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProject } from "@/lib/api";

const CreateProject = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [team, setTeam] = useState("");
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: createProject,
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      navigate(`/project/${project.id}`);
    },
    onError: (err: Error) => {
      setError(err.message || "AI generation failed. Please try again.");
    },
  });

  const handleGenerate = () => {
    if (!title || !desc || !team) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    mutation.mutate({ title, description: desc, team_size: parseInt(team) || 5 });
  };

  return (
    <div className="animate-fade-in">
      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-1.5 border-none bg-transparent text-muted-foreground text-xs mb-3.5 hover:text-foreground transition-colors cursor-pointer"
      >
        ← Back to Dashboard
      </button>

      <div className="flex items-center gap-3.5 mb-7">
        <div className="w-[42px] h-[42px] rounded-xl border border-primary/40 flex items-center justify-center text-[22px]"
          style={{ background: "linear-gradient(135deg, rgba(0,196,255,0.2), rgba(139,92,246,0.2))" }}>
          ⚡
        </div>
        <div>
          <h1 className="text-[22px] font-bold text-foreground">Generate AI Project Plan</h1>
          <p className="text-[13px] text-muted-foreground">Describe your project — AI handles the rest</p>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-2xl p-8 max-w-[580px]">
        <div className="mb-4">
          <label className="block text-[11px] text-muted-foreground tracking-wider uppercase mb-2">Project Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 bg-[rgba(255,255,255,0.06)] border border-border rounded-[10px] text-foreground text-sm outline-none focus:border-primary transition-colors"
            placeholder="e.g. Mobile Banking Application"
          />
        </div>
        <div className="mb-4">
          <label className="block text-[11px] text-muted-foreground tracking-wider uppercase mb-2">Description</label>
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={4}
            className="w-full px-4 py-3 bg-[rgba(255,255,255,0.06)] border border-border rounded-[10px] text-foreground text-sm outline-none focus:border-primary transition-colors resize-y"
            placeholder="Describe what you're building, key features, technical requirements, target audience..."
          />
        </div>
        <div className="mb-4">
          <label className="block text-[11px] text-muted-foreground tracking-wider uppercase mb-2">Team Size</label>
          <input
            type="number"
            value={team}
            onChange={(e) => setTeam(e.target.value)}
            min={1}
            max={100}
            className="w-[140px] px-4 py-3 bg-[rgba(255,255,255,0.06)] border border-border rounded-[10px] text-foreground text-sm outline-none focus:border-primary transition-colors"
            placeholder="e.g. 5"
          />
        </div>

        {error && <div className="text-destructive text-[13px] mb-4">{error}</div>}

        <button
          onClick={handleGenerate}
          disabled={mutation.isPending}
          className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-[10px] border-none gradient-primary text-primary-foreground text-[13px] font-semibold hover:opacity-85 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {mutation.isPending ? (
            <>
              <span className="inline-block animate-spin">⟳</span> Generating AI Plan...
            </>
          ) : (
            <>⚡ Generate AI Plan</>
          )}
        </button>
      </div>

      <div className="mt-6">
        <div className="text-[13px] text-muted-foreground mb-3.5">✨ What AI generates for you</div>
        <div className="grid grid-cols-3 gap-3">
          {["📋 Realistic Tasks", "⏱ Timeline Estimate", "🛡 Risk Assessment"].map((s) => (
            <div key={s} className="bg-[rgba(255,255,255,0.03)] border border-border rounded-[10px] p-4 text-[13px] text-muted-foreground">
              {s}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CreateProject;
