import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'
import ThemeToggle from '@/components/ThemeToggle'
import NavIcon, { type NavIconName } from '@/components/NavIcon'
import styles from './Layout.module.css'

type NavItem = { to: string; icon: NavIconName; label: string; permission?: string }
const sections: { title: string; items: NavItem[] }[] = [
  { title: 'Overview', items: [{ to: '/employee/dashboard', icon: 'dashboard', label: 'Dashboard' }] },
  { title: 'My workspace', items: [
    { to: '/employee/profile', icon: 'user', label: 'My Profile', permission: 'employee.self.read' },
    { to: '/employee/leave', icon: 'calendar', label: 'My Leave', permission: 'leave.self.read' },
    { to: '/employee/attendance', icon: 'clock', label: 'Attendance', permission: 'attendance.self.read' },
    { to: '/employee/payroll', icon: 'wallet', label: 'My Payroll', permission: 'payroll.self.read' },
  ] },
  { title: 'Updates', items: [
    { to: '/employee/notifications', icon: 'bell', label: 'Notifications', permission: 'notification.self.read' },
    { to: '/employee/announcements', icon: 'megaphone', label: 'Announcements', permission: 'announcement.read' },
    { to: '/employee/performance', icon: 'chart', label: 'My Performance', permission: 'performance.self.read' },
  ] },
  { title: 'Account', items: [{ to: '/employee/change-password', icon: 'key', label: 'Change Password' }] },
]

export default function EmployeeLayout() {
  const user = useAuthStore(state => state.user)
  const clearAuth = useAuthStore(state => state.clearAuth)
  const hasPermission = useAuthStore(state => state.hasPermission)
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  const handleLogout = () => { clearAuth(); navigate('/login') }
  const visibleSections = sections.map(section => ({
    ...section,
    items: section.items.filter(item => !item.permission || hasPermission(item.permission)),
  })).filter(section => section.items.length > 0)

  return (
    <div className={styles.shell}>
      {menuOpen && <button className={styles.backdrop} aria-label="Close navigation" onClick={closeMenu} />}
      <aside className={[styles.sidebar, menuOpen ? styles.sidebarOpen : ''].join(' ')}>
        <div className={styles.brand}>
          <img className={styles.brandLogo} src="/data-integrated.svg" alt="Data Integrated" />
          <span className={styles.brandCaption}>EMPLOYEE PORTAL</span>
        </div>
        <nav className={styles.nav} aria-label="Employee navigation">
          {visibleSections.map(section => (
            <div className={styles.navSection} key={section.title}>
              <h2 className={styles.navSectionTitle}>{section.title}</h2>
              {section.items.map(item => (
                <NavLink key={item.to} to={item.to} onClick={closeMenu} className={({ isActive }) => [styles.navLink, isActive ? styles.active : ''].join(' ')}>
                  <span className={styles.navIcon}><NavIcon name={item.icon} /></span><span className={styles.navLabel}>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className={styles.sidebarFooter}>
          <div className={styles.sidebarTools}><ThemeToggle /><span>Appearance</span></div>
          <div className={styles.userChip}>
            <span className={styles.avatar}>{user?.firstName?.charAt(0).toUpperCase() ?? user?.username?.charAt(0).toUpperCase() ?? 'U'}</span>
            <span className={styles.userDetails}><strong>{user?.firstName ?? user?.username}</strong><small>Employee account</small></span>
          </div>
          <button className={styles.logoutBtn} onClick={handleLogout}><NavIcon name="log-out" />Sign out</button>
        </div>
      </aside>
      <main className={styles.content}>
        <header className={styles.mobileHeader}>
          <button className={styles.mobileMenuButton} onClick={() => setMenuOpen(true)} aria-label="Open navigation">☰</button>
          <img className={styles.mobileBrandLogo} src="/data-integrated.svg" alt="Data Integrated" />
          <ThemeToggle />
        </header>
        <Outlet />
      </main>
    </div>
  )
}
