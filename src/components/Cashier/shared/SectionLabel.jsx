// This component renders a section label with specific styling for the Cashier application. It accepts children as props, which will be displayed inside the label. The styling includes font size, font weight, text transformation, letter spacing, and text color.
export default function SectionLabel({ children }) {
    return (
        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
            {children}
        </p>
    );
}