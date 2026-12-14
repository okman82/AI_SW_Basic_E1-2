import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Button from '../components/Button'

// "/profile" 라우트 — ProtectedRoute로 감싸져 있어 로그인한 사용자만 들어올 수 있다.
// 그래서 이 컴포넌트 안에서는 user가 항상 존재한다고 가정해도 된다.
export default function Profile() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/')
  }

  return (
    <div>
      <h1>프로필</h1>
      <p>로그인된 이메일: {user.email}</p>
      <Button variant="secondary" onClick={handleSignOut}>
        로그아웃
      </Button>
    </div>
  )
}
