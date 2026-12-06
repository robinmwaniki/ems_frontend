import type { ReactNode } from 'react'
interface Props { head: string[]; children: ReactNode; empty?: string }
export default function Table({ head, children, empty = 'No records found.' }: Props) {
    return (
        <div className="dataTableWrap">
            <table className="dataTable">
                <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>{children}</tbody>
            </table>
            {!children && <div className="tableEmpty">{empty}</div>}
        </div>
    )
}
export function Td({ children }: { children: ReactNode }) {
    return <td>{children}</td>
}