import { createHash, randomBytes } from 'node:crypto'

const key = randomBytes(32).toString('hex')
console.log('Khóa quản trị (lưu trong trình quản lý mật khẩu):')
console.log(key)
console.log('BANMAY_ADMIN_KEY_SHA256=' + createHash('sha256').update(key).digest('hex'))
