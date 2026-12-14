import { useNavigate } from 'react-router-dom'
import { useTodos } from '../hooks/useTodos'
import { STATUS_COLORS, TODO_STATUSES } from '../lib/constants'
import Button from '../components/Button'
import './Home.css'

// "/" 라우트. useTodos() 훅을 TodoList와 동일하게 재사용해서, 홈에서도
// 상태별 현황을 실제 원격 데이터 기준으로 보여준다 (자리표시자 문구만 있던 이전 버전과 달리).
export default function Home() {
  const { todos, loading } = useTodos()
  const navigate = useNavigate()

  return (
    <div>
      <h1>할 일 관리</h1>
      <p className="home-lead">React + Supabase로 만드는 Todo 서비스입니다.</p>

      <div className="home-stats">
        {TODO_STATUSES.map((status) => {
          const count = loading ? null : todos.filter((t) => t.status === status).length
          return (
            <div key={status} className={`home-stat status-${STATUS_COLORS[status]}`}>
              <span className="home-stat-count">{count ?? '–'}</span>
              <span className="home-stat-label">{status}</span>
            </div>
          )
        })}
      </div>

      <Button onClick={() => navigate('/todos')}>할 일 목록 보러가기</Button>
    </div>
  )
}
