import './Input.css'

// Input과 같은 "field/field-label/field-input" 스타일을 공유하는 드롭다운 선택 컴포넌트.
// Input처럼 value/onChange를 부모가 들고 있는 Controlled 패턴을 그대로 따른다.
// options 배열 하나로 어떤 선택지든 표시할 수 있는 범용 컴포넌트.
export default function Select({ label, value, onChange, options }) {
  return (
    <div className="field">
      {label && <label className="field-label">{label}</label>}
      <select className="field-input" value={value} onChange={onChange}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  )
}
