import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useTodoDetail } from '../hooks/useTodoDetail'
import Loading from '../components/Loading'
import ErrorState from '../components/ErrorState'
import Button from '../components/Button'
import StatusBadge from '../components/StatusBadge'
import './TodoDetail.css'

// "/todos/:id" 라우트 — mission 요구사항의 "라우트 파라미터를 사용하는 상세 조회" 화면.
export default function TodoDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { todo, loading, error, refetch } = useTodoDetail(id)

  // 삭제는 조회와 성격이 달라서(한 번만 실행되는 '동작') useTodoDetail에 넣지 않고
  // 이 페이지의 로컬 state로 직접 관리한다.
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  if (loading) {
    return <Loading message="상세 정보를 불러오는 중..." />
  }

  if (error) {
    return <ErrorState message={error} onRetry={refetch} />
  }

  async function handleDelete() {
    // 되돌릴 수 없는 작업이므로 실행 전에 한 번 확인받는다.
    if (!window.confirm('정말 삭제하시겠습니까?')) return

    setDeleting(true)
    setDeleteError(null)

    const { error: deleteErr } = await supabase.from('todos').delete().eq('id', id)

    if (deleteErr) {
      setDeleting(false)
      setDeleteError(deleteErr.message)
      return
    }

    // 삭제 성공 -> 목록 페이지로 이동. /todos로 이동하면 useTodos()가 그 시점에
    // 다시 fetch하므로, 삭제된 항목이 빠진 최신 목록이 자동으로 보인다.
    navigate('/todos')
  }

  return (
    <div className="todo-detail">
      <h1>{todo.title}</h1>
      {todo.description && <p className="todo-detail-desc">{todo.description}</p>}
      <p>
        상태: <StatusBadge completed={todo.completed} />
      </p>

      {deleteError && <ErrorState message={deleteError} />}

      <div className="todo-detail-actions">
        <Button variant="secondary" onClick={() => navigate('/todos')}>
          목록으로
        </Button>
        <Button onClick={() => navigate(`/todos/${id}/edit`)}>수정</Button>
        <Button variant="danger" disabled={deleting} onClick={handleDelete}>
          {deleting ? '삭제 중...' : '삭제'}
        </Button>
      </div>
    </div>
  )
}
