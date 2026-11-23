
import { motion } from 'framer-motion';

export default function SummaryCard({
  title,
  value,
  subtitle,
  icon,
  badge,
  badgeType = 'neutral',
  progress,
  colorVariant = 'blue',
  delay = 0,
  onClick,
}) {
  const badgeColors = {
    success: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    warning: 'bg-amber-50 text-amber-700 border-amber-100',
    info: 'bg-blue-50 text-blue-700 border-blue-100',
    purple: 'bg-purple-50 text-purple-700 border-purple-100',
    neutral: 'bg-slate-50 text-slate-600 border-slate-100',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay }}
      whileHover={onClick ? { y: -2 } : undefined}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`
        group min-w-0 rounded-xl border border-slate-200
        bg-white p-4 transition-colors duration-200
        ${onClick ? 'cursor-pointer hover:border-[#29B9C8]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0875D1]' : ''}
      `}
    >
      {/* Icon */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#29B9C8] text-white">
          {icon}
        </div>

        {badge && (
          <span
            className={`rounded-md border px-2 py-1 text-[10px] font-semibold ${
              badgeColors[badgeType] || badgeColors.neutral
            }`}
          >
            {badge}
          </span>
        )}
      </div>

      {/* Information */}
      <div className="mt-3 min-w-0">
        <h3 className="text-xs font-medium leading-5 text-slate-500">
          {title}
        </h3>

        <p className="mt-1 truncate text-2xl font-bold tracking-tight text-[#18334F]">
          {value}
        </p>

        {subtitle && (
          <p className="mt-1 text-[11px] leading-4 text-slate-500">
            {subtitle}
          </p>
        )}
      </div>

      {/* Progress */}
      {typeof progress === 'number' && (
        <div className="mt-3 border-t border-slate-100 pt-3">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[10px] text-slate-500">
              Tingkat Penyerapan
            </span>

            <span className="text-[10px] font-bold text-[#0875D1]">
              {progress.toFixed(1)}%
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${Math.min(Math.max(progress, 0), 100)}%`,
              }}
              transition={{ duration: 0.7, delay: delay + 0.15 }}
              className="h-full rounded-full bg-[#29B9C8]"
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}
