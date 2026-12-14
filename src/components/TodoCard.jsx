import Card from './Card'
import './TodoCard.css'

// 도메인 전용 재사용 컴포넌트: 하나의 todo 데이터를 카드 형태로 보여준다.
// Card(범용 컨테이너) 위에 todo 데이터를 조합해서 그린다 -> 컴포넌트 합성(composition).
// todo prop 하나로 제목/설명/완료여부가 전부 달라진다.
export default function TodoCard({ todo, onClick }) {
  return (
    <Card onClick={onClick}>
      <h3 className="todo-card-title">{todo.title}</h3>
      {todo.description && <p className="todo-card-desc">{todo.description}</p>}
      <span className={`todo-status ${todo.completed ? 'done' : 'pending'}`}>
        {todo.completed ? '완료' : '진행중'}
      </span>
    </Card>
  )
}
