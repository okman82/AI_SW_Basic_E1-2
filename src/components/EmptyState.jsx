import './StateMessage.css'

// 데이터가 0건일 때 보여주는 공통 컴포넌트.
// message prop이 없으면 mission 결과예시(§8)의 기본 문구를 쓴다.
export default function EmptyState({ message = '표시할 데이터가 없습니다.' }) {
  return (
    <div className="state-message">
      <p>{message}</p>
    </div>
  )
}
