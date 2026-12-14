import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// BrowserRouter: 주소창 URL을 감시해서 <Routes>/<Route>가 동작할 수 있게 해주는 최상위 컨테이너.
// 이게 없으면 App.jsx의 <Routes>, <Link> 등은 전부 에러를 낸다.
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* 앱 전체를 한 번만 감싸면 된다. 라우팅이 필요한 앱의 공통 진입점. */}
    <BrowserRouter>
      {/* AuthProvider를 Router 안쪽에 둬서, 로그인/로그아웃 시 navigate() 등
          라우터 기능을 AuthContext 쪽에서도 자연스럽게 함께 쓸 수 있게 한다. */}
      <AuthProvider>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
