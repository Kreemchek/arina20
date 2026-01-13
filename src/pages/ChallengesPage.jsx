import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { CHALLENGES, getDifficultyStars } from '../data/challenges'
import ChallengeCard from '../components/ChallengeCard'
import { motion } from 'framer-motion'

const ChallengesPage = () => {
  const navigate = useNavigate()
  const { activeChallenge, completedChallenges } = useSelector((state) => state.challenge)

  const getChallengeStatus = (challengeId) => {
    if (activeChallenge?.challengeId === challengeId) {
      return 'in-progress'
    }
    if (completedChallenges.some(c => c.challengeId === challengeId)) {
      return 'completed'
    }
    return 'available'
  }

  return (
    <div className="p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-semibold text-soft-900 mb-2">
          Челленджи
        </h1>
        <p className="text-soft-600">
          Выбери челлендж, который подходит тебе сейчас
        </p>
      </motion.div>

      <div className="space-y-4">
        {CHALLENGES.map((challenge, index) => (
          <motion.div
            key={challenge.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <ChallengeCard
              challenge={challenge}
              status={getChallengeStatus(challenge.id)}
              onClick={() => navigate(`/challenges/${challenge.id}`)}
            />
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default ChallengesPage
