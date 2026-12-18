
// This component renders a button that triggers the opening of a panel in the cashier dashboard.
export default function PanelTrigger({
    icon,
    label,
    onClick,
    color,
    isActive,
    badge,
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`group relative flex h-14 w-14 items-center justify-center rounded-2xl transition-all duration-300 ${isActive
                ? `${color} scale-105 text-white shadow-md`
                : 'border border-slate-200/60 bg-slate-50/80 text-slate-400 shadow-sm hover:border-slate-300 hover:bg-white hover:text-slate-700'
                }`}
        >
            {icon}

            {badge !== undefined && (
                <span
                    className={`absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[9px] font-bold ${isActive
                        ? 'bg-white text-slate-900'
                        : 'bg-rose-600 text-white'
                        }`}
                >
                    {badge}
                </span>
            )}

            <div className="pointer-events-none absolute left-full z-50 ml-4 translate-x-[-8px] whitespace-nowrap rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white opacity-0 shadow-lg transition-all group-hover:translate-x-0 group-hover:opacity-100">
                {label}

                <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-slate-900" />
            </div>
        </button>
    );
}