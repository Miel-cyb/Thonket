import { Banknote, UserRound } from 'lucide-react';

export default function CashierHeader() {
    return (
        <header className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
                    <Banknote size={20} />
                </div>

                <div>
                    <h1 className="text-lg font-bold tracking-tight text-slate-900">
                        Cashier Operations
                    </h1>

                    <p className="text-xs text-slate-400">
                        Payment, fulfillment and transaction control
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />

                    <span className="text-xs font-semibold text-slate-600">
                        Register Open
                    </span>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100">
                        <UserRound size={14} />
                    </div>

                    <div>
                        <p className="text-[10px] font-bold text-slate-800">
                            Maxwell Dan
                        </p>

                        <p className="text-[9px] text-slate-400">
                            Cashier
                        </p>
                    </div>
                </div>
            </div>
        </header>
    );
}