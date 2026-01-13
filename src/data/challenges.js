// All challenges data in Russian
export const CHALLENGES = [
  {
    id: 'healthy-sleep-7',
    name: '7 дней здорового сна',
    description: 'Нежные практики для улучшения качества сна',
    duration: 7,
    difficulty: 2,
    category: 'sleep'
  },
  {
    id: 'anti-burnout-14',
    name: 'Анти-выгорание: когда ты просто устала',
    description: 'Восстановление энергии и баланса в жизни',
    duration: 14,
    difficulty: 3,
    category: 'wellbeing'
  },
  {
    id: 'gentle-routine-14',
    name: 'Мягкий распорядок дня',
    description: 'Постепенное создание комфортного ритма',
    duration: 14,
    difficulty: 3,
    category: 'routine'
  },
  {
    id: 'self-care-no-guilt-7',
    name: 'Забота о себе без чувства вины',
    description: 'Практики самоподдержки и принятия',
    duration: 7,
    difficulty: 1,
    category: 'selfcare'
  },
  {
    id: 'calm-mornings-7',
    name: 'Спокойные утра',
    description: 'Нежный старт дня без спешки',
    duration: 7,
    difficulty: 2,
    category: 'routine'
  },
  {
    id: 'restful-evenings-7',
    name: 'Отдыхающие вечера',
    description: 'Ритуалы для спокойного завершения дня',
    duration: 7,
    difficulty: 2,
    category: 'routine'
  },
  {
    id: 'quiet-healthy-lifestyle-14',
    name: 'Тихий здоровый образ жизни',
    description: 'Постепенные изменения без стресса',
    duration: 14,
    difficulty: 3,
    category: 'lifestyle'
  },
  {
    id: 'no-self-criticism-30',
    name: 'Месяц без самокритики',
    description: 'Практики принятия и доброты к себе',
    duration: 30,
    difficulty: 4,
    category: 'wellbeing'
  },
  {
    id: 'living-normally-14',
    name: 'Я живу нормально',
    description: 'Принятие своего ритма и возможностей',
    duration: 14,
    difficulty: 2,
    category: 'selfcare'
  },
  {
    id: 'self-care-30',
    name: '30 дней заботы о себе',
    description: 'Месяц нежных практик самоподдержки',
    duration: 30,
    difficulty: 4,
    category: 'selfcare'
  }
]

// Helper function to get difficulty stars (returns component-friendly format)
export const getDifficultyStars = (difficulty) => {
  return difficulty // Return number, component will render stars
}

// Helper function to get challenge by ID
export const getChallengeById = (id) => {
  return CHALLENGES.find(challenge => challenge.id === id)
}

// Импорты для AI (динамические, чтобы не ломать при отсутствии API ключа)
let aiUtils = null
let aiCache = null

const loadAIUtils = async () => {
  if (aiUtils && aiCache) return { aiUtils, aiCache }
  
  try {
    aiUtils = await import('../utils/openRouterAI')
    aiCache = await import('../utils/aiCache')
    return { aiUtils, aiCache }
  } catch (e) {
    console.warn('AI utils not available:', e)
    return null
  }
}

// Проверка, включен ли AI
const isAIEnabled = () => {
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY
  if (!apiKey) return false
  
  const aiSetting = localStorage.getItem('ai_enabled')
  return aiSetting !== 'false' // По умолчанию включен, если есть ключ
}

