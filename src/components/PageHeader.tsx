interface Props {
    title: string
    subtitle?: string
    action?: React.ReactNode
}
export default function PageHeader({ title, subtitle, action }: Props) {
    return (
        <header className="pageHeading">
            <div className="pageHeadingCopy">
                <h1>{title}</h1>
                {subtitle && <p>{subtitle}</p>}
            </div>
            {action && <div className="pageHeadingActions">{action}</div>}
        </header>
    )
}