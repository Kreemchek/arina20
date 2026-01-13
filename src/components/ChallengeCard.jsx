import { getDifficultyStars } from '../data/challenges'
import Icon from './Icon'

const ChallengeCard = ({ challenge, status, onClick }) => {
  const getStatusBadge = () => {
    switch (status) {
      case 'in-progress':
        return (
          <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium">
            В процессе
          </span>
        )
      case 'completed':
        return (
          <span className="px-3 py-1 bg-soft-200 text-soft-700 rounded-full text-xs font-medium">
            Завершено
          </span>
        )
      default:
        return (
          <span className="px-3 py-1 bg-soft-100 text-soft-600 rounded-full text-xs font-medium">
            Доступно
          </span>
        )
    }
  }

  return (
    <div
      onClick={onClick}
      className="card cursor-pointer hover:shadow-lg transition-all duration-200"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-soft-900 mb-1">
            {challenge.name}
          </h3>
          <p className="text-sm text-soft-600 mb-2">
            {challenge.description}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="text-sm text-soft-600">
            {challenge.duration} дней
          </div>
          <div className="flex items-center gap-0.5">
            {Array.from({ length: challenge.difficulty }).map((_, i) => (
              <Icon key={i} name="star" size={14} className="text-primary-400" />
            ))}
          </div>
        </div>
        {getStatusBadge()}
      </div>
    </div>
  )
}

export default ChallengeCard
