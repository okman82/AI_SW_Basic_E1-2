import './StatusBadge.css'
import { STATUS_COLORS } from '../lib/constants'

// status prop(대기/진행중/보류/완료) 하나로 문구/색상이 전부 달라지는 재사용 컴포넌트.
// TodoCard(목록)와 TodoDetail(상세) 양쪽에서 똑같이 써서, "상태 표시 방식"이
// 페이지마다 따로 생기지 않게 한다 (workflow.md RULE §5-3과 같은 취지).
export default function StatusBadge({ status }) {
  const color = STATUS_COLORS[status] ?? 'gray'
  return <span className={`status-badge status-${color}`}>{status}</span>
}
