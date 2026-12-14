import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useTodoDetail } from '../hooks/useTodoDetail'
import Input from '../components/Input'
import Select from '../components/Select'
import Button from '../components/Button'
import Loading from '../components/Loading'
import ErrorState from '../components/ErrorState'
import { TODO_STATUSES } from '../lib/constants'
import './TodoForm.css'

// "/todos/new"와 "/todos/:id/edit" 두 라우트가 같은 컴포넌트를 공유한다.
// id가 있으면 수정 모드, 없으면 등록 모드 -> 하나의 폼으로 두 가지 동작을 커버한다.
export default function TodoForm() {
  const { id } = useParams()
  const isEditMode = Boolean(id)
  const navigate = useNavigate()

  // 수정 모드에서 기존 데이터를 불러오기 위해 재사용. id가 없으면(등록 모드) 내부에서 조회를 건너뛴다.
  const { todo, loading: loadingTodo, error: loadError } = useTodoDetail(id)

  // Controlled Input: 입력값을 React state로 직접 관리한다 (§4.3).
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('대기') // 등록 모드 기본값: 대기
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  // 수정 모드에서 기존 데이터(todo)가 도착하면, 그 값으로 입력창을 채운다.
  // 의존성에 todo를 넣어서 "데이터가 실제로 도착한 시점"에만 1번 실행되게 한다.
  useEffect(() => {
    if (isEditMode && todo) {
      setTitle(todo.title)
      setDescription(todo.description ?? '')
      setStatus(todo.status)
    }
  }, [isEditMode, todo])

  if (isEditMode && loadingTodo) {
    return <Loading message="기존 내용을 불러오는 중..." />
  }
  if (isEditMode && loadError) {
    return <ErrorState message={loadError} />
  }

  async function handleSubmit(event) {
    // SPA에서는 폼 제출 시 브라우저의 기본 새로고침 동작을 막아야
    // React가 직접 요청을 보내고 결과에 따라 화면을 바꿀 수 있다.
    event.preventDefault()

    // 1) 필수값 검증 — 제목/내용이 비어있으면 여기서 멈추고 제출하지 않는다 (§4.5).
    const errors = {}
    if (!title.trim()) errors.title = '제목을 입력하세요.'
    if (!description.trim()) errors.description = '내용을 입력하세요.'
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    // 2) 제출 중 상태 표시 시작
    setSubmitting(true)
    setSubmitError(null)

    const payload = { title: title.trim(), description: description.trim() }

    // status가 등록 시점이거나, 수정 중 실제로 바뀐 경우에만 status_changed_at을 같이 갱신한다.
    // (바뀌지 않았다면 payload에 아예 넣지 않아서 기존 값을 그대로 둔다.)
    if (!isEditMode || status !== todo.status) {
      payload.status = status
      payload.status_changed_at = new Date().toISOString()
    }

    // 3) 모드에 따라 등록(insert) 또는 수정(update)을 호출한다.
    const { data, error } = isEditMode
      ? await supabase.from('todos').update(payload).eq('id', id).select().single()
      : await supabase.from('todos').insert(payload).select().single()

    setSubmitting(false)

    if (error) {
      // 4) 네트워크/권한 등으로 실패하면 화면에 실패 사실을 명확히 표시한다 (§4.5).
      setSubmitError(error.message)
      return
    }

    // 5) 성공하면 저장된(또는 수정된) 항목의 상세 페이지로 이동한다 (§4.4 "성공 시 이동").
    navigate(`/todos/${data.id}`)
  }

  return (
    <div className="todo-form-page">
      <h1>{isEditMode ? '할 일 수정' : '할 일 등록'}</h1>

      <form onSubmit={handleSubmit} noValidate>
        <Input
          label="제목"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="할 일 제목"
          error={fieldErrors.title}
        />
        <Input
          label="내용"
          as="textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="상세 내용"
          error={fieldErrors.description}
        />
        <Select label="상태" value={status} onChange={(e) => setStatus(e.target.value)} options={TODO_STATUSES} />

        {submitError && <ErrorState message={submitError} />}

        <div className="todo-form-actions">
          {/* disabled={submitting}: 제출 중 중복 클릭(중복 저장)을 막는다 */}
          <Button type="submit" disabled={submitting}>
            {submitting ? '저장 중...' : '저장'}
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
            취소
          </Button>
        </div>
      </form>
    </div>
  )
}
