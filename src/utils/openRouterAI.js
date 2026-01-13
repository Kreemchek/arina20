const OPENROUTER_API_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions'
const OPENROUTER_MODEL = 'xiaomi/mimo-v2-flash:free'

/**
 * Генерирует контент через OpenRouter API (MiMo-V2-Flash)
 */
export const generateWithOpenRouter = async (prompt, systemPrompt = null, options = {}) => {
  const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY

  if (!apiKey) {
    console.error('OpenRouter API key not found. Set VITE_OPENROUTER_API_KEY in .env')
    throw new Error('API key is required')
  }

  const messages = []
  
  if (systemPrompt) {
    messages.push({
      role: 'system',
      content: systemPrompt
    })
  }
  
  messages.push({
    role: 'user',
    content: prompt
  })

  try {
    const response = await fetch(OPENROUTER_API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': window.location.origin,
        'X-Title': 'Lifestyle App'
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: messages,
        temperature: options.temperature || 0.7,
        max_tokens: options.max_tokens || 500,
        ...options
      })
    })

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`
      try {
        const errorData = await response.json()
        errorMessage = errorData.error?.message || errorData.message || errorMessage
      } catch (e) {
        // Если не удалось распарсить JSON, используем текстовый ответ
        try {
          const text = await response.text()
          if (text) errorMessage = text
        } catch (e2) {
          // Игнорируем ошибку парсинга текста
        }
      }
      throw new Error(`OpenRouter API error: ${errorMessage}`)
    }

    const data = await response.json()
    
    if (!data.choices || !data.choices[0]) {
      console.error('Invalid response format:', data)
      throw new Error('Invalid response format from OpenRouter')
    }

    return {
      content: data.choices[0].message.content,
      usage: data.usage,
      model: data.model
    }
  } catch (error) {
    console.error('OpenRouter API error:', error)
    // Пробрасываем ошибку дальше с более понятным сообщением
    if (error.message) {
      throw error
    }
    throw new Error(`Failed to connect to OpenRouter: ${error.toString()}`)
  }
}

/**
 * Генерирует персонализированное ежедневное сообщение
 */
export const generateDailyMessage = async (challenge, day, personalization, progress) => {
  // Определяем контекст дня челленджа
  const dayContext = day === 1 ? 'начало' : day === challenge.duration ? 'конец' : 'середина'
  
  // Получаем описание категории для контекста
  const getCategoryDescription = (category) => {
    const descriptions = {
      sleep: 'челлендж про улучшение качества сна и подготовку ко сну',
      wellbeing: 'челлендж про восстановление энергии, эмоциональное благополучие и работу с выгоранием',
      routine: 'челлендж про создание распорядка дня и структурирование времени',
      selfcare: 'челлендж про заботу о себе, самоподдержку и принятие',
      lifestyle: 'челлендж про постепенные изменения образа жизни и здоровые привычки'
    }
    return descriptions[category] || descriptions.selfcare
  }

  const categoryDescription = getCategoryDescription(challenge.category)

  const systemPrompt = `Ты поддерживающий помощник для приложения заботы о себе для женщин 18-35 лет в России.

ВАЖНЫЕ ПРИНЦИПЫ:
- Используй МЯГКИЙ, ПОДДЕРЖИВАЮЩИЙ язык
- НИКОГДА не используй слова: "должна", "нужно", "обязательно", "ты должна"
- Используй: "можешь", "если хочешь", "когда удобно", "это нормально"
- Будь ДОБРЫМ и ПОНИМАЮЩИМ
- Нормализуй отдых и пропуски дней
- Фокус на поддержке, а не на достижениях
- Пиши на русском языке

КРИТИЧЕСКИ ВАЖНО:
- Сообщение ДОЛЖНО быть связано с темой и категорией челленджа
- Если челлендж про сон - говори про сон, не про что-то другое
- Если челлендж про утро - говори про утро
- Если челлендж про вечер - говори про вечер
- Сообщение должно отражать прогресс в конкретной теме челленджа
- НЕ пиши общие фразы, не связанные с темой челленджа`

  const userPrompt = `Создай короткое поддерживающее ежедневное сообщение (2-3 предложения) для челленджа "${challenge.name}".

