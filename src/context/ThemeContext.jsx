import { createContext, useContext, useEffect, useState } from 'react'

// 라이트/다크 테마를 전역 상태로 관리한다. localStorage에 저장해두면
// 사용자가 고른 테마가 새로고침해도 유지된다.
const ThemeContext = createContext(null)

function getInitialTheme() {
  const saved = localStorage.getItem('theme')
  if (saved === 'light' || saved === 'dark') return saved
  // 저장된 선택이 없으면 OS(브라우저) 설정을 1회성 기본값으로 사용한다.
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)

  // theme이 바뀔 때마다 <html data-theme="..."> 속성을 갱신한다.
  // index.css가 이 속성을 보고 색상 변수(--ink, --paper 등)를 전부 바꾼다.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  function toggleTheme() {
    setTheme((t) => (t === 'light' ? 'dark' : 'light'))
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  return useContext(ThemeContext)
}
