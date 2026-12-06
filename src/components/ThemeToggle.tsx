import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
type Theme = 'light' | 'dark'
const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void } | null>(null)

function readStoredTheme(): Theme {
    if (typeof window === 'undefined') return 'light'
    return window.localStorage.getItem('ems-theme') === 'dark' ? 'dark' : 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setTheme] = useState<Theme>(readStoredTheme)
    useEffect(() => {
        document.documentElement.dataset.theme = theme
        document.documentElement.style.colorScheme = theme
        window.localStorage.setItem('ems-theme', theme)
    }, [theme])
    return (
        <ThemeContext.Provider value={{ theme, toggleTheme: () => setTheme(value => value === 'light' ? 'dark' : 'light') }}>
            {children}
        </ThemeContext.Provider>
    )
}

export default function ThemeToggle() {
    const context = useContext(ThemeContext)
    // The app uses the shared provider. The local fallback also keeps the
    // control independently renderable in isolated page tests and previews.
    const [localTheme, setLocalTheme] = useState<Theme>(readStoredTheme)
    const theme = context?.theme ?? localTheme
    useEffect(() => {
        if (context) return
        document.documentElement.dataset.theme = localTheme
        document.documentElement.style.colorScheme = localTheme
        window.localStorage.setItem('ems-theme', localTheme)
    }, [context, localTheme])
    const next = theme === 'light' ? 'dark' : 'light'
    const toggle = () => {
        if (context) context.toggleTheme()
        else setLocalTheme(value => value === 'light' ? 'dark' : 'light')
    }
    return (
        <button
            type="button"
            className="themeToggle"
            onClick={toggle}
            aria-label={`Switch to ${next} mode`}
            aria-pressed={theme === 'dark'}
            title={`Switch to ${next} mode`}
        >
            <span className="themeToggleIcon" aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>
            <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
        </button>
    )
}