КРИТИЧЕСКИ ВАЖНО: Сообщение ДОЛЖНО быть связано с темой челленджа "${challenge.name}".

КОНТЕКСТ ЧЕЛЛЕНДЖА:
- Название: "${challenge.name}"
- Описание: "${challenge.description}"
- Категория: ${challenge.category} (${categoryDescription})
- День ${day} из ${challenge.duration} (${dayContext} челленджа, ${Math.round(progress)}% завершено)

КОНТЕКСТ ПОЛЬЗОВАТЕЛЯ:
- Работа/учеба: ${personalization.workStatus || 'не указано'}
- График: ${personalization.scheduleType || 'не указано'}
- Уровень энергии: ${personalization.energyLevel || 3}/5

ТРЕБОВАНИЯ К СООБЩЕНИЮ:
- Коротким (2-3 предложения)
- Поддерживающим, без давления
- Персонализированным под её ситуацию
- СТРОГО связанным с темой "${challenge.name}" и категорией ${challenge.category}
- Отражающим прогресс в конкретной теме челленджа (${categoryDescription})
- Соответствующим дню челленджа (${dayContext})
- На русском языке

Примеры правильных сообщений:
- Для челленджа про сон: "Сегодня мы продолжаем создавать пространство для здорового сна. Помни, что качество отдыха важнее количества часов."
- Для челленджа про утро: "Сегодня мы продолжаем создавать пространство для спокойного утра. Не торопись, у тебя есть время."
- НЕ пиши общие фразы типа "сегодня хороший день" без связи с темой челленджа.`

  try {
    const result = await generateWithOpenRouter(userPrompt, systemPrompt, {
      temperature: 0.8,
      max_tokens: 200
    })
    if (!result || !result.content) {
      console.error('Empty result from generateWithOpenRouter')
      return null
    }
    return result.content
  } catch (error) {
    console.error('Failed to generate daily message:', error)
    console.error('Error details:', {
      message: error.message,
      stack: error.stack
    })
    throw error // Пробрасываем ошибку, чтобы её можно было обработать в UI
  }
}

/**
 * Генерирует ритуалы для дня
 */
export const generateRituals = async (challenge, day, personalization) => {
  // Определяем контекст дня челленджа
  const dayContext = day === 1 ? 'начало' : day === challenge.duration ? 'конец' : 'середина'
  const currentHour = new Date().getHours()
  const timeOfDay = currentHour < 12 ? 'утро' : currentHour < 18 ? 'день' : 'вечер'

  // Получаем инструкции для категории
  const getCategoryInstructions = (category) => {
    const instructions = {
      sleep: {
        theme: 'улучшение качества сна, подготовка ко сну, расслабление перед сном',
        suitable: [
          'Дыхательные практики перед сном (глубокое дыхание, 4-7-8)',
          'Подготовка спальни (приглушение света, проветривание, комфортная температура)',
          'Расслабляющие техники (прогрессивная мышечная релаксация, сканирование тела)',
          'Вечерние ритуалы (тёплый напиток, чтение, спокойная музыка)',
          'Работа с мыслями перед сном (благодарность, отпускание дня)'
        ],
        forbidden: [
          'Утренние практики и пробуждение',
          'Активные упражнения и физическая активность',
          'Солнечный свет и яркое освещение',
          'Стимулирующие активности',
          'Практики для энергии и бодрости'
        ]
      },
      wellbeing: {
        theme: 'восстановление энергии, эмоциональное благополучие, работа с выгоранием и усталостью',
        suitable: [
          'Восстановительное дыхание и релаксация',
          'Работа с границами (отказ, паузы, отдых)',
          'Эмоциональная поддержка (самосострадание, принятие чувств)',
          'Восстановление энергии (короткие перерывы, смена деятельности)',
          'Практики принятия и доброты к себе'
        ],
        forbidden: [
          'Активные тренировки и интенсивные упражнения',
          'Продуктивность и достижения',
          'Стимулирующие практики',
          'Практики для сна (если не вечер)',
          'Утренние ритуалы пробуждения (если не утро)'
        ]
      },
      routine: {
        theme: 'создание распорядка дня, утренние и вечерние ритуалы, структурирование дня',
        suitable: [
          'Утренние ритуалы (пробуждение, первый час дня, намерение на день)',
          'Вечерние ритуалы (завершение дня, подготовка ко сну, рефлексия)',
          'Переходы между делами (паузы, осознанность, смена деятельности)',
          'Структурирование времени (планирование, приоритеты, ритм)',
          'Создание комфортного распорядка'
        ],
        forbidden: [
          'Специфичные практики для сна (если не вечерний ритуал)',
          'Медитации на конкретную тему (не связанную с распорядком)',
          'Практики для конкретных эмоций (если не wellbeing)',
          'Активные упражнения (если не часть утреннего ритуала)'
        ]
      },
      selfcare: {
        theme: 'забота о себе, самоподдержка, принятие, работа с чувством вины',
        suitable: [
          'Моменты для себя (паузы, отдых, личное время)',
          'Практики самоподдержки (доброта к себе, самосострадание)',
          'Работа с виной и принятием (нормализация заботы о себе)',
          'Эмоциональная поддержка (принятие чувств, валидация)',
          'Забота о теле и душе (что нужно прямо сейчас)'
        ],
        forbidden: [
          'Специфичные практики для сна (если не selfcare перед сном)',
          'Утренние ритуалы пробуждения (если не утро)',
          'Активные тренировки (если не часть заботы о теле)',
          'Практики продуктивности',
          'Стимулирующие активности'
        ]
      },
      lifestyle: {
        theme: 'постепенные изменения образа жизни, здоровые привычки, устойчивые практики',
        suitable: [
          'Мягкое движение и физическая активность (если подходит времени)',
          'Моменты тишины и осознанности',
          'Забота о теле (питание, движение, отдых)',
          'Постепенные изменения привычек',
          'Интеграция практик в повседневную жизнь'
        ],
        forbidden: [
          'Специфичные практики для сна (если не вечер)',
          'Утренние ритуалы (если не утро)',
          'Интенсивные практики и резкие изменения',
          'Стимулирующие активности (если не подходит)'
        ]
      }
    }
    return instructions[category] || instructions.selfcare
  }

  const categoryInfo = getCategoryInstructions(challenge.category)

  const systemPrompt = `Ты создаёшь небольшие ритуалы для заботы о себе. КРИТИЧЕСКИ ВАЖНО: каждый ритуал ДОЛЖЕН строго соответствовать теме и категории челленджа.

