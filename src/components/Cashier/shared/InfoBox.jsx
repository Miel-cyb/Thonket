
// This component renders an information box with a label and value, typically used in the cashier dashboard to display key metrics or details.
export default function InfoBox({ label, value }) {
    return (
        <div className="bg-white p-5">
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                {label}
            </p>

            <p className="mt-2 text-xs font-bold text-slate-800">
                {value}
            </p>
        </div>
    );
}