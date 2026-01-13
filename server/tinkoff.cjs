/**
 * Тинькофф эквайринг API утилита
 * Документация: https://www.tinkoff.ru/kassa/develop/api/
 * 
 * Реализация основана на официальной документации Tinkoff API:
 * Алгоритм генерации токена:
 * 1. Добавляем Password (SecretKey) в словарь
 * 2. Сортируем ключи по алфавиту (исключая Token)
 * 3. Конкатенируем значения в порядке отсортированных ключей
 * 4. Вычисляем SHA256 от полученной строки
 */

const crypto = require('crypto')

// Конфигурация Тинькофф эквайринга из переменных окружения
const TINKOFF_CONFIG = {
  terminalKey: process.env.TINKOFF_TERMINAL_KEY || '1759218412689',
  password: process.env.TINKOFF_SECRET_KEY || 'fge3LEwcNq8DeNOZ',
  // ПРОДАКШЕН: используем реальный API Тинькофф
  // Для тестового окружения: https://rest-api-test.tinkoff.ru/v2/
  apiUrl: process.env.TINKOFF_BASE_URL || (
    process.env.TINKOFF_ENV === 'test' 
      ? 'https://rest-api-test.tinkoff.ru/v2/'
      : 'https://securepay.tinkoff.ru/v2/'
  )
}

/**
 * Генерирует токен для подписи запроса согласно официальному алгоритму Tinkoff
 * @param {Object} params - Параметры запроса (без Token)
 * @returns {string} - Токен подписи (SHA256 хеш)
 * 
 * Официальный алгоритм Tinkoff (согласно документации):
 * 1. Добавьте в исходный словарь параметров пароль терминала с ключом Password
 * 2. Отсортируйте словарь по ключам в алфавитном порядке
 * 3. Конкатенируйте значения всех пар в одну строку
 * 4. Вычислите хэш SHA-256 от полученной строки
 */
function generateToken(params) {
  // Создаем копию данных, исключая Token и пустые значения
  const tokenData = {}
  for (const [key, value] of Object.entries(params)) {
    if (key !== 'Token' && value !== null && value !== undefined && value !== '') {
      tokenData[key] = value
    }
  }
  
  // 1. Добавляем Password в словарь
  tokenData['Password'] = TINKOFF_CONFIG.password
  
  // 2. Сортируем словарь по ключам в алфавитном порядке
  const sortedKeys = Object.keys(tokenData).sort()
  
  // 3. Конкатенируем значения всех пар в одну строку
  const tokenString = sortedKeys.map(key => String(tokenData[key])).join('')
  
  // 4. Вычисляем SHA-256 хэш
  return crypto.createHash('sha256').update(tokenString, 'utf-8').digest('hex')
}

/**
 * Инициирует платеж в Тинькофф (Init)
 * @param {Object} paymentData - Данные платежа
 * @param {number} paymentData.amount - Сумма в копейках (19900 для 199 рублей)
 * @param {string} paymentData.orderId - Уникальный ID заказа (максимум 36 символов)
 * @param {string} paymentData.description - Описание платежа
 * @param {string} paymentData.successUrl - URL для редиректа после успешной оплаты (опционально)
 * @param {string} paymentData.failUrl - URL для редиректа после неуспешной оплаты (опционально)
 * @returns {Promise<Object>} - Ответ от API Тинькофф с полями:
 *   - PaymentId: ID платежа для проверки статуса
 *   - PaymentURL: URL для перехода на страницу оплаты
 *   - Success: True/False
 *   - Message: Сообщение об ошибке (если Success=False)
 */
