import { useState, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { completeDay, skipDay, advanceDay, completeChallenge } from '../store/slices/challengeSlice'
import { generateDailyContent, generateDailyContentSync } from '../data/challenges'
import { getChallengeById } from '../data/challenges'
import { motion } from 'framer-motion'
import Icon from '../components/Icon'

const TodayPage = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { activeChallenge } = useSelector((state) => state.challenge)
  
  const [dailyContent, setDailyContent] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!activeChallenge) {
      setLoading(false)
      return
    }

    const loadContent = async () => {
      setLoading(true)
      try {
        const challenge = getChallengeById(activeChallenge.challengeId)
        const content = await generateDailyContent(
          activeChallenge.challengeId,
          activeChallenge.currentDay,
          activeChallenge.personalization
        )
        setDailyContent(content)
      } catch (error) {
        console.error('Failed to load daily content:', error)
        // Fallback на синхронную версию
        const fallbackContent = generateDailyContentSync(
          activeChallenge.challengeId,
          activeChallenge.currentDay,
          activeChallenge.personalization
        )
        setDailyContent(fallbackContent)
      } finally {
        setLoading(false)
      }
    }

    loadContent()
  }, [activeChallenge?.challengeId, activeChallenge?.currentDay])

  if (!activeChallenge) {
    return (
      <div className="p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card text-center"
        >
          <div className="flex justify-center mb-4">
            <Icon name="plant" size={64} className="text-primary-400" />
          </div>
          <h1 className="text-2xl font-semibold text-soft-900 mb-3">
            Добро пожаловать
          </h1>
          <p className="text-soft-600 mb-6">
            У тебя пока нет активного челленджа. Выбери челлендж, чтобы начать свой путь заботы о себе.
          </p>
          <button
            onClick={() => navigate('/challenges')}
            className="btn-primary w-full"
          >
            Выбрать челлендж
          </button>
        </motion.div>
      </div>
    )
  }

  const challenge = getChallengeById(activeChallenge.challengeId)
  const progress = (activeChallenge.currentDay / challenge.duration) * 100
  const isDayCompleted = activeChallenge.completedDays.includes(activeChallenge.currentDay)

  if (loading || !dailyContent) {
    return (
      <div className="p-6">
        <div className="card text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mb-4"></div>
          <p className="text-soft-600">Загрузка контента...</p>
        </div>
      </div>
    )
  }

  const handleSkipDay = () => {
    if (window.confirm('Пропустить сегодня? Всё в порядке, можно вернуться позже.')) {
      dispatch(skipDay())
    }
  }

  const handleAdvanceDay = () => {
    if (activeChallenge.currentDay < challenge.duration) {
      dispatch(advanceDay())
    } else {
      // Complete challenge
      if (window.confirm('Завершить челлендж? Ты проделала отличную работу!')) {
        dispatch(completeChallenge())
      }
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Challenge Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-semibold text-soft-900">{challenge.name}</h1>
            <p className="text-sm text-soft-600">
              День {activeChallenge.currentDay} из {challenge.duration}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-soft-200 rounded-full h-2 mb-4">
          <motion.div
            className="bg-primary-500 h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </motion.div>

      {/* Daily Focus Message */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <h2 className="text-lg font-semibold text-soft-900 mb-3">
          Фокус дня
        </h2>
        <p className="text-soft-700 leading-relaxed">
          {dailyContent.focusMessage}
        </p>
      </motion.div>

      {/* Rituals */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <h2 className="text-lg font-semibold text-soft-900 mb-4">
          Практики на сегодня
        </h2>
        <div className="space-y-4">
          {dailyContent.rituals.map((ritual, index) => (
            <div
              key={index}
              className="p-4 bg-soft-50 rounded-xl border border-soft-200"
            >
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
      </motion.div>

      {/* Supportive Message */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card bg-primary-50 border-primary-200"
      >
        <p className="text-soft-700 leading-relaxed text-center">
          {dailyContent.supportiveMessage}
        </p>
      </motion.div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={handleSkipDay}
          className="btn-secondary flex-1"
        >
          Пропустить день
        </button>
        {activeChallenge.currentDay < challenge.duration && (
          <button
            onClick={handleAdvanceDay}
            className="btn-primary flex-1"
          >
            Следующий день
          </button>
        )}
        {activeChallenge.currentDay === challenge.duration && (
          <button
            onClick={() => {
              if (window.confirm('Завершить челлендж? Ты проделала отличную работу!')) {
                dispatch(completeChallenge())
                navigate('/progress')
              }
            }}
            className="btn-primary flex-1"
          >
            Завершить
          </button>
        )}
      </div>
    </div>
  )
}

export default TodayPage
