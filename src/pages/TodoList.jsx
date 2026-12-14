import { useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTodos } from '../hooks/useTodos'
import Loading from '../components/Loading'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import TodoCard from '../components/TodoCard'
import Button from '../components/Button'
import { STATUS_COLORS, TODO_STATUSES } from '../lib/constants'
import './TodoList.css'

// "/todos" 라우트 — mission 요구사항의 "목록 조회" 화면.
// 데이터를 직접 fetch하지 않고 useTodos() 훅에 위임 -> 이 컴포넌트는 "무엇을 보여줄지"만 결정한다.
export default function TodoList() {
  const { todos, loading, error, refetch } = useTodos()
  const navigate = useNavigate()

  // 보너스 §6-2: navigate 자체가 리렌더링마다 바뀌지 않는 안정적인 함수이므로,
  // useCallback으로 감싼 handleOpen도 todos가 바뀌지 않는 한 항상 같은 함수를 가리킨다.
  // -> TodoCard(React.memo)에 전달되는 onOpen prop의 identity가 유지되어 불필요한
  //    리렌더링을 막을 수 있다.
  const handleOpen = useCallback((id) => navigate(`/todos/${id}`), [navigate])

  // 보너스 §6-2: 상태별 개수는 todos가 바뀔 때만 다시 계산하면 되는 값이다.
  // useMemo가 없으면 TodoList가 리렌더링될 때마다(상태와 무관하게) 매번 다시 세게 된다.
  const statusCounts = useMemo(() => {
    const counts = Object.fromEntries(TODO_STATUSES.map((s) => [s, 0]))
    for (const todo of todos) {
      counts[todo.status] = (counts[todo.status] ?? 0) + 1
    }
    return counts
  }, [todos])

  // 상태에 따라 분기 렌더링: loading -> error -> (빈 목록 | 실제 목록) 순서로 확인한다.
  // 이 3단 분기가 workflow.md §4.4가 요구하는 "로딩/빈 상태/에러 처리 포함 목록 렌더링"이다.
  if (loading) {
    return <Loading message="할 일을 불러오는 중..." />
  }

  if (error) {
    // onRetry={refetch}: 같은 훅의 refetch 함수를 그대로 넘겨서 "다시 시도" 버튼이
    // 다시 Supabase 요청을 보내게 한다.
    return <ErrorState message={error} onRetry={refetch} />
  }

  return (
    <div>
      <div className="todo-list-header">
        <h1>할 일 목록</h1>
        {/* 사용자 이벤트(클릭) -> navigate 호출 -> URL 변경 -> 렌더링 변화(TodoForm으로 전환) */}
        <Button onClick={() => navigate('/todos/new')}>+ 새 할 일</Button>
      </div>

      {/* 상태 범례: 카드 좌측 색띠/배지와 같은 색을 점으로 보여줘서, 색이 장식이 아니라
          "이 색 = 이 상태"라는 하나의 일관된 체계임을 알 수 있게 한다. */}
      {todos.length > 0 && (
        <ul className="todo-list-legend">
          {TODO_STATUSES.map((s) => (
            <li key={s}>
              <span className={`todo-list-legend-dot status-${STATUS_COLORS[s]}`} aria-hidden="true" />
              {s} {statusCounts[s]}
            </li>
          ))}
        </ul>
      )}

      {todos.length === 0 ? (
        <EmptyState message="등록된 할 일이 없습니다." />
      ) : (
        <div className="todo-grid">
          {todos.map((todo) => (
            // key: React가 리스트의 각 항목을 구분하는 고유 식별자. id를 쓴다.
            <TodoCard key={todo.id} todo={todo} onOpen={handleOpen} />
          ))}
        </div>
      )}
    </div>
  )
}
