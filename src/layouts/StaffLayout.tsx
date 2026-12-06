import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'
import ThemeToggle from '@/components/ThemeToggle'
import NavIcon, { type NavIconName } from '@/components/NavIcon'
import styles from './Layout.module.css'

type NavItem = { to: string; icon: NavIconName; label: string }
const sections: { title: string; items: NavItem[] }[] = [
  { title: 'Workspace', items: [{ to: '/dashboard', icon: 'dashboard', label: 'Dashboard' }] },
  { title: 'People', items: [{ to: '/employees', icon: 'users', label: 'Employees' }, { to: '/departments', icon: 'building', label: 'Departments' }] },
  { title: 'Operations', items: [{ to: '/leave', icon: 'calendar', label: 'Leave' }, { to: '/attendance', icon: 'clock', label: 'Attendance' }, { to: '/payroll', icon: 'wallet', label: 'Payroll' }] },
  { title: 'Updates', items: [{ to: '/announcements', icon: 'megaphone', label: 'Announcements' }, { to: '/notifications', icon: 'bell', label: 'Notifications' }] },
  { title: 'Insights', items: [{ to: '/performance', icon: 'chart', label: 'Performance' }, { to: '/reports', icon: 'file', label: 'Reports' }] },
]
const adminItems: NavItem[] = [
  { to: '/company-profile', icon: 'building', label: 'Company Profile' },
  { to: '/users', icon: 'shield', label: 'Users & Access' },
  { to: '/system-logs', icon: 'file', label: 'System Logs' },
]

export default function StaffLayout() {
  const { user, clearAuth, isAdmin } = useAuthStore()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const close = () => setMenuOpen(false)

  return (
    <div className={styles.shell}>
      {menuOpen && <button className={styles.backdrop} aria-label="Close navigation" onClick={close} />}
      <aside className={[styles.sidebar, menuOpen ? styles.sidebarOpen : ''].join(' ')}>
        <div className={styles.brand}>
          <img className={styles.brandLogo} src="/data-integrated.svg" alt="Data Integrated" />
          <span className={styles.brandCaption}>PEOPLE MANAGEMENT</span>
        </div>
        <nav className={styles.nav} aria-label="Main navigation">
          {sections.map(section => (
            <div className={styles.navSection} key={section.title}>
              <h2 className={styles.navSectionTitle}>{section.title}</h2>
              {section.items.map(item => (
                <NavLink key={item.to} to={item.to} onClick={close} className={({ isActive }) => [styles.navLink, isActive ? styles.active : ''].join(' ')}>
                  <span className={styles.navIcon}><NavIcon name={item.icon} /></span><span className={styles.navLabel}>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
          {isAdmin() && <div className={styles.navSection}>
            <h2 className={styles.navSectionTitle}>Administration</h2>
            {adminItems.map(item => (
              <NavLink key={item.to} to={item.to} onClick={close} className={({ isActive }) => [styles.navLink, isActive ? styles.active : ''].join(' ')}>
                <span className={styles.navIcon}><NavIcon name={item.icon} /></span><span className={styles.navLabel}>{item.label}</span>
              </NavLink>
            ))}
          </div>}
        </nav>
        <div className={styles.sidebarFooter}>
          <div className={styles.sidebarTools}><ThemeToggle /><span>Appearance</span></div>
          <div className={styles.userChip}>
            <span className={styles.avatar}>{user?.firstName?.charAt(0).toUpperCase() ?? user?.username?.charAt(0).toUpperCase() ?? 'U'}</span>
            <span className={styles.userDetails}><strong>{user?.firstName ?? user?.username}</strong><small>{isAdmin() ? 'Administrator' : 'Staff account'}</small></span>
          </div>
          <button className={styles.logoutBtn} onClick={() => { clearAuth(); navigate('/login') }}><NavIcon name="log-out" />Sign out</button>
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
