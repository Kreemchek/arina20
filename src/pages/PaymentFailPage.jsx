import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import Icon from '../components/Icon'

const PaymentFailPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('orderId')

  // Очищаем временные данные о платеже
  localStorage.removeItem('pendingPaymentId')
  localStorage.removeItem('pendingOrderId')

  const handleRetry = () => {
    navigate('/subscription')
  }

  const handleBack = () => {
    navigate('/challenges')
  }

  return (
    <div className="p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card text-center"
      >
        <div className="flex justify-center mb-4">
          <Icon name="alert" size={64} className="text-red-400" />
        </div>
        <h1 className="text-2xl font-semibold text-soft-900 mb-4">
          Оплата не завершена
        </h1>
        <p className="text-soft-600 mb-6 leading-relaxed">
          К сожалению, оплата не была завершена. Это может произойти по разным причинам: отмена платежа, недостаточно средств на карте или технические проблемы.
        </p>
        {orderId && (
          <p className="text-sm text-soft-500 mb-6">
            Номер заказа: {orderId}
          </p>
        )}
        <div className="space-y-3">
          <button
            onClick={handleRetry}
            className="btn-primary w-full"
          >
            Попробовать снова
          </button>
          <button
            onClick={handleBack}
            className="btn-secondary w-full"
          >
            Вернуться к челленджам
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default PaymentFailPage
