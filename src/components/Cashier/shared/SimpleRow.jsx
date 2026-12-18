
// This component renders a simple row displaying a name, quantity, and amount,
//  typically used in the cashier dashboard to display items in a transaction or order.
export default function SimpleRow({
    name,
    qty,
    amount,
}) {
    return (
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 last:border-0">
            <p className="text-xs font-semibold text-slate-700">
                {name}
            </p>

            <div className="flex items-center gap-10">
                <span className="text-xs text-slate-400">
                    × {qty}
                </span>

                <span className="w-24 text-right text-xs font-bold">
                    {amount}
                </span>
            </div>
        </div>
    );
}