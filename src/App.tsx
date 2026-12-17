import { Routes, Route, Navigate } from 'react-router-dom'
import AuthSessionGate from '@/components/AuthSessionGate'
import LoginPage from '@/pages/Login'
import StaffLayout from '@/layouts/StaffLayout'
import EmployeeLayout from '@/layouts/EmployeeLayout'
import RequireAuth from '@/components/RequireAuth'
import RequirePermission from '@/components/RequirePermission'
import AdminDashboard from '@/pages/staff/Dashboard'
import EmployeesPage from '@/pages/staff/Employees'
import DepartmentsPage from '@/pages/staff/Departments'
import LeavePage from '@/pages/staff/Leave'
import PayrollPage from '@/pages/staff/Payroll'
import AnnouncementsPage from '@/pages/staff/Announcements'
import StaffNotificationsPage from '@/pages/staff/Notifications'
import UsersPage from '@/pages/staff/Users'
import AttendancePage from '@/pages/staff/Attendance'
import PerformancePage from '@/pages/staff/Performance'
import ReportsPage from '@/pages/staff/Reports'
import CompanyProfilePage from '@/pages/staff/CompanyProfile'
import SystemLogsPage from '@/pages/staff/SystemLogs'
import EmployeeDashboard from '@/pages/employee/Dashboard'
import MyProfilePage from '@/pages/employee/Profile'
import MyLeavePage from '@/pages/employee/Leave'
import MyAttendancePage from '@/pages/employee/Attendance'
import MyPayrollPage from '@/pages/employee/Payroll'
import MyNotificationsPage from '@/pages/employee/Notifications'
import MyAnnouncementsPage from '@/pages/employee/Announcements'
import MyPerformancePage from '@/pages/employee/Performance'
import ChangePasswordPage from '@/pages/employee/ChangePassword'

const STAFF_ACCESS_PERMISSIONS = [
    'employee.read',
    'department.read',
    'leave.read',
    'attendance.read',
    'payroll.read',
    'announcement.read',
    'notification.read',
    'performance.read',
    'reports.read',
    'user.read',
    'access.read',
    'access.manage',
    'settings.manage',
    'audit.read',
]


export default function App() {
    return (
        <AuthSessionGate>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route element={<RequireAuth allowedRoles={['ROLE_ADMIN', 'ROLE_HR_MANAGER']} allowedPermissions={STAFF_ACCESS_PERMISSIONS}><StaffLayout /></RequireAuth>}>
                    <Route path="/dashboard" element={<RequirePermission permission="reports.read"><AdminDashboard /></RequirePermission>} />
                    <Route path="/employees" element={<RequirePermission permission="employee.read"><EmployeesPage /></RequirePermission>} />
                    <Route path="/departments" element={<RequirePermission permission="department.read"><DepartmentsPage /></RequirePermission>} />
                    <Route path="/leave" element={<RequirePermission permission="leave.read"><LeavePage /></RequirePermission>} />
                    <Route path="/payroll" element={<RequirePermission permission="payroll.read"><PayrollPage /></RequirePermission>} />
                    <Route path="/announcements" element={<RequirePermission permission="announcement.read"><AnnouncementsPage /></RequirePermission>} />
                    <Route path="/notifications" element={<RequirePermission permission="notification.read"><StaffNotificationsPage /></RequirePermission>} />
                    <Route path="/attendance" element={<RequirePermission permission="attendance.read"><AttendancePage /></RequirePermission>} />
                    <Route path="/performance" element={<RequirePermission permission="performance.read"><PerformancePage /></RequirePermission>} />
                    <Route path="/reports" element={<RequirePermission permission="reports.read"><ReportsPage /></RequirePermission>} />
                    <Route path="/company-profile" element={<RequirePermission permission="settings.manage"><CompanyProfilePage /></RequirePermission>} />
                    <Route path="/users" element={<RequirePermission permission={['user.read', 'access.read', 'access.manage']}><UsersPage /></RequirePermission>} />
                    <Route path="/system-logs" element={<RequirePermission permission="audit.read"><SystemLogsPage /></RequirePermission>} />
                </Route>
                <Route element={<RequireAuth allowedRoles={['ROLE_EMPLOYEE', 'ROLE_ADMIN', 'ROLE_HR_MANAGER']}><EmployeeLayout /></RequireAuth>}>
                    <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
                    <Route path="/employee/profile" element={<RequirePermission permission="employee.self.read"><MyProfilePage /></RequirePermission>} />
                    <Route path="/employee/leave" element={<RequirePermission permission="leave.self.read"><MyLeavePage /></RequirePermission>} />
                    <Route path="/employee/attendance" element={<RequirePermission permission="attendance.self.read"><MyAttendancePage /></RequirePermission>} />
                    <Route path="/employee/payroll" element={<RequirePermission permission="payroll.self.read"><MyPayrollPage /></RequirePermission>} />
                    <Route path="/employee/notifications" element={<RequirePermission permission="notification.self.read"><MyNotificationsPage /></RequirePermission>} />
                    <Route path="/employee/announcements" element={<RequirePermission permission="announcement.read"><MyAnnouncementsPage /></RequirePermission>} />
                    <Route path="/employee/performance" element={<RequirePermission permission="performance.self.read"><MyPerformancePage /></RequirePermission>} />
                    <Route path="/employee/change-password" element={<ChangePasswordPage />} />
                </Route>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </AuthSessionGate>
    )
}