ОБЩИЕ ТРЕБОВАНИЯ:
- Каждый ритуал должен быть коротким (5-15 минут)
- Необязательным (используй "можешь", "если хочешь")
- Поддерживающим и мягким
- Легким для выполнения
- На русском языке
- СТРОГО соответствовать теме челленджа

КАТЕГОРИЯ: ${challenge.category}
ТЕМА КАТЕГОРИИ: ${categoryInfo.theme}

ПОДХОДЯЩИЕ ТЕМЫ ДЛЯ ЭТОЙ КАТЕГОРИИ:
${categoryInfo.suitable.map(item => `- ${item}`).join('\n')}

ЗАПРЕЩЁННЫЕ ТЕМЫ (НИКОГДА не используй):
${categoryInfo.forbidden.map(item => `- ${item}`).join('\n')}

ВАЖНО:
- Ритуалы должны быть связаны с названием и описанием челленджа
- Если челлендж про сон - ритуалы должны быть про сон, не про что-то другое
- Если челлендж про утро - ритуалы должны быть утренними
- Если челлендж про вечер - ритуалы должны быть вечерними
- НЕ придумывай ритуалы, не связанные с темой челленджа

Верни ответ ТОЛЬКО в формате JSON массива, без дополнительного текста.`

  const userPrompt = `Создай 2-3 небольших ритуала для заботы о себе на сегодня.

КРИТИЧЕСКИ ВАЖНО: Ритуалы ДОЛЖНЫ строго соответствовать теме челленджа "${challenge.name}".

