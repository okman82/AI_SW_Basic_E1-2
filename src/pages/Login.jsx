// "/login" 라우트. 필수 요구사항엔 실제 인증 로직이 없어도 되므로,
// 지금은 화면만 존재하는 상태 (실제 로그인 기능은 보너스 §6-3에서 다룸).
export default function Login() {
  return (
    <div>
      <h1>로그인</h1>
      <p>(인증은 보너스 단계에서 Supabase Auth로 붙일 예정입니다)</p>
    </div>
  )
}
