import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
type Theme = 'light' | 'dark'
const ThemeContext = createContext<{theme:Theme;toggleTheme:()=>void}|null>(null)
export function ThemeProvider({children}:{children:ReactNode}) {
  const [theme,setTheme]=useState<Theme>(()=>{if(typeof window==='undefined')return 'light';const value=window.localStorage.getItem('ems-theme')==='dark'?'dark':'light';document.documentElement.dataset.theme=value;return value})
  useEffect(()=>{document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;window.localStorage.setItem('ems-theme',theme)},[theme])
  return <ThemeContext.Provider value={{theme,toggleTheme:()=>setTheme(v=>v==='light'?'dark':'light')}}>{children}</ThemeContext.Provider>
}
export default function ThemeToggle(){
 const context=useContext(ThemeContext);if(!context)throw new Error('ThemeToggle must be used inside ThemeProvider')
 const {theme,toggleTheme}=context
 const next=theme==='light'?'dark':'light'
 return <button type="button" className="themeToggle" onClick={toggleTheme} aria-label={`Switch to ${next} mode`} aria-pressed={theme==='dark'} title={`Switch to ${next} mode`}>
 <span className="themeToggleIcon" aria-hidden="true">{theme==='light'?'☾':'☀'}</span><span>{theme==='light'?'Dark mode':'Light mode'}</span></button>
}