// This component renders a status dot with a color indicating the status of an item
//  (e.g., RECEIVED, COMPLETED, etc.).

export default function StatusDot({ status }) {
    const positive = ['RECEIVED', 'COMPLETED'].includes(status);

    return (
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-600">
            <span
                className={`h-1.5 w-1.5 rounded-full ${positive ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
            />

            {status}
        </span>
    );
}