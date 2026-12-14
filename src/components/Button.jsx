import './Button.css'

// variant/disabled prop에 따라 모양과 동작이 달라지는 재사용 버튼.
// disabled는 7단계의 "제출 중에는 버튼 비활성화"(§4.5) 요구사항에서 그대로 쓰인다.
export default function Button({
  children,
  variant = 'primary', // 'primary' | 'secondary' | 'danger'
  type = 'button',
  disabled = false,
  onClick,
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant}`}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
