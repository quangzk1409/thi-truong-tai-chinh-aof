// Tạo tài khoản chỉ bằng tên đăng nhập và mật khẩu. Supabase Auth cần email nên dùng địa chỉ nội bộ, không gửi thư.
// ponytail: chưa giới hạn số tài khoản theo IP; thêm CAPTCHA nếu bị tạo hàng loạt.
import { createClient } from "jsr:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (status: number, message: string) =>
  new Response(JSON.stringify({ message }), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply(405, "Chỉ nhận POST.");
  const body = await req.json().catch(() => null);
  const name = body?.username, password = body?.password;
  if (typeof name !== "string" || !/^[a-z0-9_]{3,30}$/.test(name)) return reply(400, "Tên đăng nhập cần 3–30 ký tự: chữ không dấu, số hoặc gạch dưới.");
  if (typeof password !== "string" || password.length < 6 || new TextEncoder().encode(password).length > 72) return reply(400, "Mật khẩu cần từ 6 ký tự và không quá dài.");
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { error } = await admin.auth.admin.createUser({ email: `${name}@hocvien.tttc.invalid`, password, email_confirm: true, user_metadata: { ten: name } });
  if (!error) return reply(200, "Đã tạo tài khoản.");
  if (error.code === "email_exists" || error.code === "user_already_exists") return reply(409, "Tên này đã có người dùng.");
  if (error.code === "weak_password") return reply(400, "Mật khẩu quá yếu. Hãy chọn mật khẩu dài hơn.");
  console.error(error.code, error.message);
  return reply(500, "Chưa tạo được tài khoản. Thử lại sau ít phút.");
});
