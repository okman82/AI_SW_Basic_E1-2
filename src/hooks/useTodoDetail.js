import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

// "상세 조회" 전담 훅. useTodos()와 달리 id를 인자로 받는다.
export function useTodoDetail(id) {
  const [todo, setTodo] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // 의존성 배열에 id를 넣는 이유: id가 바뀌면 "다른 함수"로 취급되어
  // 아래 useEffect가 다시 실행된다 -> /todos/1에서 /todos/2로 이동했을 때 자동으로 재조회된다.
  const fetchTodo = useCallback(async () => {
    // id가 없으면(등록 모드에서 재사용될 때) 아무것도 조회하지 않고 끝낸다.
    if (!id) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    // .eq('id', id): "id 컬럼이 이 값과 같은 행"만 필터링.
    // .single(): 결과가 정확히 1행이라고 가정하고 배열이 아닌 객체로 받는다.
    const { data, error: fetchError } = await supabase
      .from('todos')
      .select('*')
      .eq('id', id)
      .single()

    if (fetchError) {
      // PGRST116: PostgREST가 .single()에 0건(또는 2건 이상)이 매칭됐을 때 돌려주는 코드.
      // 원문 메시지("Cannot coerce...")는 개발자용이라, 사용자에게는 뜻이 통하는 문구로 바꿔 보여준다.
      setError(
        fetchError.code === 'PGRST116'
          ? '해당 할 일을 찾을 수 없습니다.'
          : fetchError.message
      )
    } else {
      setTodo(data)
    }
    setLoading(false)
  }, [id])

  useEffect(() => {
    fetchTodo()
  }, [fetchTodo])

  return { todo, loading, error, refetch: fetchTodo }
}
