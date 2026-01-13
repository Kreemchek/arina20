/**
 * Тестовый скрипт для проверки генерации токена
 */

const crypto = require('crypto')

const TERMINAL_KEY = '1759218412689'
const SECRET_KEY = 'fge3LEwcNq8DeNOZ'

// Тестовые данные запроса
const requestData = {
  TerminalKey: TERMINAL_KEY,
  Amount: 19900,
  OrderId: 'test123456789',
  Description: 'Подписка на все челленджи',
  SuccessURL: 'http://localhost:3000/payment/success',
  FailURL: 'http://localhost:3000/payment/fail',
}

console.log('=== Тест 1: Password в словаре (как в примере) ===')
const tokenData1 = {}
for (const [key, value] of Object.entries(requestData)) {
  if (key !== 'Token' && value !== null && value !== undefined && value !== '') {
    tokenData1[key] = value
  }
}
tokenData1['Password'] = SECRET_KEY
const sortedKeys1 = Object.keys(tokenData1).sort()
const valuesString1 = sortedKeys1.map(key => String(tokenData1[key])).join('')
const token1 = crypto.createHash('sha256').update(valuesString1, 'utf-8').digest('hex')
console.log('Sorted keys:', sortedKeys1)
console.log('Values string (first 100 chars):', valuesString1.substring(0, 100))
console.log('Token:', token1)

console.log('\n=== Тест 2: Password в конце строки (оригинальный) ===')
const sortedParams2 = Object.keys(requestData)
  .filter(key => key !== 'Token' && requestData[key] !== null && requestData[key] !== undefined && requestData[key] !== '')
  .sort()
  .reduce((acc, key) => {
    acc[key] = requestData[key]
    return acc
  }, {})
const valuesString2 = Object.values(sortedParams2).map(v => String(v)).join('')
const tokenString2 = valuesString2 + SECRET_KEY
const token2 = crypto.createHash('sha256').update(tokenString2, 'utf-8').digest('hex')
console.log('Sorted keys:', Object.keys(sortedParams2))
console.log('Values string (first 100 chars):', valuesString2.substring(0, 100))
console.log('Token:', token2)

console.log('\n=== Сравнение ===')
console.log('Token 1 (Password в словаре):', token1)
console.log('Token 2 (Password в конце):', token2)
console.log('Они одинаковые?', token1 === token2)
