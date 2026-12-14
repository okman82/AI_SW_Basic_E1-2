import { memo } from 'react'
import Card from './Card'
import StatusBadge from './StatusBadge'
import { STATUS_COLORS } from '../lib/constants'
import './TodoCard.css'

// 도메인 전용 재사용 컴포넌트: 하나의 todo 데이터를 카드 형태로 보여준다.
// Card(범용 컨테이너) + StatusBadge(상태 표시) 위에 todo 데이터를 조합한다
// -> 컴포넌트 합성(composition). todo prop 하나로 제목/설명/완료여부가 전부 달라진다.
//
// onOpen(id)를 받아서 내부에서 호출한다(onClick을 그대로 받지 않는 이유는 아래 memo 설명 참고).
function TodoCard({ todo, onOpen }) {
  const colorKey = STATUS_COLORS[todo.status] ?? 'wait'

  return (
    <Card onClick={() => onOpen(todo.id)} className="todo-card">
      {/* 카드 좌측의 색띠 — 목록을 쭉 훑을 때 색만으로도 상태를 구분할 수 있게 한다. */}
      <span className={`todo-card-stripe status-${colorKey}`} aria-hidden="true" />
      <h3 className="todo-card-title">{todo.title}</h3>
      {todo.description && <p className="todo-card-desc">{todo.description}</p>}
      <div className="todo-card-footer">
        <StatusBadge status={todo.status} />
        <span className="todo-card-date">
          {new Date(todo.status_changed_at).toLocaleDateString()} 변경
        </span>
      </div>
    </Card>
  )
}

// 보너스 §6-2 "성능 최적화": 목록이 길어질수록, todos 중 하나만 바뀌어도 나머지
// 카드까지 전부 다시 그려지는 건 낭비다. React.memo는 "props가 똑같으면 다시 그리지
// 않는다"를 보장해준다 — 단, todo/onOpen 두 prop이 리렌더링마다 새로 만들어지지
// 않아야 효과가 있다(onOpen을 TodoList에서 useCallback으로 고정하는 이유).
export default memo(TodoCard)
