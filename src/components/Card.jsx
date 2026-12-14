import './Card.css'

// 범용 카드 컨테이너. onClick을 넘기면 클릭 가능한 카드가 된다(5단계에서 TodoList가 사용).
// onClick 유무로 동작이 달라지므로 §4.2 "prop에 따라 동작이 달라지는 컴포넌트" 요건을 만족한다.
export default function Card({ children, onClick, className }) {
  // role="button"으로 스크린리더에는 버튼처럼 알려주는 만큼, 키보드(Enter/Space)로도
  // 실제 버튼처럼 눌러 활성화할 수 있어야 한다 — div는 기본적으로 그 동작이 없다.
  function handleKeyDown(e) {
    if (!onClick) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick()
    }
  }

  return (
    <div
      className={`card${onClick ? ' card-clickable' : ''}${className ? ` ${className}` : ''}`}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  )
}
