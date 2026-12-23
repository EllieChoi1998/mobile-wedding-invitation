/** 서버 없는 보관용 관리자 데이터: 암호화된 파일을 브라우저에서 비밀번호로 복호화한다. */
export const ARCHIVE_READONLY_MESSAGE = '보관용 페이지라 설정 변경과 삭제는 할 수 없습니다.'

const fromBase64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))

export async function fetchAdminData(password) {
  const { default: file } = await import('../data/admin-data.enc.json')
  const baseKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password.normalize('NFC')),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(file.salt), iterations: file.iterations },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  )

  let plain
  try {
    plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromBase64(file.iv) },
      key,
      fromBase64(file.data),
    )
  } catch {
    throw new Error('비밀번호가 올바르지 않습니다')
  }
  return JSON.parse(new TextDecoder().decode(plain))
}
