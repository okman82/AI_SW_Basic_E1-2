import './Card.css'

// 범용 카드 컨테이너. onClick을 넘기면 클릭 가능한 카드가 된다(5단계에서 TodoList가 사용).
// onClick 유무로 동작이 달라지므로 §4.2 "prop에 따라 동작이 달라지는 컴포넌트" 요건을 만족한다.
export default function Card({ children, onClick }) {
  return (
    <div
      className={`card${onClick ? ' card-clickable' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  )
}
