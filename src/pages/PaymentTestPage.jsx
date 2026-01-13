import { useState } from 'react'
import { motion } from 'framer-motion'
import Icon from '../components/Icon'
import { initiatePayment, redirectToPayment } from '../utils/payment'

/**
 * Тестовая страница для быстрой проверки оплаты
 * Доступна по адресу /payment-test
 */
const PaymentTestPage = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [paymentUrl, setPaymentUrl] = useState(null)
  const [paymentData, setPaymentData] = useState(null)

  const handleTestPayment = async () => {
    setIsLoading(true)
    setError(null)
    setPaymentUrl(null)
    setPaymentData(null)

    try {
      // Инициируем платеж через backend
      const data = await initiatePayment()
      
      setPaymentData(data)
      setPaymentUrl(data.paymentUrl)
      
      // Сохраняем paymentId для проверки
      localStorage.setItem('pendingPaymentId', data.paymentId)
      localStorage.setItem('pendingOrderId', data.orderId)
      
      console.log('Payment data:', data)
    } catch (err) {
      console.error('Payment error:', err)
      setError(err.message || 'Ошибка при инициации платежа')
    } finally {
      setIsLoading(false)
    }
  }

  const handleRedirect = () => {
    if (paymentUrl) {
      redirectToPayment(paymentUrl)
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="flex items-center mb-6">
          <Icon name="star" size={32} className="text-primary-500 mr-3" />
          <h1 className="text-2xl font-semibold text-soft-900">
            Тест оплаты Тинькофф
          </h1>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
          <div className="flex items-start">
            <Icon name="alert" size={20} className="text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-yellow-800">
              <strong>Внимание:</strong> Это продакшен окружение. 
              Платежи будут реальными. Сумма: <strong>199 ₽</strong>
            </div>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div>
            <h2 className="font-medium text-soft-900 mb-2">Шаг 1: Создать платеж</h2>
            <button
              onClick={handleTestPayment}
              disabled={isLoading}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Создание платежа...' : 'Создать платеж'}
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4">
              <div className="font-medium mb-2">❌ Ошибка:</div>
              <div className="text-sm mb-3">{error}</div>
              <div className="text-xs text-red-600 bg-red-100 p-2 rounded">
                <div className="font-medium mb-1">Возможные причины:</div>
                <ul className="list-disc list-inside space-y-1">
                  <li>Backend сервер не запущен (запустите: npm run dev:server)</li>
                  <li>Неправильные данные терминала/пароля</li>
                  <li>Проблемы с подключением к API Тинькофф</li>
                  <li>Проверьте консоль браузера (F12) для деталей</li>
                </ul>
                <div className="mt-2">
                  <strong>Проверка backend:</strong> npm run check:backend
                </div>
              </div>
            </div>
          )}

          {paymentData && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="font-medium text-green-800 mb-2">✅ Платеж создан успешно!</div>
                <div className="text-sm text-green-700 space-y-1">
                  <div><strong>Payment ID:</strong> {paymentData.paymentId}</div>
                  <div><strong>Order ID:</strong> {paymentData.orderId}</div>
                </div>
              </div>

              <div>
                <h2 className="font-medium text-soft-900 mb-2">Шаг 2: Перейти на оплату</h2>
                <button
                  onClick={handleRedirect}
                  className="btn-primary w-full"
                >
                  Перейти на страницу оплаты Тинькофф
                </button>
              </div>

              <div className="bg-soft-50 rounded-xl p-4">
                <div className="text-sm text-soft-700 mb-2">
                  <strong>Ссылка на оплату:</strong>
                </div>
                <div className="text-xs text-soft-600 break-all bg-white p-2 rounded border">
                  {paymentUrl}
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(paymentUrl)
                    alert('Ссылка скопирована!')
                  }}
                  className="mt-2 text-sm text-primary-600 hover:text-primary-700"
                >
                  📋 Копировать ссылку
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-soft-200 pt-4 mt-6">
          <h3 className="font-medium text-soft-900 mb-2">Информация для проверки:</h3>
          <div className="text-sm text-soft-600 space-y-1">
            <div>• Payment ID сохранен в localStorage</div>
            <div>• После оплаты вы вернетесь на /payment/success</div>
            <div>• Проверить статус: <code className="bg-soft-100 px-1 rounded">npm run test:payment &lt;paymentId&gt;</code></div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default PaymentTestPage