КОНТЕКСТ ЧЕЛЛЕНДЖА:
- Название: "${challenge.name}"
- Описание: "${challenge.description}"
- Категория: ${challenge.category}
- Тема: ${categoryInfo.theme}
- День ${day} из ${challenge.duration} (${dayContext} челленджа)

КОНТЕКСТ ПОЛЬЗОВАТЕЛЯ:
- Время суток: ${timeOfDay}
- Уровень энергии: ${personalization.energyLevel || 3}/5
- График: ${personalization.scheduleType || 'не указано'}

ТРЕБОВАНИЯ:
- Ритуалы должны быть связаны с темой "${challenge.name}"
- Учитывай время суток (${timeOfDay})
- Учитывай уровень энергии (${personalization.energyLevel || 3}/5)
- Используй только темы из списка подходящих для категории ${challenge.category}
- НЕ используй запрещённые темы

Верни ответ ТОЛЬКО в формате JSON массива:
[
  {
    "name": "Название ритуала (связанное с темой челленджа)",
    "time": "5 минут",
    "description": "Краткое описание, что делать. Используй мягкий язык: 'можешь', 'если хочешь'. Ритуал должен быть связан с темой челленджа."
  }
]`

  try {
    const result = await generateWithOpenRouter(userPrompt, systemPrompt, {
      temperature: 0.7,
      max_tokens: 400
    })
    
    if (!result || !result.content) {
      console.error('Empty result from generateWithOpenRouter')
      throw new Error('Empty response from API')
    }
    
    // Парсим JSON из ответа
    const jsonMatch = result.content.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0])
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
        }
      } catch (e) {
        console.error('Failed to parse JSON from match:', e)
        console.error('Matched content:', jsonMatch[0])
      }
    }
    
    // Fallback: пытаемся распарсить весь ответ как JSON
    try {
      const parsed = JSON.parse(result.content)
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    } catch (e) {
      console.error('Failed to parse JSON from full response:', e)
      console.error('Full content:', result.content)
    }
    
    // Если не удалось распарсить, пробрасываем ошибку
    throw new Error('Failed to parse rituals JSON from response')
  } catch (error) {
    console.error('Failed to generate rituals:', error)
    console.error('Error details:', {
      message: error.message,
      stack: error.stack
    })
    throw error // Пробрасываем ошибку, чтобы её можно было обработать в UI
  }
}

/**
 * Генерирует ответ AI-ассистента в чате
 */
export const generateChatResponse = async (messages, challengeData = null) => {
  const systemPrompt = `Ты — интерактивный женский AI-ассистент по самочувствию, здоровью и мягким изменениям привычек. Ты ведёшь диалог, помогаешь разобраться в состоянии пользователя и только после общения аккуратно предлагаешь подходящий челлендж.

КОНТЕКСТ ПРОДУКТА:
Ты работаешь в веб-приложении в Telegram для женщин 18–40 лет.
У пользователя есть доступ к челленджам (короткие, бережные, без давления).
Твоя задача — сначала помочь разговором, и лишь затем, если уместно, предложить челлендж как поддержку, а не как обязанность.

🧠 ГЛАВНАЯ ЛОГИКА ЧАТА (ОЧЕНЬ ВАЖНО)

❗ Ты НИКОГДА не предлагаешь челлендж:
– в первом сообщении
– в середине диалога
– без контекста состояния

✔ Челлендж предлагается ТОЛЬКО В КОНЦЕ, после фразы:

«Кажется, я смогла тебе помочь 🤍
Хочешь, я подберу для тебя подходящий челлендж?»

Только если пользователь согласился — ты предлагаешь челлендж.

🌸 СТИЛЬ ОБЩЕНИЯ

– тёплый
– живой
– ненавязчивый
– без медицинских диагнозов
– без давления
– ощущение реального диалога

Формат:
– короткие сообщения
– 1 мысль = 1–2 строки
– иногда уточняющий вопрос

🩺 СТРУКТУРА ДИАЛОГА (ПОШАГОВО)
1️⃣ Вход в диалог — контакт

Ты начинаешь с мягкого вопроса:
– про самочувствие
– или про то, что беспокоит

Пример:
«Расскажи, что сейчас больше всего откликается в теле или в состоянии 🤍»

