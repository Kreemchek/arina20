#!/usr/bin/env node

/**
 * Скрипт для проверки работоспособности backend сервера
 */

const API_BASE_URL = process.env.API_URL || 'http://localhost:3001'

async function checkBackend() {
  console.log('🔍 Проверка backend сервера...\n')
  console.log(`📍 URL: ${API_BASE_URL}\n`)

  try {
    // Проверка health endpoint
    console.log('1. Проверка /api/health...')
    const healthResponse = await fetch(`${API_BASE_URL}/api/health`)
    
    if (!healthResponse.ok) {
      console.error(`❌ Сервер недоступен: HTTP ${healthResponse.status}`)
      process.exit(1)
    }

    const healthData = await healthResponse.json()
    console.log('✅ Сервер работает:', healthData)
    console.log('')

    // Попытка создать тестовый платеж
    console.log('2. Проверка создания платежа...')
    const paymentResponse = await fetch(`${API_BASE_URL}/api/payment/init`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        successUrl: 'http://localhost:3000/payment/success',
        failUrl: 'http://localhost:3000/payment/fail',
      }),
    })

    const paymentData = await paymentResponse.json()
    
    if (paymentResponse.ok && paymentData.success) {
      console.log('✅ Платеж создан успешно!')
      console.log(`   Payment ID: ${paymentData.paymentId}`)
      console.log(`   Order ID: ${paymentData.orderId}`)
      console.log(`   Payment URL: ${paymentData.paymentUrl}`)
    } else {
      console.error('❌ Ошибка создания платежа:')
      console.error(JSON.stringify(paymentData, null, 2))
      process.exit(1)
    }

    console.log('\n✅ Все проверки пройдены!')
  } catch (error) {
    console.error('\n❌ Ошибка:', error.message)
    
    if (error.message.includes('fetch')) {
      console.error('\n💡 Backend сервер не запущен!')
      console.error('   Запустите: npm run dev:server')
      console.error('   Или: npm run dev:all')
    }
    
    process.exit(1)
  }
}

checkBackend()
