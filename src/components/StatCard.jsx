export default function StatCard({ title, value, sub, icon: Icon, color = 'purple', trend }) {
  const variants = {
    purple: {
      bg: 'rgba(124,58,237,0.12)',
      border: 'rgba(139,92,246,0.25)',
      icon: 'text-violet-400',
      glow: '0 0 20px rgba(124,58,237,0.2)',
    },
    cyan: {
      bg: 'rgba(6,182,212,0.12)',
      border: 'rgba(6,182,212,0.25)',
      icon: 'text-cyan-400',
      glow: '0 0 20px rgba(6,182,212,0.2)',
    },
    green: {
      bg: 'rgba(16,185,129,0.12)',
      border: 'rgba(16,185,129,0.25)',
      icon: 'text-emerald-400',
      glow: '0 0 20px rgba(16,185,129,0.2)',
    },
    amber: {
      bg: 'rgba(245,158,11,0.12)',
      border: 'rgba(245,158,11,0.25)',
      icon: 'text-amber-400',
      glow: '0 0 20px rgba(245,158,11,0.2)',
    },
    red: {
      bg: 'rgba(239,68,68,0.12)',
      border: 'rgba(239,68,68,0.25)',
      icon: 'text-red-400',
      glow: '0 0 20px rgba(239,68,68,0.2)',
    },
  };

  const v = variants[color] || variants.purple;

  return (
    <div
      className="card group cursor-default"
      style={{ animationFillMode: 'both' }}
    >
      {/* Top glow line */}
      <div
        className="absolute inset-x-0 top-0 h-px rounded-t-2xl opacity-60"
        style={{ background: `linear-gradient(90deg, transparent, ${v.border.replace('0.25','0.6')}, transparent)` }}
      />

      <div className="flex items-start gap-4">
        {Icon && (
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0
                       transition-all duration-300 group-hover:scale-110"
            style={{
              background: v.bg,
              border: `1px solid ${v.border}`,
              boxShadow: v.glow,
            }}
          >
            <Icon size={22} className={v.icon} />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">
            {title}
          </p>
          <p className="text-2xl font-bold text-white stat-value truncate leading-tight">
            {value}
          </p>
          {sub && (
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
              {trend !== undefined && (
                <span className={trend >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                  {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
                </span>
              )}
              {sub}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