// Функция для генерации ритуалов (используется в синхронной версии)
const generateRituals = (challengeId, day, personalization) => {
  const baseRituals = {
    'healthy-sleep-7': [
      { name: 'Вечернее дыхание', time: '5 минут', description: 'Сделай три глубоких вдоха перед сном. Не торопись, почувствуй, как тело расслабляется.' },
      { name: 'Подготовка пространства', time: '10 минут', description: 'Создай комфортную атмосферу в комнате. Приглуши свет, если хочешь.' },
      { name: 'Благодарность', time: '3 минуты', description: 'Подумай о трёх вещах, за которые ты благодарна сегодня. Или просто отдохни.' }
    ],
    'calm-mornings-7': [
      { name: 'Утреннее дыхание', time: '5 минут', description: 'Найди удобное место. Сделай три глубоких вдоха, не торопясь. Почувствуй, как тело просыпается.' },
      { name: 'Медленный старт', time: '10 минут', description: 'Начни день без спешки. Выпей воды, если хочешь. Никуда не торопись.' },
      { name: 'Намерение на день', time: '3 минуты', description: 'Подумай, как ты хочешь себя чувствовать сегодня. Или просто отдохни.' }
    ],
    'self-care-no-guilt-7': [
      { name: 'Момент для себя', time: '10 минут', description: 'Сделай что-то просто для себя. Без оправданий, без вины.' },
      { name: 'Доброта к себе', time: '5 минут', description: 'Подумай о том, что ты заслуживаешь заботы. Это не эгоизм.' },
      { name: 'Отдых без вины', time: '15 минут', description: 'Позволь себе отдохнуть. Ты не должна быть продуктивной.' }
    ],
    'anti-burnout-14': [
      { name: 'Восстановительное дыхание', time: '5 минут', description: 'Сделай несколько глубоких вдохов. Позволь телу расслабиться.' },
      { name: 'Границы', time: '3 минуты', description: 'Подумай, от чего ты можешь отказаться сегодня. Можно сказать "нет".' },
      { name: 'Отдых', time: '20 минут', description: 'Позволь себе просто быть. Не нужно ничего делать.' },
      { name: 'Самосострадание', time: '5 минут', description: 'Напомни себе: усталость - это нормально. Ты делаешь достаточно.' }
    ],
    'gentle-routine-14': [
      { name: 'Утренний ритуал', time: '10 минут', description: 'Создай небольшой утренний ритуал. Что помогает тебе начать день?' },
      { name: 'Переходы', time: '5 минут', description: 'Обрати внимание на переходы между делами. Можно сделать паузу.' },
      { name: 'Вечерний ритуал', time: '10 минут', description: 'Как ты хочешь завершить день? Создай свой вечерний ритуал.' }
    ],
    'restful-evenings-7': [
      { name: 'Замедление', time: '10 минут', description: 'Начни замедлять темп вечера. Не торопись.' },
      { name: 'Вечернее дыхание', time: '5 минут', description: 'Сделай несколько глубоких вдохов. Позволь телу расслабиться.' },
      { name: 'Благодарность', time: '3 минуты', description: 'Подумай о хорошем, что было сегодня. Или просто отдохни.' }
    ],
    'quiet-healthy-lifestyle-14': [
      { name: 'Мягкое движение', time: '10 минут', description: 'Нежное движение, если хочешь. Или просто растяжка.' },
      { name: 'Момент тишины', time: '5 минут', description: 'Найди несколько минут тишины. Просто будь.' },
      { name: 'Забота о теле', time: '10 минут', description: 'Что нужно твоему телу сегодня? Прислушайся к нему.' }
    ],
    'no-self-criticism-30': [
      { name: 'Доброта к себе', time: '5 минут', description: 'Подумай о себе с добротой. Ты делаешь достаточно.' },
      { name: 'Замена критики', time: '3 минуты', description: 'Если заметишь самокритику, замени её на поддержку.' },
      { name: 'Самосострадание', time: '5 минут', description: 'Относись к себе так, как к близкому другу.' }
    ],
    'living-normally-14': [
      { name: 'Принятие ритма', time: '5 минут', description: 'Помни: твой ритм - это нормально. Не сравнивай себя с другими.' },
      { name: 'Достаточность', time: '3 минуты', description: 'Ты делаешь достаточно. Этого хватает.' },
      { name: 'Нормальность', time: '5 минут', description: 'Ты живёшь нормально. Всё в порядке.' }
    ],
    'self-care-30': [
      { name: 'Момент для себя', time: '10 минут', description: 'Найди время для себя. Что тебе нужно сегодня?' },
      { name: 'Забота о теле', time: '10 минут', description: 'Позаботься о своём теле. Что ему нужно?' },
      { name: 'Эмоциональная поддержка', time: '5 минут', description: 'Как ты себя чувствуешь? Что тебе нужно?' },
      { name: 'Отдых', time: '15 минут', description: 'Позволь себе отдохнуть. Это тоже забота о себе.' }
    ]
  }

  const defaultRituals = [
    { name: 'Момент для себя', time: '5 минут', description: 'Найди несколько минут для себя. Делай то, что чувствуешь.' },
    { name: 'Дыхательная практика', time: '5 минут', description: 'Сделай несколько глубоких вдохов. Не торопись.' },
    { name: 'Благодарность', time: '3 минуты', description: 'Подумай о чём-то хорошем. Или просто отдохни.' }
  ]

  const rituals = baseRituals[challengeId] || defaultRituals

  // Adapt based on personalization
  if (personalization.energyLevel <= 2) {
    return rituals.slice(0, 2) // Fewer rituals for low energy
  }

  // Return 2-4 rituals based on challenge
  return rituals.slice(0, Math.min(rituals.length, 4))
}

