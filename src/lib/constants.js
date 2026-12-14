// 여러 컴포넌트(TodoForm/TodoDetail/StatusBadge)가 같이 써야 하는 "할 일 상태" 값들.
// 한 곳에서만 관리해야, 상태 종류가 바뀔 때 여기 한 군데만 고치면 된다.
export const TODO_STATUSES = ['대기', '진행중', '보류', '완료']

// 상태별 색상 키. StatusBadge.css/TodoCard.css의 ".status-xxx" 클래스 이름과 짝이 맞아야 한다.
// 실제 색상값은 index.css의 --s-wait/--s-progress/--s-hold/--s-done 한 곳에서만 관리한다.
export const STATUS_COLORS = {
  대기: 'wait',
  진행중: 'progress',
  보류: 'hold',
  완료: 'done',
}
