import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Input from '../components/Input'
import Button from '../components/Button'
import ErrorState from '../components/ErrorState'
import './Login.css'

// "/login" 라우트 — 보너스 §6-3: Supabase Auth 로그인/회원가입 화면.
// 로그인과 회원가입은 "이메일+비밀번호를 받아 Supabase Auth API를 호출한다"는
// 로직이 거의 같아서, 하나의 컴포넌트가 mode state로 두 가지를 다 처리한다
// (TodoForm이 등록/수정을 하나로 처리하는 것과 같은 패턴).
export default function Login() {
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [signupDone, setSignupDone] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    setSignupDone(false)

    const { error: authError } =
      mode === 'signin' ? await signIn(email, password) : await signUp(email, password)

    setSubmitting(false)

    if (authError) {
      setError(authError.message)
      return
    }

    if (mode === 'signin') {
      // 로그인 성공 -> AuthContext의 user가 곧 채워지고, 보호 라우트(/profile)도 통과 가능해진다.
      navigate('/profile')
    } else {
      // 회원가입은 Supabase 설정에 따라 이메일 확인이 필요할 수 있어, 바로 이동하지 않고 안내만 한다.
      setSignupDone(true)
    }
  }

  return (
    <div className="login-page">
      <h1>{mode === 'signin' ? '로그인' : '회원가입'}</h1>

      <form onSubmit={handleSubmit} noValidate>
        <Input label="이메일" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        <Input
          label="비밀번호"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="6자 이상"
        />

        {error && <ErrorState message={error} />}
        {signupDone && (
          <p className="login-signup-done">
            가입 요청을 보냈습니다. (이메일 확인이 켜져 있다면 받은 메일에서 인증 후 로그인하세요.)
          </p>
        )}

        <div className="login-actions">
          <Button type="submit" disabled={submitting}>
            {submitting ? '처리 중...' : mode === 'signin' ? '로그인' : '가입하기'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setMode(mode === 'signin' ? 'signup' : 'signin')
              setError(null)
              setSignupDone(false)
            }}
          >
            {mode === 'signin' ? '회원가입으로 전환' : '로그인으로 전환'}
          </Button>
        </div>
      </form>
    </div>
  )
}
