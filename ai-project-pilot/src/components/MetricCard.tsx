interface MetricCardProps {
  icon: string;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}

const MetricCard = ({ icon, label, value, sub, color }: MetricCardProps) => (
  <div className="bg-surface border border-border rounded-2xl p-5">
    <div
      className="w-9 h-9 rounded-[10px] flex items-center justify-center text-[17px] mb-3"
      style={{ background: `${color}22`, color }}
    >
      {icon}
    </div>
    <div className="text-xs text-muted-foreground mb-1.5">{label}</div>
    <div className="text-[26px] font-bold text-foreground leading-none">{value}</div>
    {sub && <div className="text-[11px] text-muted-foreground mt-1">{sub}</div>}
  </div>
);

export default MetricCard;
