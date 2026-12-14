import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Loading from './Loading'

// 보너스 §6-3 "보호 라우트": 로그인하지 않은 사용자가 접근하면 /login으로 돌려보낸다.
// children으로 감싼 페이지를 그대로 렌더링할지, 리다이렉트할지만 결정하는 "문지기" 컴포넌트.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  // 로그인 여부를 아직 확인 중이면(새로고침 직후) 섣불리 리다이렉트하지 않는다.
  if (loading) {
    return <Loading message="인증 확인 중..." />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}
