const riskColor = (level: string) =>
  level === "High" ? "#ef4444" : level === "Medium" ? "#f59e0b" : "#22c55e";

const statusColor = (status: string) =>
  status === "On Track" ? "#22c55e" : "#f59e0b";

interface BadgeProps {
  label: string;
  type?: "risk" | "status";
  level?: string;
}

const RiskBadge = ({ label, type = "risk", level }: BadgeProps) => {
  const color = type === "risk" ? riskColor(level || "Medium") : statusColor(level || "On Track");
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold tracking-wide uppercase"
      style={{
        background: `${color}22`,
        color,
        border: `1px solid ${color}44`,
      }}
    >
      {label}
    </span>
  );
};

export { riskColor, statusColor };
export default RiskBadge;
