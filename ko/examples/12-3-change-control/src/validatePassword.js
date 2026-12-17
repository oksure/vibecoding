// §12.1 요구사항 1.1–1.4를 구현한 검사 함수
export function validatePassword(password) {
  const errors = [];
  if (password.length < 8) errors.push("TOO_SHORT");      // 1.1
  if (!/\d/.test(password)) errors.push("NO_DIGIT");      // 1.2
  if (/\s/.test(password)) errors.push("HAS_WHITESPACE"); // 1.4
  return { valid: errors.length === 0, errors };          // 1.3
}
