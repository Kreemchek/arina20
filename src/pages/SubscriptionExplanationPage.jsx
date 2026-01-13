import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { setSubscription } from '../store/slices/subscriptionSlice'
import { motion } from 'framer-motion'
import Icon from '../components/Icon'
import { initiatePayment, redirectToPayment } from '../utils/payment'

const SubscriptionExplanationPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const { isActive, price } = useSelector((state) => state.subscription)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const returnTo = location.state?.returnTo || '/challenges'

  const handleActivate = async () => {
    if (isActive) {
      navigate(returnTo)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Инициируем платеж через backend
      const paymentData = await initiatePayment()
      
      // Сохраняем paymentId в localStorage для проверки после возврата
      localStorage.setItem('pendingPaymentId', paymentData.paymentId)
      localStorage.setItem('pendingOrderId', paymentData.orderId)
      
      // Перенаправляем на страницу оплаты Тинькофф
      redirectToPayment(paymentData.paymentUrl)
    } catch (err) {
      console.error('Payment error:', err)
      setError(err.message || 'Ошибка при инициации платежа. Попробуйте еще раз.')
      setIsLoading(false)
    }
  }

  return (
    <div className="p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card text-center"
      >
        <div className="flex justify-center mb-4">
          <Icon name="heart" size={64} className="text-primary-400" />
        </div>
        <h1 className="text-2xl font-semibold text-soft-900 mb-4">
          Подписка на все челленджи
        </h1>
        <p className="text-soft-600 mb-6 leading-relaxed">
          С подпиской у тебя будет доступ ко всем челленджам. Ты сможешь выбирать то, что нужно тебе прямо сейчас, и переключаться между челленджами в своём ритме.
        </p>

        <div className="bg-soft-50 rounded-xl p-4 mb-6">
          <div className="text-3xl font-bold text-primary-600 mb-1">
            {price} ₽
          </div>
          <div className="text-sm text-soft-600">в месяц</div>
        </div>

        <div className="space-y-3 mb-6 text-left">
          <div className="flex items-start">
            <Icon name="check" size={20} className="text-primary-500 mr-2 mt-0.5 flex-shrink-0" />
            <span className="text-soft-700">Доступ ко всем челленджам</span>
          </div>
          <div className="flex items-start">
            <Icon name="check" size={20} className="text-primary-500 mr-2 mt-0.5 flex-shrink-0" />
            <span className="text-soft-700">Персонализация под твой ритм</span>
          </div>
          <div className="flex items-start">
            <Icon name="check" size={20} className="text-primary-500 mr-2 mt-0.5 flex-shrink-0" />
            <span className="text-soft-700">Без ограничений и давления</span>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 rounded-xl p-4 mb-3">
            {error}
          </div>
        )}

        {!isActive ? (
          <button
            onClick={handleActivate}
            disabled={isLoading}
            className="btn-primary w-full mb-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Подготовка к оплате...' : 'Оплатить подписку'}
          </button>
        ) : (
          <div className="bg-primary-50 text-primary-700 rounded-xl p-4 mb-3">
            Подписка активна
          </div>
        )}

        <button
          onClick={() => navigate('/challenges')}
          className="btn-secondary w-full"
        >
          Вернуться к челленджам
        </button>
      </motion.div>
    </div>
  )
}

export default SubscriptionExplanationPage
