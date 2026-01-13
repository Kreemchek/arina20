import { useParams, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { getChallengeById } from '../data/challenges'
import { motion } from 'framer-motion'
import Icon from '../components/Icon'

const ChallengeDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { isActive } = useSelector((state) => state.subscription)
  const { activeChallenge } = useSelector((state) => state.challenge)

  const challenge = getChallengeById(id)

  if (!challenge) {
    return (
      <div className="p-6">
        <p>Челлендж не найден</p>
        <button onClick={() => navigate('/challenges')} className="btn-primary mt-4">
          Вернуться к челленджам
        </button>
      </div>
    )
  }

  const handleStart = () => {
    if (!isActive) {
      navigate('/subscription', { state: { returnTo: `/challenges/${id}/onboarding` } })
      return
    }

    if (activeChallenge) {
      if (window.confirm('У тебя уже есть активный челлендж. Начать новый?')) {
        navigate(`/challenges/${id}/onboarding`)
      }
    } else {
      navigate(`/challenges/${id}/onboarding`)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <h1 className="text-2xl font-semibold text-soft-900 mb-3">
          {challenge.name}
        </h1>
        <p className="text-soft-600 mb-4">
          {challenge.description}
        </p>

        <div className="flex items-center gap-6 mb-6">
          <div>
            <div className="text-sm text-soft-500 mb-1">Длительность</div>
            <div className="font-medium text-soft-900">{challenge.duration} дней</div>
          </div>
          <div>
            <div className="text-sm text-soft-500 mb-1">Сложность</div>
            <div className="flex items-center gap-0.5">
              {Array.from({ length: challenge.difficulty }).map((_, i) => (
                <Icon key={i} name="star" size={16} className="text-primary-400" />
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={handleStart}
          className="btn-primary w-full"
        >
          {activeChallenge ? 'Начать новый челлендж' : 'Начать челлендж'}
        </button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card bg-soft-50"
      >
        <h2 className="text-lg font-semibold text-soft-900 mb-3">
          Что тебя ждёт
        </h2>
        <ul className="space-y-2 text-soft-700">
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Ежедневные практики, адаптированные под твой ритм</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Нежные напоминания и поддержка</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Возможность пропускать дни без чувства вины</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Твой собственный темп и ритм</span>
          </li>
        </ul>
      </motion.div>
    </div>
  )
}

export default ChallengeDetailPage
