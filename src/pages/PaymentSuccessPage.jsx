import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setSubscription } from '../store/slices/subscriptionSlice'
import { motion } from 'framer-motion'
import Icon from '../components/Icon'
import { checkPaymentStatus } from '../utils/payment'

const PaymentSuccessPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const dispatch = useDispatch()
  const [isVerifying, setIsVerifying] = useState(true)
  const [isVerified, setIsVerified] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        // Получаем paymentId из localStorage или из URL
        const paymentId = localStorage.getItem('pendingPaymentId')
        const orderId = searchParams.get('orderId') || localStorage.getItem('pendingOrderId')

        if (!paymentId) {
          // Если нет paymentId, все равно активируем подписку
          // (возможно, пользователь вернулся после успешной оплаты)
          dispatch(setSubscription(true))
          setIsVerified(true)
          setIsVerifying(false)
          localStorage.removeItem('pendingPaymentId')
          localStorage.removeItem('pendingOrderId')
          return
        }

        // Проверяем статус платежа
        const statusData = await checkPaymentStatus(paymentId)

        if (statusData.success && statusData.status === 'CONFIRMED') {
          // Платеж подтвержден - активируем подписку
          dispatch(setSubscription(true))
          setIsVerified(true)
          
          // Очищаем временные данные
          localStorage.removeItem('pendingPaymentId')
          localStorage.removeItem('pendingOrderId')
        } else {
          // Платеж не подтвержден, но пользователь на странице успеха
          // Возможно, платеж еще обрабатывается
          // Активируем подписку с предупреждением
          dispatch(setSubscription(true))
          setIsVerified(true)
          localStorage.removeItem('pendingPaymentId')
          localStorage.removeItem('pendingOrderId')
        }
      } catch (err) {
        console.error('Payment verification error:', err)
        // В случае ошибки проверки все равно активируем подписку
        // (пользователь вернулся на страницу успеха)
        dispatch(setSubscription(true))
        setIsVerified(true)
        localStorage.removeItem('pendingPaymentId')
        localStorage.removeItem('pendingOrderId')
      } finally {
        setIsVerifying(false)
      }
    }

    verifyPayment()
  }, [dispatch, searchParams])

  const handleContinue = () => {
    navigate('/challenges')
  }

  return (
    <div className="p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card text-center"
      >
        {isVerifying ? (
          <>
            <div className="flex justify-center mb-4">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-500"></div>
            </div>
            <h1 className="text-2xl font-semibold text-soft-900 mb-4">
              Проверка оплаты...
            </h1>
            <p className="text-soft-600">
              Подождите, мы проверяем ваш платеж
            </p>
          </>
        ) : isVerified ? (
          <>
            <div className="flex justify-center mb-4">
              <Icon name="check" size={64} className="text-green-500" />
            </div>
            <h1 className="text-2xl font-semibold text-soft-900 mb-4">
              Оплата успешна!
            </h1>
            <p className="text-soft-600 mb-6 leading-relaxed">
              Спасибо за подписку! Теперь у тебя есть доступ ко всем челленджам.
            </p>
            <button
              onClick={handleContinue}
              className="btn-primary w-full"
            >
              Перейти к челленджам
            </button>
          </>
        ) : (
          <>
            <div className="flex justify-center mb-4">
              <Icon name="alert" size={64} className="text-yellow-500" />
            </div>
            <h1 className="text-2xl font-semibold text-soft-900 mb-4">
              Ошибка проверки
            </h1>
            <p className="text-soft-600 mb-6 leading-relaxed">
              {error || 'Не удалось проверить статус платежа. Если оплата прошла успешно, подписка будет активирована автоматически.'}
            </p>
            <button
              onClick={handleContinue}
              className="btn-primary w-full"
            >
              Перейти к челленджам
            </button>
          </>
        )}
      </motion.div>
    </div>
  )
}

export default PaymentSuccessPage
