import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useTodoDetail } from '../hooks/useTodoDetail'
import Loading from '../components/Loading'
import ErrorState from '../components/ErrorState'
import Button from '../components/Button'
import StatusBadge from '../components/StatusBadge'
import Select from '../components/Select'
import { TODO_STATUSES } from '../lib/constants'
import './TodoDetail.css'

// "/todos/:id" 라우트 — mission 요구사항의 "라우트 파라미터를 사용하는 상세 조회" 화면.
export default function TodoDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { todo, loading, error, refetch } = useTodoDetail(id)

  // 삭제/상태변경은 조회와 성격이 달라서(한 번만 실행되는 '동작') useTodoDetail에 넣지 않고
  // 이 페이지의 로컬 state로 직접 관리한다.
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)
  const [changingStatus, setChangingStatus] = useState(false)
  const [statusError, setStatusError] = useState(null)

  if (loading) {
    return <Loading message="상세 정보를 불러오는 중..." />
  }

  if (error) {
    return <ErrorState message={error} onRetry={refetch} />
  }

  async function handleStatusChange(e) {
    const nextStatus = e.target.value
    setChangingStatus(true)
    setStatusError(null)

    // 상태가 바뀌는 바로 그 순간의 현재 시각을 "최종 상태 변경일"로 같이 저장한다.
    const { error: statusErr } = await supabase
      .from('todos')
      .update({ status: nextStatus, status_changed_at: new Date().toISOString() })
      .eq('id', id)

    setChangingStatus(false)

    if (statusErr) {
      setStatusError(statusErr.message)
      return
    }

    // 로컬에서 직접 값을 뒤집는 대신 refetch()로 "서버에 실제로 저장된 값"을
    // 다시 가져온다 -> 서버 응답이 곧 진실의 원천(source of truth)이라는 원칙을 지킨다.
    refetch()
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
      <div className="todo-detail-head">
        <h1>{todo.title}</h1>
        <StatusBadge status={todo.status} />
      </div>

      {/* 요청: 흩어진 문단 대신 표(테이블) 구조로 — 항목(라벨)과 값을 한눈에 대응시킨다. */}
      <table className="info-table">
        <tbody>
          <tr>
            <th scope="row">내용</th>
            <td>{todo.description || '—'}</td>
          </tr>
          <tr>
            <th scope="row">상태 변경</th>
            <td>
              <div className="todo-detail-status-cell">
                <Select value={todo.status} onChange={handleStatusChange} options={TODO_STATUSES} />
                {changingStatus && <span className="todo-detail-status-pending">변경 중...</span>}
              </div>
            </td>
          </tr>
          <tr>
            <th scope="row">작성일자</th>
            <td>{new Date(todo.created_at).toLocaleString()}</td>
          </tr>
          <tr>
            <th scope="row">최종 상태 변경일</th>
            <td>{todo.status_changed_at ? new Date(todo.status_changed_at).toLocaleString() : '—'}</td>
          </tr>
        </tbody>
      </table>

      {statusError && <ErrorState message={statusError} />}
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
