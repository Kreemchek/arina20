import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useForm } from 'react-hook-form'
import { startChallenge } from '../store/slices/challengeSlice'
import { getChallengeById } from '../data/challenges'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../components/Icon'

const ChallengeOnboardingPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [step, setStep] = useState(0) // 0 = welcome, 1-5 = questions, 6 = confirmation

  const challenge = getChallengeById(id)
  const { register, handleSubmit, watch } = useForm()

  if (!challenge) {
    return (
      <div className="p-6">
        <p>Челлендж не найден</p>
        <button onClick={() => navigate('/challenges')} className="btn-primary mt-4">
          Вернуться
        </button>
      </div>
    )
  }

  const questions = [
    {
      key: 'workStatus',
      question: 'Как проходит твой день?',
      options: [
        { value: 'full-time', label: 'Работаю полный день' },
        { value: 'study', label: 'Учусь' },
        { value: 'home', label: 'Дома (домохозяйка, в декрете)' },
        { value: 'combined', label: 'Комбинирую работу и учебу' },
        { value: 'other', label: 'Другое' },
      ],
    },
    {
      key: 'scheduleType',
      question: 'Какой у тебя обычно график?',
      options: [
        { value: 'stable', label: 'Стабильный (одно и то же время каждый день)' },
        { value: 'flexible', label: 'Гибкий (меняется день ото дня)' },
        { value: 'night', label: 'Ночные смены' },
        { value: 'mixed', label: 'Смешанный' },
      ],
    },
    {
      key: 'usualBedtime',
      question: 'Во сколько ты обычно ложишься спать?',
      options: [
        { value: '22:00', label: '22:00' },
        { value: '23:00', label: '23:00' },
        { value: '00:00', label: '00:00' },
        { value: '01:00+', label: '01:00 и позже' },
        { value: 'varies', label: 'По-разному' },
      ],
    },
    {
      key: 'desiredBedtime',
      question: 'Во сколько ты хотела бы ложиться спать?',
      options: [
        { value: '22:00', label: '22:00' },
        { value: '23:00', label: '23:00' },
        { value: '00:00', label: '00:00' },
        { value: '01:00+', label: '01:00 и позже' },
        { value: 'same', label: 'Меня всё устраивает' },
      ],
    },
    {
      key: 'energyLevel',
      question: 'Как ты себя чувствуешь сейчас?',
      options: [
        { value: '1', label: '1 - Очень устала, нужен отдых' },
        { value: '2', label: '2 - Устала, но могу что-то делать' },
        { value: '3', label: '3 - Нормально, обычное состояние' },
        { value: '4', label: '4 - Хорошо, есть энергия' },
        { value: '5', label: '5 - Отлично, полна сил' },
      ],
    },
  ]

  const onSubmit = (data) => {
    const personalization = {
      workStatus: data.workStatus,
      scheduleType: data.scheduleType,
      usualBedtime: data.usualBedtime,
      desiredBedtime: data.desiredBedtime,
      energyLevel: parseInt(data.energyLevel) || 3,
    }

    dispatch(startChallenge({ challengeId: id, personalization }))
    navigate('/')
  }

  const handleNext = () => {
    if (step === 0) {
      setStep(1)
    } else if (step < questions.length) {
      setStep(step + 1)
    } else {
      handleSubmit(onSubmit)()
    }
  }

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1)
    } else {
      navigate(`/challenges/${id}`)
    }
  }

  const currentQuestion = questions[step - 1]
  const progress = step === 0 ? 0 : (step / (questions.length + 1)) * 100

  return (
    <div className="p-6 min-h-screen">
      {/* Progress Bar */}
      {step > 0 && (
        <div className="mb-6">
          <div className="w-full bg-soft-200 rounded-full h-2">
            <motion.div
              className="bg-primary-500 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <div className="text-sm text-soft-500 mt-2 text-center">
            Вопрос {step} из {questions.length}
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="card text-center"
          >
            <div className="flex justify-center mb-4">
              <Icon name="plant" size={64} className="text-primary-400" />
            </div>
            <h1 className="text-2xl font-semibold text-soft-900 mb-4">
              Добро пожаловать в "{challenge.name}"
            </h1>
            <p className="text-soft-600 mb-6 leading-relaxed">
              Это путешествие, а не испытание. Мы адаптируем челлендж под твой ритм жизни, чтобы он был комфортным и поддерживающим.
            </p>
            <p className="text-soft-500 text-sm mb-6">
              Ответь на несколько вопросов, чтобы мы могли предложить тебе наиболее подходящие практики.
            </p>
            <button onClick={handleNext} className="btn-primary w-full">
              Начать
            </button>
            <button onClick={handleBack} className="btn-secondary w-full mt-3">
              Назад
            </button>
          </motion.div>
        ) : step <= questions.length ? (
          <motion.div
            key={`question-${step}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="card"
          >
            <h2 className="text-xl font-semibold text-soft-900 mb-6">
              {currentQuestion.question}
            </h2>
            <form onSubmit={handleSubmit(handleNext)}>
              <div className="space-y-3 mb-6">
                {currentQuestion.options.map((option) => (
                  <label
                    key={option.value}
                    className="flex items-center p-4 bg-soft-50 rounded-xl border-2 border-transparent hover:border-primary-300 cursor-pointer transition-colors"
                  >
                    <input
                      type="radio"
                      {...register(currentQuestion.key, { required: true })}
                      value={option.value}
                      className="mr-3 w-5 h-5 text-primary-500"
                    />
                    <span className="text-soft-700">{option.label}</span>
                  </label>
                ))}
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleBack}
                  className="btn-secondary flex-1"
                >
                  Назад
                </button>
                <button
                  type="submit"
                  className="btn-primary flex-1"
                >
                  {step === questions.length ? 'Завершить' : 'Далее'}
                </button>
              </div>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="confirmation"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="card text-center"
          >
            <div className="flex justify-center mb-4">
              <Icon name="sparkle" size={64} className="text-primary-400" />
            </div>
            <h2 className="text-xl font-semibold text-soft-900 mb-4">
              Твой челлендж адаптирован под твой ритм
            </h2>
            <p className="text-soft-600 mb-6">
              Всё готово! Ты можешь начать свой путь заботы о себе.
            </p>
            <button onClick={handleSubmit(onSubmit)} className="btn-primary w-full">
              Начать челлендж
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ChallengeOnboardingPage