// Синхронная версия для fallback (сохраняем оригинальную логику)
const generateDailyContentSync = (challengeId, day, personalization = {}) => {
  const challenge = getChallengeById(challengeId)
  if (!challenge) return null

  // Base daily messages for all challenges
  const allMessages = [
    'Сегодня мы продолжаем наш путь. Помни, что ты делаешь достаточно.',
    'Каждый день - это возможность позаботиться о себе. Делай то, что можешь.',
    'Твой ритм - это нормально. Не сравнивай себя с другими.',
    'Сегодня мы фокусируемся на заботе о себе. Что тебе нужно?',
    'Помни, что можно пропустить день. Это нормально.',
    'Мы приближаемся к концу. Как ты себя чувствуешь?',
    'Ты делаешь важную работу. Продолжай в своём ритме.',
    'Сегодня - новый день. Делай то, что чувствуешь.',
    'Помни о том, что забота о себе - это не эгоизм.',
    'Ты заслуживаешь отдыха и поддержки.',
    'Каждый маленький шаг имеет значение.',
    'Сегодня можно просто быть. Этого достаточно.',
    'Твой путь уникален. Не сравнивай себя с другими.',
    'Отдых - это тоже работа над собой.',
  ]

  // Challenge-specific messages
  const challengeMessages = {
    'healthy-sleep-7': [
      'Сегодня мы начинаем создавать пространство для здорового сна. Помни, что качество отдыха важнее количества часов.',
      'Каждый вечер - это возможность позаботиться о себе. Не торопись, делай то, что чувствуешь.',
      'Сон - это не обязанность, а подарок себе. Позволь себе отдохнуть.',
      'Сегодня мы фокусируемся на спокойствии перед сном. Что помогает тебе расслабиться?',
      'Помни, что идеального режима не существует. Твой ритм - это нормально.',
      'Мы приближаемся к концу недели. Как ты себя чувствуешь?',
      'Последний день челленджа. Ты сделала важные шаги к лучшему сну.'
    ],
    'calm-mornings-7': [
      'Сегодня мы начинаем создавать пространство для спокойного утра. Не торопись, у тебя есть время.',
      'Утро - это возможность начать день с заботы о себе. Что тебе нужно сегодня?',
      'Помни, что не обязательно делать всё идеально. Маленькие шаги имеют значение.',
      'Сегодня мы продолжаем создавать пространство для спокойного начала дня. Твой ритм - это нормально.',
      'Каждое утро уникально. Делай то, что чувствуешь в этот момент.',
      'Мы приближаемся к концу недели. Как изменились твои утра?',
      'Последний день челленджа. Ты создала пространство для спокойных утр.'
    ],
    'self-care-no-guilt-7': [
      'Сегодня мы начинаем практику заботы о себе без чувства вины. Ты заслуживаешь этого.',
      'Помни: забота о себе - это не эгоизм. Это необходимость.',
      'Сегодня можно сделать что-то просто для себя. Это нормально и правильно.',
      'Ты не должна оправдываться за то, что заботишься о себе.',
      'Каждый день можно выбирать себя. Это не эгоизм.',
      'Мы приближаемся к концу недели. Как изменилось твоё отношение к заботе о себе?',
      'Последний день. Ты научилась заботиться о себе без вины.'
    ],
    'anti-burnout-14': [
      'Сегодня мы начинаем восстановление. Усталость - это нормально.',
      'Помни: отдых - это не лень. Это необходимость.',
      'Сегодня можно делать меньше. Это достаточно.',
      'Ты не должна быть продуктивной каждый день. Отдых - это тоже работа.',
      'Сегодня фокус на восстановлении энергии. Делай то, что помогает.',
      'Помни о границах. Можно сказать "нет".',
      'Каждый день - шаг к восстановлению баланса.',
      'Сегодня можно просто быть. Этого достаточно.',
      'Отдых - это не награда за работу. Это право.',
      'Ты заслуживаешь покоя и восстановления.',
      'Мы на полпути. Как ты себя чувствуешь?',
      'Помни: восстановление требует времени. Это нормально.',
      'Сегодня можно сделать паузу. Это важно.',
      'Последний день. Ты проделала важную работу по восстановлению.'
    ],
  }

  const messages = challengeMessages[challengeId] || allMessages
  const messageIndex = Math.min(day - 1, messages.length - 1)
  const message = messages[messageIndex] || allMessages[day % allMessages.length]

  // Generate rituals based on challenge and day
  const rituals = generateRituals(challengeId, day, personalization)

  return {
    day,
    focusMessage: message,
    rituals,
    supportiveMessage: 'Ты сделала то, что могла сегодня. Это достаточно. Завтра будет новый день, и ты можешь продолжить, когда будешь готова.',
    isAIGenerated: false
  }
}

