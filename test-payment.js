#!/usr/bin/env node

/**
 * Утилита для тестирования платежей через Тинькофф эквайринг
 * Использование: node test-payment.js <paymentId>
 */

const API_BASE_URL = process.env.API_URL || 'http://localhost:3001'

async function checkPaymentStatus(paymentId) {
  try {
    console.log(`\n🔍 Проверка статуса платежа: ${paymentId}\n`)
    
    const response = await fetch(`${API_BASE_URL}/api/payment/status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ paymentId }),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    
    console.log('📊 Результат проверки:')
    console.log(JSON.stringify(data, null, 2))
    
    if (data.success && data.status === 'CONFIRMED') {
      console.log('\n✅ Платеж подтвержден!')
    } else if (data.status) {
      console.log(`\n⚠️  Статус платежа: ${data.status}`)
    } else {
      console.log('\n❌ Платеж не найден или ошибка')
    }
    
    return data
  } catch (error) {
    console.error('\n❌ Ошибка при проверке:', error.message)
    if (error.message.includes('fetch')) {
      console.error('\n💡 Убедитесь, что backend сервер запущен:')
      console.error('   npm run dev:server')
    }
    process.exit(1)
  }
}

async function checkHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`)
    const data = await response.json()
    console.log('✅ Backend сервер работает:', data)
    return true
  } catch (error) {
    console.error('❌ Backend сервер недоступен:', error.message)
    return false
  }
}

async function main() {
  const paymentId = process.argv[2]
  
  console.log('🧪 Тестирование платежей Тинькофф эквайринг\n')
  console.log(`📍 API URL: ${API_BASE_URL}\n`)
  
  // Проверяем здоровье сервера
  const isHealthy = await checkHealth()
  if (!isHealthy) {
    console.error('\n💡 Запустите backend сервер: npm run dev:server')
    process.exit(1)
  }
  
  if (!paymentId) {
    console.log('📝 Использование:')
    console.log('   node test-payment.js <paymentId>')
    console.log('\n💡 PaymentId можно найти:')
    console.log('   - В консоли браузера после инициации платежа')
    console.log('   - В localStorage: localStorage.getItem("pendingPaymentId")')
    console.log('   - В логах backend сервера')
    process.exit(0)
  }
  
  await checkPaymentStatus(paymentId)
}

main()
