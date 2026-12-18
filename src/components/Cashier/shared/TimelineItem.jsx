// This component renders a single item in the timeline, displaying an icon, title, and description.
export default function TimelineItem({
    icon,
    title,
    description,
    done,
    last = false,
}) {
    return (
        <div className="relative flex gap-4">
            {!last && (
                <div className="absolute left-[15px] top-8 h-[calc(100%-4px)] w-px bg-slate-200" />
            )}

            <div
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${done
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-amber-50 text-amber-600'
                    }`}
            >
                {icon}
            </div>

            <div className="pb-7">
                <p className="text-xs font-bold text-slate-800">
                    {title}
                </p>

                <p className="mt-1 text-[11px] leading-5 text-slate-400">
                    {description}
                </p>
            </div>
        </div>
    );
}