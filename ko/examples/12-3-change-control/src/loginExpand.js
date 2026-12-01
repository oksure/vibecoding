// §12.3.4 확장 단계: 설명을 위한 설계 예시를 실행해 보기 위한 파일
import { users, verify } from "./signup.js";

export function loginExpand(id, input, { TRIM_DEPLOYED, TRIM_REVERTED }) {
  const user = users.get(id);
  if (!user) return false;
  // 축소 예정일: 2026-12-31. 이 줄을 지우는 커밋이 축소 단계다
  const ok = verify(user, input) ||
    (user.createdAt >= TRIM_DEPLOYED && user.createdAt < TRIM_REVERTED
     && verify(user, input.trim()));
  return ok;
}
