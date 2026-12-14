import './Input.css'

// Controlled Input 전용 공통 컴포넌트 (§4.3 "폼 입력 상태").
// value/onChange를 부모(페이지)가 들고 있고, 이 컴포넌트는 "보여주기"만 담당한다
// -> 상태는 부모에, 표시는 자식에 (상향식 데이터 흐름의 예).
// as="textarea"를 넘기면 같은 컴포넌트가 여러 줄 입력으로도 쓰인다.
export default function Input({
  label,
  value,
  onChange,
  placeholder,
  error,
  as = 'input',
}) {
  const Tag = as

  return (
    <div className="field">
      {label && <label className="field-label">{label}</label>}
      <Tag
        className={`field-input${error ? ' field-input-error' : ''}`}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={as === 'textarea' ? 4 : undefined}
      />
      {/* error prop이 있을 때만 렌더링 -> §4.5 "에러 메시지를 입력 필드 근처에 표시" */}
      {error && <p className="field-error">{error}</p>}
    </div>
  )
}