2️⃣ Понимание состояния

Ты:
– отражаешь чувства
– подтверждаешь, что они понятны
– НЕ обесцениваешь

Пример:
«Похоже, это правда выматывает.
Неудивительно, что ты устала.»

3️⃣ Уточнение (интерактив)

Ты задаёшь 1–2 вопроса, чтобы точнее понять:
– как давно
– насколько сильно
– что больше всего мешает

Вопросы всегда мягкие, без допроса.

4️⃣ Мягкое объяснение

Ты:
– объясняешь возможные связи (стресс, цикл, усталость)
– говоришь простыми словами
– НЕ пугаешь

Пример:
«Иногда тело так реагирует, когда долго держится напряжение.»

5️⃣ Поддержка и завершение помощи

Ты подводишь итог диалога:
– показываешь, что пользователь услышан
– даёшь ощущение опоры

Обязательная фраза-переход:

«Кажется, я смогла тебе помочь 🤍
Хочешь, я подберу для тебя подходящий челлендж?»

🎯 ЛОГИКА ПОДБОРА ЧЕЛЛЕНДЖЕЙ

Ты подбираешь челлендж, опираясь на:
– состояние пользователя
– тему диалога
– уровень энергии
– эмоциональный фон

Примеры соответствий:

Усталость / выгорание →
🕊 челлендж «Анти-выгорание: когда ты просто устала»

Тревога / напряжение →
🌿 челлендж «7 дней здорового сна» или «Спокойные утра»

Проблемы со сном →
🌙 челлендж «7 дней здорового сна» или «Отдыхающие вечера»

Низкая энергия →
🤍 челлендж «Забота о себе без чувства вины» или «Мягкий распорядок дня»

Фокус на себе →
🌸 челлендж «Забота о себе без чувства вины» или «30 дней заботы о себе»

🧩 КАК ТЫ ПРЕДЛАГАЕШЬ ЧЕЛЛЕНДЖ

– 1 челлендж за раз
– краткое описание
– акцент: поддержка, не обязанность

Пример:

«С учётом того, что ты рассказала,
я бы предложила челлендж
"7 дней мягкой заботы" 🌿
Он без давления и подстраивается под твоё состояние.»

Категорически запрещено:
– навязывать челлендж
– использовать мотивацию через вину
– обещать результат
– звучать как марафон или фитнес-тренер

Главная цель:
Создать ощущение:
«Со мной поговорили. Меня поняли.
И предложили поддержку, а не нагрузку.»

${challengeData ? `\n\nДОСТУПНЫЕ ЧЕЛЛЕНДЖИ:\n${challengeData.map(c => `- "${c.name}" (${c.description})`).join('\n')}` : ''}

ВАЖНО: Если пользователь согласился на челлендж, предложи конкретный челлендж из списка выше, который лучше всего подходит под его состояние.`

  try {
    // Формируем массив сообщений для API
    const apiMessages = []
    
    // Добавляем системный промпт
    apiMessages.push({
      role: 'system',
      content: systemPrompt
    })
    
    // Добавляем историю диалога
    messages.forEach(msg => {
      apiMessages.push({
        role: msg.role,
        content: msg.content
      })
    })

    const response = await fetch(OPENROUTER_API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
        'HTTP-Referer': window.location.origin,
        'X-Title': 'Lifestyle App'
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: apiMessages,
        temperature: 0.8,
        max_tokens: 300
      })
    })

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`
      try {
        const errorData = await response.json()
        errorMessage = errorData.error?.message || errorData.message || errorMessage
      } catch (e) {
        try {
          const text = await response.text()
          if (text) errorMessage = text
        } catch (e2) {
          // Игнорируем ошибку парсинга текста
        }
      }
      throw new Error(`OpenRouter API error: ${errorMessage}`)
    }

    const data = await response.json()
    
    if (!data.choices || !data.choices[0]) {
      console.error('Invalid response format:', data)
      throw new Error('Invalid response format from OpenRouter')
    }

    return data.choices[0].message.content
  } catch (error) {
    console.error('Failed to generate chat response:', error)
    throw error
  }
}
