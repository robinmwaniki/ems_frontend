import { useQuery } from '@tanstack/react-query'
import { meApi } from '@/api/me'
import { useAuthStore } from '@/store/auth'
import Card from '@/components/Card'
import PageHeader from '@/components/PageHeader'
export default function EmployeeDashboard() {
    const { user } = useAuthStore()
    const { data: leave } = useQuery({ queryKey: ['me-leave'], queryFn: () => meApi.leave(0, 5) })
    const { data: unread } = useQuery({ queryKey: ['me-unread'], queryFn: meApi.unreadCount })
    const pending = leave?.content.filter((item) => item.status === 'PENDING').length ?? 0
    return (
        <div>
            <PageHeader title="My dashboard" subtitle="Your personal workspace and latest activity." />
            <section className="dashboardWelcome">
                <div>
                    <p className="dashboardEyebrow">Employee workspace</p>
                    <h2>Welcome back, {user?.firstName ?? user?.username}.</h2>
                    <p>Here's a quick look at what needs your attention.</p>
                </div>
            </section>
            <h3 className="dashboardSectionTitle">Your overview</h3>
            <div className="dashboardStats">
                <Card style={{ padding: 0 }}><div className="dashboardStat"><span className="dashboardStatAccent" /><p className="dashboardStatLabel">Unread notifications</p><p className="dashboardStatValue">{unread ?? '—'}</p></div></Card>
                <Card style={{ padding: 0 }}><div className="dashboardStat"><span className="dashboardStatAccent" /><p className="dashboardStatLabel">Pending leave requests</p><p className="dashboardStatValue">{leave ? pending : '—'}</p></div></Card>
            </div>
            <Card style={{ padding: '1.25rem 1.4rem', marginTop: '1.2rem' }}>
                <h3 style={{ fontSize: '.95rem', marginBottom: '.35rem' }}>Stay up to date</h3>
                <p style={{ color: 'var(--muted)', fontSize: '.87rem', lineHeight: 1.6, margin: 0 }}>Use the navigation to review your profile, attendance, leave, payroll, announcements and performance information.</p>
            </Card>
        </div>
    )
}