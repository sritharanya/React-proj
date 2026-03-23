import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

type ThemeType = 'light' | 'dark'

interface ThemeContextValue {
  theme: ThemeType
  toggleTheme: () => void
  background: string
  textColor: string
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeType>('light')

  const value = useMemo(() => {
    const background = theme === 'light' ? '#ffffff' : '#1a1a1a'
    const textColor = theme === 'light' ? '#111' : '#f1f1f1'

    return {
      theme,
      toggleTheme: () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light')),
      background,
      textColor,
    }
  }, [theme])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within ThemeProvider')
  return context
}
