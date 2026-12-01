// API 문서의 입력 규칙
export const isValidPhone = (phone: string) => /^010\d{8}$/.test(phone)

export function validateSignup(input: {
  name: string
  phone: string
  username: string
  password: string
}): Record<string, string> {
  const nameLength = input.name.trim().length
  return {
    name: nameLength >= 2 && nameLength <= 20 ? '' : '이름은 2~20자로 입력해 주세요.',
    phone: isValidPhone(input.phone) ? '' : '010으로 시작하는 11자리 번호를 입력해 주세요.',
    username: /^[a-z][a-z0-9]{3,19}$/.test(input.username)
      ? ''
      : '영문 소문자로 시작하는 4~20자(영문 소문자, 숫자)로 입력해 주세요.',
    password: /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/.test(input.password)
      ? ''
      : '영문과 숫자를 모두 넣어 8~64자로 입력해 주세요.',
  }
}

/** 01012345678 → 010-1234-5678 */
export function formatPhone(digits: string) {
  return [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7)].filter(Boolean).join('-')
}

/** 180 → 03:00 */
export function formatTimer(seconds: number) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`
}
