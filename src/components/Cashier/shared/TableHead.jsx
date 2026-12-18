
// This component renders a table header cell (<th>) with specific styling for the Cashier application. It accepts children as props, which will be displayed inside the header cell. The styling includes padding, text alignment, font size, font weight, text transformation, letter spacing, and text color.
export default function TableHead({ children }) {
    return (
        <th className="px-5 py-3 text-left text-[9px] font-bold uppercase tracking-widest text-slate-400">
            {children}
        </th>
    );
}