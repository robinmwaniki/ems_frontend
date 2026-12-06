import { useQuery } from '@tanstack/react-query'
import { dashboardApi } from '@/api/dashboard'
import Card from '@/components/Card'
import PageHeader from '@/components/PageHeader'

function Stat({ label, value, index }: { label: string; value: string | number; index: number }) {
    return (
        <Card style={{ padding: 0 }}>
            <div className="dashboardStat">
                <span className="dashboardStatAccent" aria-hidden="true" style={{ opacity: 1 - index * 0.08 }} />
                <p className="dashboardStatLabel">{label}</p>
                <p className="dashboardStatValue">{value}</p>
            </div>
        </Card>
    )
}
export default function AdminDashboard() {
    const { data, isLoading, isError, refetch } = useQuery({ queryKey: ['dashboard'], queryFn: dashboardApi.stats })
    const fmt = (n: number) => new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(n)
    return (
        <div>
            <PageHeader title="Dashboard" subtitle="A live overview of your organisation and workforce." />
            <section className="dashboardWelcome">
                <div>
                    <p className="dashboardEyebrow">Data Integrated · People operations</p>
                    <h2>Workforce overview</h2>
                    <p>Your key people and payroll indicators in one place.</p>
                </div>
            </section>
            {isLoading ? (
                <div className="dashboardStats" aria-label="Loading dashboard statistics">
                    {Array.from({ length: 6 }, (_, index) => <Card key={index} style={{ padding: 0 }}><div style={{ height: 132, background: 'var(--surface-muted)' }} /></Card>)}
                </div>
            ) : isError || !data ? (
                <Card style={{ padding: '2rem', textAlign: 'center' }}>
                    <h3>Dashboard data unavailable</h3>
                    <p style={{ color: 'var(--muted)', margin: '.5rem 0 1rem' }}>We couldn't load the latest organisation statistics.</p>
                    <button type="button" onClick={() => refetch()} style={{ border: 0, borderRadius: 10, padding: '.7rem 1rem', background: 'var(--brand)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Try again</button>
                </Card>
            ) : (
                <>
                    <h3 className="dashboardSectionTitle">Organisation at a glance</h3>
                    <div className="dashboardStats">
                        <Stat index={0} label="Total employees" value={data.totalEmployees} />
                        <Stat index={1} label="Departments" value={data.totalDepartments} />
                        <Stat index={2} label="Hired this month" value={data.employeesHiredThisMonth} />
                        <Stat index={3} label="Total payroll" value={fmt(data.totalPayroll)} />
                        <Stat index={4} label="Highest salary" value={fmt(data.highestSalary)} />
                        <Stat index={5} label="Average salary" value={fmt(data.averageSalary)} />
                    </div>
                </>
            )}
        </div>
    )
}