/**
 * Backend сервер для обработки платежей через Тинькофф эквайринг
 * 
 * Реализация основана на официальной документации Tinkoff API
 * Документация: https://www.tinkoff.ru/kassa/develop/api/
 */

const express = require('express')
const cors = require('cors')
const { initPayment, checkPaymentStatus, verifyCallback } = require('./tinkoff.cjs')

const app = express()
const PORT = process.env.PORT || 3001

// Конфигурация из переменных окружения
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000'
const PAYMENT_AMOUNT = parseInt(process.env.PAYMENT_AMOUNT || '199', 10) // Цена в рублях
const PAYMENT_AMOUNT_KOPECKS = PAYMENT_AMOUNT * 100 // Цена в копейках

// Middleware
// CORS настройка для продакшена и разработки
const allowedOrigins = process.env.NODE_ENV === 'production' 
  ? [process.env.FRONTEND_URL].filter(Boolean)
  : [process.env.FRONTEND_URL || 'http://localhost:3000']

app.use(cors({
  origin: function (origin, callback) {
    // Разрешаем запросы без origin (мобильные приложения, Postman, server-to-server)
    if (!origin) return callback(null, true)
    
    // В разработке разрешаем все источники
    if (process.env.NODE_ENV !== 'production') {
      return callback(null, true)
    }
    
    // В продакшене проверяем список разрешенных доменов
    if (allowedOrigins.some(allowed => origin === allowed || origin.startsWith(allowed))) {
      callback(null, true)
    } else {
      console.warn(`CORS blocked origin: ${origin}`)
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true
}))
app.use(express.json())

// Генерируем уникальный ID заказа
// Тинькофф требует уникальный OrderId (макс 36 символов, только буквы, цифры, дефис, подчеркивание)
function generateOrderId() {
  // Формат: timestamp + случайная строка (без специальных символов)
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 11).replace(/[^a-z0-9]/g, '')
  return `${timestamp}${random}`.substring(0, 36)
}

/**
 * POST /api/payment/init
 * Инициирует платеж в Тинькофф
 * 
 * Request body:
 *   - successUrl (optional): URL для редиректа после успешной оплаты
 *   - failUrl (optional): URL для редиректа после неуспешной оплаты
 * 
 * Response:
 *   - success: true/false
 *   - paymentId: ID платежа для проверки статуса
 *   - paymentUrl: URL для перехода на страницу оплаты
 *   - orderId: Уникальный ID заказа
 *   - amount: Сумма платежа в рублях
 */
app.post('/api/payment/init', async (req, res) => {
  try {
    const { successUrl, failUrl } = req.body

    const orderId = generateOrderId()
    const amount = PAYMENT_AMOUNT_KOPECKS // Сумма в копейках

    console.log(`Creating payment: ${PAYMENT_AMOUNT} руб (${amount} копеек), OrderId: ${orderId}`)

    const paymentData = {
      amount,
      orderId,
      description: 'Подписка на все челленджи',
      successUrl: successUrl || `${FRONTEND_URL}/payment/success?orderId=${orderId}`,
      failUrl: failUrl || `${FRONTEND_URL}/payment/fail?orderId=${orderId}`,
    }

    const result = await initPayment(paymentData)

    res.json({
      success: true,
      paymentId: result.PaymentId,
      paymentUrl: result.PaymentURL,
      orderId: orderId,
      amount: PAYMENT_AMOUNT, // Возвращаем сумму в рублях для удобства
    })
  } catch (error) {
    console.error('Payment init error:', error.message)
    console.error('Error details:', error)
    
    // Отправляем более детальную ошибку клиенту
    res.status(500).json({
      success: false,
      error: error.message || 'Ошибка инициации платежа',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    })
  }
})

/**
 * POST /api/payment/status
 * Проверяет статус платежа
 * 
 * Request body:
 *   - paymentId: ID платежа (обязателен)
 * 
 * Response:
 *   - success: true/false
 *   - status: Статус платежа (CONFIRMED, AUTHORIZED, CANCELED и т.д.)
 *   - orderId: ID заказа
 *   - paymentId: ID платежа
 */
app.post('/api/payment/status', async (req, res) => {
  try {
    const { paymentId } = req.body

    if (!paymentId) {
      return res.status(400).json({
        success: false,
        error: 'PaymentId обязателен',
      })
    }

    console.log(`Checking payment status: ${paymentId}`)
    const result = await checkPaymentStatus(paymentId)

    // Определяем, является ли статус успешным
    const isSuccess = result.Status === 'CONFIRMED' || result.Status === 'AUTHORIZED'
    const isFailed = ['CANCELED', 'REJECTED', 'REFUNDED', 'DEADLINE_EXPIRED', 'AUTH_FAIL'].includes(result.Status)

    res.json({
      success: result.Success,
      status: result.Status,
      orderId: result.OrderId,
      paymentId: result.PaymentId,
      isPaid: isSuccess,
      isFailed: isFailed,
    })
  } catch (error) {
    console.error('Payment status check error:', error.message)
    res.status(500).json({
      success: false,
      error: error.message || 'Ошибка проверки статуса платежа',
    })
  }
})

/**
 * POST /api/payment/callback
 * Callback от Тинькофф при изменении статуса платежа
 * ВАЖНО: Этот endpoint должен быть доступен из интернета для получения callback от Тинькофф
 */
app.post('/api/payment/callback', express.json(), (req, res) => {
  try {
    // Тинькофф отправляет данные в формате JSON
    const callbackData = req.body

    // Проверяем подпись
    if (!verifyCallback(callbackData)) {
      console.error('Invalid callback signature')
      return res.status(400).send('Invalid signature')
    }

    // Обрабатываем callback
    const { OrderId, Status, PaymentId } = callbackData

    console.log('Payment callback received:', {
      OrderId,
      Status,
      PaymentId,
    })

    // Status может быть:
    // NEW - новый платеж
    // FORM_SHOWED - показана форма оплаты
    // DEADLINE_EXPIRED - истек срок платежа
    // CANCELED - отменен
    // PREAUTHORIZING - предавторизация
    // AUTHORIZING - авторизация
    // AUTHORIZED - авторизован
    // AUTH_FAIL - ошибка авторизации
    // REJECTED - отклонен
    // 3DS_CHECKING - проверка 3DS
    // 3DS_CHECKED - проверен 3DS
    // REVERSING - возврат
    // REVERSED - возвращен
    // CONFIRMING - подтверждение
    // CONFIRMED - подтвержден
    // REFUNDING - возврат средств
    // REFUNDED - средства возвращены
    // PARTIAL_REFUNDED - частичный возврат

    // Если платеж подтвержден
    if (Status === 'CONFIRMED') {
      // Здесь можно обновить статус подписки в базе данных
      // Пока просто логируем
      console.log('Payment confirmed for order:', OrderId)
    }

    // Всегда возвращаем OK, чтобы Тинькофф знал, что мы получили callback
    res.status(200).send('OK')
  } catch (error) {
    console.error('Callback processing error:', error)
    res.status(500).send('Error')
  }
})

/**
 * GET /api/health
 * Проверка работоспособности сервера
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Запуск сервера
app.listen(PORT, () => {
  console.log('='.repeat(60))
  console.log('🚀 Payment server running')
  console.log('='.repeat(60))
  console.log(`Port: ${PORT}`)
  console.log(`Frontend URL: ${FRONTEND_URL}`)
  console.log(`Payment amount: ${PAYMENT_AMOUNT} ₽ (${PAYMENT_AMOUNT_KOPECKS} копеек)`)
  
  const env = process.env.TINKOFF_ENV || 'production'
  const apiUrl = process.env.TINKOFF_BASE_URL || (
    env === 'test' 
      ? 'https://rest-api-test.tinkoff.ru/v2/'
      : 'https://securepay.tinkoff.ru/v2/'
  )
  
  console.log(`Tinkoff environment: ${env} (${env === 'production' ? 'ПРОДАКШЕН' : 'ТЕСТ'})`)
  console.log(`Tinkoff API URL: ${apiUrl}`)
  console.log(`Terminal Key: ${process.env.TINKOFF_TERMINAL_KEY || '1759218412689'}`)
  console.log('='.repeat(60))
})
