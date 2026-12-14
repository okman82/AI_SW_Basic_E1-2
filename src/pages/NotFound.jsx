// Link를 쓰는 이유: <a href="/">를 쓰면 브라우저가 페이지를 통째로 새로고침해버려서
// SPA의 장점(상태 유지, 빠른 전환)이 사라진다. Link는 새로고침 없이 라우트만 바꿔준다.
import { Link } from 'react-router-dom'

// App.jsx의 path="*" 가 여기로 연결된다 — 정의되지 않은 모든 URL이 여기로 온다.
export default function NotFound() {
  return (
    <div>
      <h1>404 - 페이지를 찾을 수 없습니다</h1>
      <Link to="/">홈으로 돌아가기</Link>
    </div>
  )
}
