import { createClient } from '@supabase/supabase-js'

// Vite는 .env의 변수 중 "VITE_" 접두사가 붙은 것만 브라우저 코드에 노출시킨다
// (그 외 변수는 보안을 위해 빌드에 포함되지 않음).
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// 이 값들은 .env에서만 읽어온다 -> 코드에 직접 키를 적지 않으므로
// GitHub에 푸시해도 키가 노출되지 않는다 (workflow.md RULE §5-1).
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
