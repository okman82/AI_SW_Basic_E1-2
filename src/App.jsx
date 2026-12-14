import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import TodoList from './pages/TodoList'
import TodoDetail from './pages/TodoDetail'
import TodoForm from './pages/TodoForm'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'

// 이 파일은 "주소(path) → 화면(component)" 매핑 테이블이다.
// 실제 화면을 그리는 로직은 전부 pages/ 안의 각 컴포넌트가 담당하고,
// App.jsx는 라우팅 책임만 가진다 (페이지 컴포넌트와 섞지 않는다 — workflow.md RULE §5-3).
function App() {
  return (
    <Routes>
      {/* Layout을 부모 라우트로 두면, 아래 자식 라우트들은 전부 Layout의 <Outlet />
          위치에 렌더링된다 -> 헤더/네비게이션이 모든 페이지에 공통으로 적용됨. */}
      <Route path="/" element={<Layout />}>
        {/* index: 부모 경로("/")와 정확히 같을 때만 보여주는 "기본 자식" */}
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="todos" element={<TodoList />} />
        {/* 주의: "todos/new"는 반드시 "todos/:id"보다 먼저 선언한다.
            순서가 바뀌면 "todos/new"의 "new"가 :id 파라미터로 잘못 매칭될 수 있다. */}
        <Route path="todos/new" element={<TodoForm />} />
        <Route path="todos/:id" element={<TodoDetail />} />
        {/* 등록(todos/new)과 같은 TodoForm 컴포넌트를 재사용 -> :id 유무로 등록/수정 모드를 구분한다 */}
        <Route path="todos/:id/edit" element={<TodoForm />} />
        {/* 보너스 §6-3 보호 라우트: 로그인하지 않으면 /login으로 리다이렉트된다. */}
        <Route
          path="profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        {/* "*"은 위 어떤 경로와도 매칭되지 않을 때 걸리는 와일드카드. 반드시 맨 마지막에 둔다. */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
