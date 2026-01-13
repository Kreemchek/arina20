import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { getChallengeById } from '../data/challenges'
import { motion } from 'framer-motion'
import Icon from '../components/Icon'

const ProgressPage = () => {
  const navigate = useNavigate()
  const { activeChallenge, completedChallenges } = useSelector((state) => state.challenge)

  const activeChallengeData = activeChallenge
    ? getChallengeById(activeChallenge.challengeId)
    : null

  const completedChallengesData = completedChallenges.map((c) => ({
    ...c,
    challenge: getChallengeById(c.challengeId),
  }))

  return (
    <div className="p-6 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-semibold text-soft-900 mb-2">
          Прогресс
        </h1>
        <p className="text-soft-600">
          Твой путь заботы о себе
        </p>
      </motion.div>

      {/* Current Challenge */}
      {activeChallengeData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card"
        >
          <h2 className="text-lg font-semibold text-soft-900 mb-4">
            Текущий челлендж
          </h2>
          <div
            onClick={() => navigate('/')}
            className="cursor-pointer"
          >
            <h3 className="font-medium text-soft-900 mb-2">
              {activeChallengeData.name}
            </h3>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-soft-600">
                День {activeChallenge.currentDay} из {activeChallengeData.duration}
              </span>
              <span className="text-sm text-primary-600 font-medium">
                В процессе →
              </span>
            </div>
            <div className="w-full bg-soft-200 rounded-full h-2">
              <motion.div
                className="bg-primary-500 h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{
                  width: `${(activeChallenge.currentDay / activeChallengeData.duration) * 100}%`,
                }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </motion.div>
      )}

      {/* Completed Challenges */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-lg font-semibold text-soft-900 mb-4">
          Завершённые челленджи
        </h2>
        {completedChallengesData.length === 0 ? (
          <div className="card text-center py-8">
            <div className="flex justify-center mb-3">
              <Icon name="plant" size={48} className="text-primary-300" />
            </div>
            <p className="text-soft-600">
              Пока нет завершённых челленджей. Твой путь только начинается!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {completedChallengesData.map((item, index) => (
              <motion.div
                key={item.challengeId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                className="card"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-medium text-soft-900 mb-1">
                      {item.challenge.name}
                    </h3>
                    <p className="text-sm text-soft-600">
                      Завершено {new Date(item.completedDate).toLocaleDateString('ru-RU', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <Icon name="star" size={24} className="text-primary-400 flex-shrink-0" />
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Overall Stats */}
      {completedChallengesData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card bg-primary-50 border-primary-200"
        >
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600 mb-1">
              {completedChallengesData.length}
            </div>
            <div className="text-sm text-soft-600">
              {completedChallengesData.length === 1
                ? 'челлендж завершён'
                : completedChallengesData.length < 5
                ? 'челленджа завершено'
                : 'челленджей завершено'}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default ProgressPage
