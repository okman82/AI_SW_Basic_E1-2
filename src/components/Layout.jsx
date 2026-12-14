import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import './Layout.css'

// 모든 페이지를 감싸는 공통 틀(헤더+네비게이션).
// App.jsx에서 Layout을 부모 라우트로 두면, 자식 라우트가 <Outlet />의 위치에 렌더링된다.
export default function Layout() {
  // AuthContext(전역 상태)를 구독하는 예시: 로그인 여부에 따라 네비게이션 자체가 달라진다.
  // props로 내려받는 게 아니라, 트리 어디서든 useAuth()만 호출하면 같은 값을 읽는다는 게 핵심.
  const { user } = useAuth()
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="app-shell">
      <header className="app-header">
        <span className="brand">할 일 관리</span>
        <nav className="app-nav">
          {/* NavLink는 Link와 동작은 같지만, 현재 경로와 일치하면 자동으로 className에
              "active"를 붙여준다 — 그래서 CSS만으로 "지금 어디 있는지" 표시할 수 있다. */}
          <NavLink to="/" end>
            홈
          </NavLink>
          <NavLink to="/todos">할 일</NavLink>
          <NavLink to="/profile">프로필</NavLink>
          {/* user 상태가 바뀌면(로그인/로그아웃) 여기 표시되는 링크 문구/대상이 즉시 바뀐다. */}
          {user ? (
            <span className="app-nav-user">{user.email}</span>
          ) : (
            <NavLink to="/login">로그인</NavLink>
          )}
          <button type="button" className="theme-toggle" onClick={toggleTheme}>
            {theme === 'dark' ? '라이트 모드' : '다크 모드'}
          </button>
        </nav>
      </header>

      <main className="app-main">
        {/* 여기에 App.jsx가 매칭한 자식 라우트(Home, TodoList, ... )가 들어온다. */}
        <Outlet />
      </main>
    </div>
  )
}
