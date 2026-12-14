import './StateMessage.css'
import Button from './Button'

// 요청 실패 시 보여주는 공통 컴포넌트. onRetry를 넘기면 "다시 시도" 버튼이 함께 표시된다
// -> 같은 컴포넌트가 prop 유무에 따라 다르게 보이는 또 하나의 예시.
export default function ErrorState({
  message = '요청에 실패했습니다. 다시 시도하세요.',
  onRetry,
}) {
  return (
    <div className="state-message state-message-error">
      <p>{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          다시 시도
        </Button>
      )}
    </div>
  )
}
