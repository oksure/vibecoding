import { validatePassword } from "./validatePassword.js";

// 예시용 메모리 저장소. 실제 서비스는 비밀번호를 해시로 저장한다(§12.3.4).
export const users = new Map();

export function signup(form, now = new Date()) {
  const password = form.password;
  const result = validatePassword(password);
  if (!result.valid) return result;
  users.set(form.id, { password, createdAt: now });
  return result;
}

export function verify(user, input) {
  return user.password === input;
}

export function login(id, input) {
  const user = users.get(id);
  return Boolean(user) && verify(user, input);
}
