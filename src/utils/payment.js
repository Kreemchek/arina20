/**
 * Клиентская утилита для работы с платежами
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

/**
 * Инициирует платеж через backend
 * @returns {Promise<Object>} - Данные платежа с URL для оплаты
 */
export async function initiatePayment() {
  try {
    const frontendUrl = window.location.origin
    const successUrl = `${frontendUrl}/payment/success`
    const failUrl = `${frontendUrl}/payment/fail`

    console.log('Initiating payment...', { API_BASE_URL, frontendUrl })

    const response = await fetch(`${API_BASE_URL}/api/payment/init`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        successUrl,
        failUrl,
      }),
    })

    console.log('Payment init response status:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Payment init error response:', errorText)
      let errorData
      try {
        errorData = JSON.parse(errorText)
      } catch (e) {
        errorData = { error: errorText || 'Ошибка инициации платежа' }
      }
      throw new Error(errorData.error || `HTTP ${response.status}: Ошибка инициации платежа`)
    }

    const data = await response.json()
    console.log('Payment init success:', data)

    if (!data.success) {
      throw new Error(data.error || 'Ошибка инициации платежа')
    }

    return data
  } catch (error) {
    console.error('Payment initiation error:', error)
    
    // Более понятные сообщения об ошибках
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      throw new Error('Не удалось подключиться к серверу. Убедитесь, что backend сервер запущен (npm run dev:server)')
    }
    
    throw error
  }
}

/**
 * Проверяет статус платежа
 * @param {string} paymentId - ID платежа
 * @returns {Promise<Object>} - Статус платежа
 */
export async function checkPaymentStatus(paymentId) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/payment/status`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ paymentId }),
    })

    if (!response.ok) {
      throw new Error('Ошибка проверки статуса платежа')
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error('Payment status check error:', error)
    throw error
  }
}

/**
 * Перенаправляет пользователя на страницу оплаты Тинькофф
 * @param {string} paymentUrl - URL для оплаты
 */
export function redirectToPayment(paymentUrl) {
  window.location.href = paymentUrl
}
