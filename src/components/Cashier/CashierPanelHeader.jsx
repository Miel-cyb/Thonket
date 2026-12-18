import { X } from 'lucide-react';

// This component renders the header for the cashier panel,
//  displaying the title and an optional exit button.
export default function CashierPanelHeader({
    title,
    color,
    showExit,
    onExit,
}) {
    return (
        <div className="sticky top-0 z-20 flex items-center justify-between rounded-t-[2.5rem] border-b border-slate-100 bg-slate-50/95 px-8 py-5 backdrop-blur-md">
            <div className="flex items-center gap-3.5">
                <div
                    className={`h-7 w-2 rounded-full ${color}`}
                />

                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                    {title}
                </h3>
            </div>

            {showExit && (
                <button
                    type="button"
                    onClick={onExit}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                >
                    <X size={15} />
                    Exit View
                </button>
            )}
        </div>
    );
}