import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

// "목록 조회" 흐름을 전담하는 커스텀 훅.
// 반환하는 { todos, loading, error, refetch } 4개를 페이지가 그대로 가져다 쓴다.
export function useTodos() {
  const [todos, setTodos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // useCallback으로 감싸는 이유: 이 함수를 아래 useEffect의 의존성 배열에 넣을 건데,
  // 매 렌더링마다 새 함수로 만들어지면 의존성이 "매번 바뀐 것"으로 취급되어
  // useEffect가 끝없이 재실행된다. useCallback은 의존성([])이 그대로면 같은 함수
  // 참조를 유지해준다.
  const fetchTodos = useCallback(async () => {
    setLoading(true)
    setError(null)

    // Supabase JS 클라이언트는 에러를 throw하지 않고 { data, error } 객체로 돌려준다.
    const { data, error: fetchError } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setTodos(data)
    }
    setLoading(false)
  }, [])

  // useEffect(fn, [fetchTodos]): "컴포넌트가 처음 화면에 그려진 직후 1번" 실행된다.
  // fetchTodos가 useCallback으로 고정되어 있으므로 이후 리렌더링에서는 재실행되지 않는다
  // (워크플로 §7.2 질문3: useEffect 실행시점/의존성배열의 실제 사례).
  useEffect(() => {
    fetchTodos()
  }, [fetchTodos])

  // refetch: 삭제/등록 후 "목록을 다시 불러오고 싶을 때" 페이지에서 직접 호출할 수 있도록 노출.
  return { todos, loading, error, refetch: fetchTodos }
}
