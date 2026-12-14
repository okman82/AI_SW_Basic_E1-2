import './Loading.css'

// 로딩 상태를 보여주는 공통 컴포넌트. message prop으로 문맥별 문구를 바꿀 수 있다
// (예: "목록을 불러오는 중..." / "저장하는 중..." 등 — §4.2의 "prop으로 표시가 달라짐" 요건).
export default function Loading({ message = '불러오는 중...' }) {
  return (
    <div className="loading">
      <span className="spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  )
}
