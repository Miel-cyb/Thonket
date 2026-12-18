
// This component renders a section of the cashier panel with a title, description, and any child components passed to it.
export default function PanelSection({
    title,
    description,
    children,
}) {
    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-4">
                <h4 className="text-xs font-bold text-slate-800">
                    {title}
                </h4>

                <p className="mt-1 text-[10px] text-slate-400">
                    {description}
                </p>
            </div>

            {children}
        </section>
    );
}