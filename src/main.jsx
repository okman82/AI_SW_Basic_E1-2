import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// BrowserRouter: 주소창 URL을 감시해서 <Routes>/<Route>가 동작할 수 있게 해주는 최상위 컨테이너.
// 이게 없으면 App.jsx의 <Routes>, <Link> 등은 전부 에러를 낸다.
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* 앱 전체를 한 번만 감싸면 된다. 라우팅이 필요한 앱의 공통 진입점. */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
