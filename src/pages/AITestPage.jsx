import { useState } from 'react'
import { generateWithOpenRouter, generateDailyMessage, generateRituals } from '../utils/openRouterAI'
import { getChallengeById } from '../data/challenges'
import { motion } from 'framer-motion'

const AITestPage = () => {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const testChallenge = getChallengeById('healthy-sleep-7')
  const testPersonalization = {
    workStatus: 'full-time',
    scheduleType: 'stable',
    energyLevel: 3
  }

  const handleSimpleTest = async () => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await generateWithOpenRouter(
        'Привет! Напиши короткое поддерживающее сообщение для женщины, которая заботится о себе. Используй мягкий язык, без слов "должна" или "нужно".',
        'Ты поддерживающий помощник для приложения заботы о себе. Используй мягкий, добрый язык на русском.'
      )
      
      setResult({
        type: 'simple',
        content: response.content,
        usage: response.usage,
        model: response.model
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDailyMessageTest = async () => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const progress = (3 / testChallenge.duration) * 100
      const message = await generateDailyMessage(
        testChallenge,
        3,
        testPersonalization,
        progress
      )

      if (!message) {
        throw new Error('Не удалось сгенерировать сообщение: пустой ответ от API')
      }

      setResult({
        type: 'daily',
        content: message
      })
    } catch (err) {
      setError(err.message || 'Неизвестная ошибка при генерации сообщения')
      console.error('Daily message error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRitualsTest = async () => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const rituals = await generateRituals(
        testChallenge,
        3,
        testPersonalization
      )

      if (!rituals || !Array.isArray(rituals) || rituals.length === 0) {
        throw new Error('Не удалось сгенерировать ритуалы: неверный формат ответа')
      }

      setResult({
        type: 'rituals',
        content: rituals
      })
    } catch (err) {
      setError(err.message || 'Неизвестная ошибка при генерации ритуалов')
      console.error('Rituals error:', err)
    } finally {
      setLoading(false)
    }
  }

  const hasApiKey = !!import.meta.env.VITE_OPENROUTER_API_KEY

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <h1 className="text-2xl font-semibold text-soft-900 mb-4">
          Тест интеграции MiMo-V2-Flash через OpenRouter
        </h1>
        <p className="text-soft-600 mb-6">
          Проверьте работу AI перед интеграцией в основное приложение
        </p>

        {!hasApiKey && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
            <p className="text-yellow-800 text-sm font-semibold mb-2">
              ⚠️ API ключ не найден
            </p>
            <p className="text-yellow-700 text-sm mb-2">
              1. Создайте файл <code className="bg-yellow-100 px-2 py-1 rounded">.env</code> в корне проекта
            </p>
            <p className="text-yellow-700 text-sm mb-2">
              2. Добавьте строку:
            </p>
            <code className="block bg-yellow-100 p-2 rounded text-xs mb-2">
              VITE_OPENROUTER_API_KEY=sk-or-v1-ваш_ключ
            </code>
            <p className="text-yellow-700 text-sm">
              3. Перезапустите dev сервер
            </p>
          </div>
        )}

        {hasApiKey && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6">
            <p className="text-green-800 text-sm font-semibold">
              ✅ API ключ найден и готов к использованию
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <button
            onClick={handleSimpleTest}
            disabled={loading || !hasApiKey}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Простой тест
          </button>
          <button
            onClick={handleDailyMessageTest}
            disabled={loading || !hasApiKey}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Тест сообщения
          </button>
          <button
            onClick={handleRitualsTest}
            disabled={loading || !hasApiKey}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Тест ритуалов
          </button>
        </div>

        {loading && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
            <p className="mt-2 text-soft-600">Генерация контента...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-red-800 font-semibold mb-2">Ошибка:</p>
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-green-50 border border-green-200 rounded-xl p-4"
          >
            <p className="text-green-800 font-semibold mb-3">
              ✅ Результат ({result.type}):
            </p>
            
            {result.type === 'simple' && (
              <div className="space-y-3">
                <div className="bg-white rounded-lg p-4">
                  <p className="text-soft-700 whitespace-pre-wrap">{result.content}</p>
                </div>
                {result.usage && (
                  <div className="text-xs text-soft-500">
                    <p>Модель: {result.model}</p>
                    <p>Токены: {result.usage.total_tokens} (вход: {result.usage.prompt_tokens}, выход: {result.usage.completion_tokens})</p>
                  </div>
                )}
              </div>
            )}

            {result.type === 'daily' && (
              <div className="bg-white rounded-lg p-4">
                <p className="text-soft-700 leading-relaxed">{result.content}</p>
              </div>
            )}

            {result.type === 'rituals' && (
              <div className="space-y-3">
                {result.content.map((ritual, index) => (
                  <div key={index} className="bg-white rounded-lg p-4 border border-soft-200">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-medium text-soft-900">{ritual.name}</h3>
                      <span className="text-sm text-soft-500">{ritual.time}</span>
                    </div>
                    <p className="text-sm text-soft-600 leading-relaxed">
                      {ritual.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card bg-soft-50"
      >
        <h2 className="text-lg font-semibold text-soft-900 mb-3">
          Инструкции по настройке:
        </h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-soft-700">
          <li>Получите API ключ на <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="text-primary-600 underline">openrouter.ai/keys</a> (кнопка "Create API Key")</li>
          <li>Создайте файл <code className="bg-white px-2 py-1 rounded">.env</code> в корне проекта</li>
          <li>Добавьте: <code className="bg-white px-2 py-1 rounded">VITE_OPENROUTER_API_KEY=sk-or-v1-...</code></li>
          <li>Перезапустите dev сервер (<code className="bg-white px-2 py-1 rounded">npm run dev</code>)</li>
          <li>Откройте <code className="bg-white px-2 py-1 rounded">/ai-test</code> и протестируйте</li>
        </ol>
      </motion.div>
    </div>
  )
}

export default AITestPage
