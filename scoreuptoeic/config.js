// Hai dòng supabase bên dưới nối trang với nơi lưu tài khoản và kết quả. Khóa này là khóa công khai.
// Để trống thì học viên vẫn làm bài được, nhưng kết quả chỉ lưu trên máy của từng bạn.
window.CONFIG = {
  supabaseUrl: "https://repzbtbtyvtskmdzgwhv.supabase.co",
  supabaseKey: "sb_publishable_LhQZlX-mkAbHwEchHrV0Lg_UMHFwp7K",          // khóa "publishable" hoặc "anon". KHÔNG dán khóa secret / service_role
  dictation: true,          // phần Dictation: lưu bài lên bảng dictation_results và dictation_progress
  siteName: "ScoreUp TOEIC",
  tagline: "Learn smart. Score higher."
};