async function initPayment(paymentData) {
  const { amount, orderId, description, successUrl, failUrl } = paymentData

  // Валидация OrderId (макс 36 символов)
  if (!orderId || orderId.length === 0) {
    throw new Error('OrderId обязателен')
  }
  if (orderId.length > 36) {
    throw new Error('OrderId слишком длинный (максимум 36 символов)')
  }

  // Валидация суммы
  if (!amount || amount <= 0) {
    throw new Error('Сумма должна быть положительной')
  }

  // Базовая структура данных
  const requestData = {
    TerminalKey: TINKOFF_CONFIG.terminalKey,
    Amount: amount,
    OrderId: orderId,
  }

  // Добавляем опциональные параметры
  if (description) {
    requestData.Description = description
  }
  if (successUrl) {
    requestData.SuccessURL = successUrl
  }
  if (failUrl) {
    requestData.FailURL = failUrl
  }

  // Добавляем Receipt только если требуется (опционально)
  // Можно раскомментировать, если нужен чек
  /*
  requestData.Receipt = {
    Email: paymentData.email || 'customer@example.com',
    Taxation: 'usn_income',
    Items: [
      {
        Name: 'Подписка на все челленджи',
        Price: amount,
        Quantity: 1,
        Amount: amount,
        Tax: 'none',
        Ean13: ''
      }
    ]
  }
  */

  // Генерируем токен ПОСЛЕ добавления всех параметров
  requestData.Token = generateToken(requestData)

  // Логируем данные для отладки (без полного токена)
  console.log('=== Tinkoff Init Payment Request ===')
  console.log('URL:', `${TINKOFF_CONFIG.apiUrl}Init`)
  console.log('TerminalKey:', requestData.TerminalKey)
  console.log('Amount:', requestData.Amount, `(${requestData.Amount / 100} руб)`)
  console.log('OrderId:', requestData.OrderId, `(length: ${requestData.OrderId.length})`)
  if (requestData.Description) console.log('Description:', requestData.Description)
  if (requestData.SuccessURL) console.log('SuccessURL:', requestData.SuccessURL)
  if (requestData.FailURL) console.log('FailURL:', requestData.FailURL)
  console.log('Token (first 16 chars):', requestData.Token.substring(0, 16) + '...')

  try {
    const apiUrl = `${TINKOFF_CONFIG.apiUrl}Init`
    console.log('Sending request to:', apiUrl)
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData),
    })

    console.log('Response status:', response.status, response.statusText)

    const result = await response.json()
    console.log('Tinkoff API response:', JSON.stringify(result, null, 2))

    if (!result.Success) {
      const errorMessage = result.Message || result.ErrorMessage || result.Details || 'Ошибка инициации платежа'
      const errorCode = result.ErrorCode || 'N/A'
      console.error('Tinkoff Init ошибка:', errorMessage, `(ErrorCode: ${errorCode})`)
      console.error('Full error response:', JSON.stringify(result, null, 2))
      throw new Error(errorMessage || `Tinkoff Init ошибка (ErrorCode: ${errorCode})`)
    }

    console.log('Tinkoff Init успешен для заказа', orderId)
    return result
  } catch (error) {
    console.error('Tinkoff Init Payment Error:', error.message)
    if (error.stack) {
      console.error('Error stack:', error.stack)
    }
    if (error.cause) {
      console.error('Error cause:', error.cause)
    }
    throw error
  }
}

/**
 * Проверяет статус платежа (GetState)
 * @param {string} paymentId - ID платежа из ответа Init
 * @returns {Promise<Object>} - Статус платежа с полями:
 *   - Status: статус платежа (CONFIRMED, AUTHORIZED, CANCELED и т.д.)
 *   - Success: True/False
 *   - Message: Сообщение об ошибке (если Success=False)
 * 
 * Статусы платежа:
 * - NEW: Новый платеж
 * - FORM_SHOWED: Форма оплаты показана
 * - DEADLINE_EXPIRED: Истек срок оплаты
 * - CANCELED: Отменен
 * - PREAUTHORIZING: Предварительная авторизация
 * - AUTHORIZING: Авторизация
 * - AUTHORIZED: Авторизован (успешно)
 * - AUTH_FAIL: Ошибка авторизации
 * - REJECTED: Отклонен
 * - 3DS_CHECKING: Проверка 3DS
 * - 3DS_CHECKED: Проверен 3DS
 * - CONFIRMED: Подтвержден (успешно)
 * - REFUNDED: Возвращен
 */
async function checkPaymentStatus(paymentId) {
  if (!paymentId) {
    throw new Error('PaymentId обязателен')
  }

  const requestData = {
    TerminalKey: TINKOFF_CONFIG.terminalKey,
    PaymentId: paymentId,
  }

  // Генерируем токен
  requestData.Token = generateToken(requestData)

  try {
    const response = await fetch(`${TINKOFF_CONFIG.apiUrl}GetState`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData),
    })

    const result = await response.json()

    if (result.Success) {
      console.log('Tinkoff GetState успешен для платежа', paymentId, 'Status:', result.Status)
    } else {
      const errorMessage = result.Message || 'Неизвестная ошибка'
      console.error('Tinkoff GetState ошибка:', errorMessage)
      throw new Error(`Tinkoff GetState ошибка: ${errorMessage}`)
    }

    return result
  } catch (error) {
    console.error('Tinkoff Check Payment Status Error:', error.message)
    if (error.stack) {
      console.error('Error stack:', error.stack)
    }
    throw error
  }
}

/**
 * Проверяет подпись callback от Тинькофф
 * @param {Object} callbackData - Данные из callback (включая Token)
 * @returns {boolean} - true если подпись верна
 */
function verifyCallback(callbackData) {
  if (!callbackData || !callbackData.Token) {
    console.error('Callback data missing Token')
    return false
  }

  const { Token, ...dataWithoutToken } = callbackData
  const calculatedToken = generateToken(dataWithoutToken)
  const isValid = calculatedToken === Token

  if (!isValid) {
    console.error('Invalid callback signature')
    console.error('Expected:', calculatedToken)
    console.error('Received:', Token)
  }

  return isValid
}

module.exports = {
  initPayment,
  checkPaymentStatus,
  verifyCallback,
  TINKOFF_CONFIG,
}
