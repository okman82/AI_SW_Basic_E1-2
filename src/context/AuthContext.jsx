import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

// 보너스 §6-1 "전역 상태 도입": 로그인한 사용자를 Context API로 앱 전체에 공유한다.
// Context가 없다면 "지금 로그인한 사람이 누구인지"를 Layout/Profile/ProtectedRoute가
// 각자 따로 조회해야 하는데, 그건 같은 상태를 여러 군데서 중복 관리하는 것과 같다.
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // 앱이 막 켜졌을 때 "로그인 여부를 아직 확인 중"인 상태를 구분하기 위한 값.
  // 이게 없으면 새로고침 직후 잠깐 "로그아웃 상태"로 잘못 보이는 깜빡임이 생긴다.
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 1) 앱이 처음 켜질 때, 브라우저에 저장된 세션이 있는지 한 번 확인한다.
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setLoading(false)
    })

    // 2) 이후 로그인/로그아웃이 일어날 때마다(다른 탭에서 로그아웃한 경우 포함)
    //    Supabase가 알려주는 이벤트를 구독해서 user 상태를 실시간으로 맞춘다.
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    // 컴포넌트가 사라질 때 구독을 해제해야 메모리 누수가 없다.
    return () => listener.subscription.unsubscribe()
  }, [])

  async function signIn(email, password) {
    return supabase.auth.signInWithPassword({ email, password })
  }

  async function signUp(email, password) {
    return supabase.auth.signUp({ email, password })
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

// 매번 useContext(AuthContext)를 쓰는 대신 이 훅 하나로 "로그인 상태"에 접근한다.
export function useAuth() {
  return useContext(AuthContext)
}
