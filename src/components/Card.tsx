import type { CSSProperties, ReactNode } from 'react'
interface Props { children: ReactNode; style?: CSSProperties }
export default function Card({ children, style }: Props) {
    return <section className="surfaceCard" style={style}>{children}</section>
}