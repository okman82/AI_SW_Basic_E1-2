import './StatusBadge.css'

// completed prop 하나로 문구/색상이 전부 달라지는 작은 재사용 컴포넌트.
// TodoCard(목록)와 TodoDetail(상세) 양쪽에서 똑같이 써서, "완료 상태 표시 방식"이
// 페이지마다 따로 생기지 않게 한다 (workflow.md RULE §5-3과 같은 취지).
export default function StatusBadge({ completed }) {
  return (
    <span className={`status-badge ${completed ? 'done' : 'pending'}`}>
      {completed ? '완료' : '진행중'}
    </span>
  )
}
