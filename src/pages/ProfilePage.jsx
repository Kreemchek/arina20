import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { toggleSubscription } from '../store/slices/subscriptionSlice'
import { motion } from 'framer-motion'
import Icon from '../components/Icon'

const ProfilePage = () => {
  const dispatch = useDispatch()
  const { isActive, price } = useSelector((state) => state.subscription)
  const { activeChallenge, completedChallenges } = useSelector((state) => state.challenge)

  const [aiEnabled, setAiEnabled] = useState(() => {
    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY
    const setting = localStorage.getItem('ai_enabled')
    return apiKey && (setting !== 'false')
  })

  const handleToggleSubscription = () => {
    dispatch(toggleSubscription())
  }

  const handleToggleAI = async () => {
    const newValue = !aiEnabled
    setAiEnabled(newValue)
    localStorage.setItem('ai_enabled', newValue.toString())
    // Очищаем кэш при изменении настройки
    if (!newValue) {
      try {
        const { clearCache } = await import('../utils/aiCache')
        clearCache()
      } catch (e) {
        console.warn('Failed to clear cache:', e)
      }
    }
  }

  return (
    <div className="p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-semibold text-soft-900 mb-2">
          Профиль
        </h1>
      </motion.div>

      {/* Subscription Status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <h2 className="text-lg font-semibold text-soft-900 mb-4">
          Подписка
        </h2>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="font-medium text-soft-900">
              {isActive ? 'Активна' : 'Не активна'}
            </div>
            <div className="text-sm text-soft-600">
              {isActive ? 'Доступ ко всем челленджам' : 'Требуется для доступа к челленджам'}
            </div>
          </div>
          <div
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              isActive
                ? 'bg-primary-100 text-primary-700'
                : 'bg-soft-200 text-soft-600'
            }`}
          >
            {isActive ? (
              <Icon name="check" size={16} className="text-primary-700" />
            ) : (
              <span className="text-soft-600">—</span>
            )}
          </div>
        </div>

        {/* Subscription Toggle (for testing) */}
        <div className="pt-4 border-t border-soft-200">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-soft-900 mb-1">
                Тестовый переключатель
              </div>
              <div className="text-sm text-soft-600">
                Для разработки и тестирования
              </div>
            </div>
            <button
              onClick={handleToggleSubscription}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isActive ? 'bg-primary-500' : 'bg-soft-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {isActive && (
          <div className="mt-4 p-3 bg-primary-50 rounded-xl">
            <div className="text-sm text-soft-700">
              <div className="font-medium mb-1">Цена подписки:</div>
              <div className="text-lg font-semibold text-primary-600">
                {price} ₽ в месяц
              </div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <h2 className="text-lg font-semibold text-soft-900 mb-4">
          Статистика
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-soft-600">Активных челленджей</span>
            <span className="font-medium text-soft-900">
              {activeChallenge ? '1' : '0'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-soft-600">Завершённых челленджей</span>
            <span className="font-medium text-soft-900">
              {completedChallenges.length}
            </span>
          </div>
        </div>
      </motion.div>

      {/* AI Settings */}
      {import.meta.env.VITE_OPENROUTER_API_KEY && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card"
        >
          <h2 className="text-lg font-semibold text-soft-900 mb-4">
            Персонализация
          </h2>
          <div className="flex items-center justify-between py-3">
            <div>
              <div className="font-medium text-soft-900 mb-1">
                Персонализация через AI
              </div>
              <div className="text-sm text-soft-600">
                Использовать AI для генерации персонализированного контента
              </div>
            </div>
            <button
              onClick={handleToggleAI}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                aiEnabled ? 'bg-primary-500' : 'bg-soft-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  aiEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
          {aiEnabled && (
            <div className="mt-3 p-3 bg-primary-50 rounded-xl">
              <p className="text-xs text-soft-600">
                AI будет создавать персонализированные сообщения и ритуалы на основе твоих ответов в анкете.
              </p>
            </div>
          )}
        </motion.div>
      )}

      {/* App Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card bg-soft-50 text-center"
      >
        <div className="flex justify-center mb-3">
          <Icon name="heart" size={40} className="text-primary-400" />
        </div>
        <p className="text-sm text-soft-600">
          Приложение для заботы о себе и эмоционального благополучия
        </p>
      </motion.div>
    </div>
  )
}

export default ProfilePage