// Асинхронная версия с поддержкой AI
export const generateDailyContent = async (challengeId, day, personalization = {}) => {
  const challenge = getChallengeById(challengeId)
  if (!challenge) return null

  // Загружаем AI утилиты (если нужно)
  const loaded = await loadAIUtils()
  
  // Проверяем кэш (если модули загружены)
  if (loaded && loaded.aiCache) {
    const cacheKey = loaded.aiCache.getCacheKey(challengeId, day, personalization)
    const cached = loaded.aiCache.getCachedContent(cacheKey)
    if (cached) {
      return cached
    }
  }

  // Если AI включен, пытаемся сгенерировать через AI
  if (isAIEnabled() && loaded && loaded.aiUtils && loaded.aiCache) {
    try {
      const progress = (day / challenge.duration) * 100
      
      // Генерируем сообщение и ритуалы параллельно
      const [aiMessage, aiRituals] = await Promise.allSettled([
        loaded.aiUtils.generateDailyMessage(challenge, day, personalization, progress),
        loaded.aiUtils.generateRituals(challenge, day, personalization)
      ])

      let focusMessage = null
      let rituals = null

      // Используем AI-контент, если успешно
      if (aiMessage.status === 'fulfilled' && aiMessage.value) {
        focusMessage = aiMessage.value
      }

      if (aiRituals.status === 'fulfilled' && aiRituals.value && Array.isArray(aiRituals.value)) {
        rituals = aiRituals.value
      }

      // Если получили хотя бы что-то от AI, используем это
      if (focusMessage || rituals) {
        // Fallback на статический контент для недостающих частей
        const fallbackContent = generateDailyContentSync(challengeId, day, personalization)
        
        const result = {
          day,
          focusMessage: focusMessage || fallbackContent.focusMessage,
          rituals: rituals || fallbackContent.rituals,
          supportiveMessage: fallbackContent.supportiveMessage,
          isAIGenerated: !!(focusMessage || rituals)
        }

        // Кэшируем результат
        const cacheKey = loaded.aiCache.getCacheKey(challengeId, day, personalization)
        loaded.aiCache.setCachedContent(cacheKey, result)
        return result
      }
    } catch (error) {
      console.warn('AI generation failed, using fallback:', error)
      // Продолжаем к fallback
    }
  }

  // Fallback на статический контент
  const fallbackContent = generateDailyContentSync(challengeId, day, personalization)
  const result = {
    ...fallbackContent,
    isAIGenerated: false
  }
  
  // Кэшируем и статический контент (если модули загружены)
  if (loaded && loaded.aiCache) {
    const cacheKey = loaded.aiCache.getCacheKey(challengeId, day, personalization)
    loaded.aiCache.setCachedContent(cacheKey, result)
  }
  return result
}

// Экспортируем синхронную версию для обратной совместимости
export { generateDailyContentSync }
