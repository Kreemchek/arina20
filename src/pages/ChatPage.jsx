import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { generateChatResponse } from '../utils/openRouterAI'
import { CHALLENGES } from '../data/challenges'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../components/Icon'

const ChatPage = () => {
  const navigate = useNavigate()
  const messagesEndRef = useRef(null)
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [suggestedChallenge, setSuggestedChallenge] = useState(null)
  const [showChallengeOffer, setShowChallengeOffer] = useState(false)

  // Инициализация чата
  useEffect(() => {
    const savedMessages = localStorage.getItem('chat_messages')
    if (savedMessages) {
      try {
        const parsed = JSON.parse(savedMessages)
        if (parsed.length > 0) {
          setMessages(parsed)
          return
        }
      } catch (e) {
        console.error('Failed to parse saved messages:', e)
      }
    }
    
    // Первое сообщение от AI
    const initialMessage = {
      role: 'assistant',
      content: 'Привет! 🤍\n\nРасскажи, что сейчас больше всего откликается в теле или в состоянии?',
      timestamp: new Date().toISOString()
    }
    setMessages([initialMessage])
  }, [])

  // Сохранение сообщений
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('chat_messages', JSON.stringify(messages))
    }
  }, [messages])

  // Прокрутка к последнему сообщению
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Проверка, нужно ли предложить челлендж
  useEffect(() => {
    if (messages.length === 0) return
    
    const lastMessage = messages[messages.length - 1]
    if (lastMessage.role === 'assistant' && 
        lastMessage.content.includes('Хочешь, я подберу для тебя подходящий челлендж?')) {
      setShowChallengeOffer(true)
    } else {
      setShowChallengeOffer(false)
    }
  }, [messages])

  const handleSend = async () => {
    if (!inputValue.trim() || loading) return

    const userMessage = {
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date().toISOString()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setLoading(true)

    try {
      // Формируем историю для AI (последние 10 сообщений для контекста)
      const recentMessages = [...messages, userMessage].slice(-10)
      const chatHistory = recentMessages.map(m => ({
        role: m.role,
        content: m.content
      }))

      const response = await generateChatResponse(chatHistory, CHALLENGES)
      
      const assistantMessage = {
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString()
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Chat error:', error)
      const errorMessage = {
        role: 'assistant',
        content: 'Извини, что-то пошло не так. Можешь попробовать ещё раз? 🤍',
        timestamp: new Date().toISOString()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleChallengeOffer = async (accepted) => {
    setShowChallengeOffer(false)
    
    if (!accepted) {
      const declineMessage = {
        role: 'user',
        content: 'Нет, спасибо',
        timestamp: new Date().toISOString()
      }
      setMessages(prev => [...prev, declineMessage])
      
      try {
        const chatHistory = [...messages, declineMessage].slice(-10).map(m => ({ 
          role: m.role, 
          content: m.content 
        }))
        const response = await generateChatResponse(chatHistory, CHALLENGES)
        
        const assistantMessage = {
          role: 'assistant',
          content: response,
          timestamp: new Date().toISOString()
        }
        setMessages(prev => [...prev, assistantMessage])
      } catch (error) {
        console.error('Error handling decline:', error)
      }
      return
    }

    // Пользователь согласился
    const acceptMessage = {
      role: 'user',
      content: 'Да, хочу',
      timestamp: new Date().toISOString()
    }
    setMessages(prev => [...prev, acceptMessage])
    setLoading(true)

    try {
      // Получаем предложение челленджа от AI
      const chatHistory = [...messages, acceptMessage].slice(-10).map(m => ({
        role: m.role,
        content: m.content
      }))

      const response = await generateChatResponse(chatHistory, CHALLENGES)
      
      const assistantMessage = {
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString()
      }

      setMessages(prev => [...prev, assistantMessage])

      // Пытаемся найти упомянутый челлендж
      const mentionedChallenge = CHALLENGES.find(challenge => 
        response.includes(challenge.name)
      )

      if (mentionedChallenge) {
        setSuggestedChallenge(mentionedChallenge)
      }
    } catch (error) {
      console.error('Challenge suggestion error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStartChallenge = (challengeId) => {
    navigate(`/challenges/${challengeId}`)
  }

  const handleClearChat = () => {
    if (window.confirm('Очистить историю чата?')) {
      localStorage.removeItem('chat_messages')
      const initialMessage = {
        role: 'assistant',
        content: 'Привет! 🤍\n\nРасскажи, что сейчас больше всего откликается в теле или в состоянии?',
        timestamp: new Date().toISOString()
      }
      setMessages([initialMessage])
      setSuggestedChallenge(null)
      setShowChallengeOffer(false)
    }
  }

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 4rem)' }}>
      {/* Header */}
      <div className="bg-white border-b border-soft-200 px-4 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
            <Icon name="heart" size={20} className="text-primary-600" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-soft-900">Чат с ассистентом</h1>
            <p className="text-xs text-soft-500">Всегда здесь для тебя</p>
          </div>
        </div>
        <button
          onClick={handleClearChat}
          className="text-soft-500 hover:text-soft-700 text-sm"
        >
          Очистить
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        <AnimatePresence>
          {messages.map((message, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.role === 'user'
                    ? 'bg-primary-500 text-white'
                    : 'bg-white border border-soft-200 text-soft-900'
                }`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {message.content}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-soft-200 rounded-2xl px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-soft-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-soft-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-soft-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}

        {suggestedChallenge && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card bg-primary-50 border-primary-200"
          >
            <h3 className="font-semibold text-soft-900 mb-2">
              Предложенный челлендж
            </h3>
            <p className="text-sm text-soft-700 mb-3">
              {suggestedChallenge.name}
            </p>
            <p className="text-xs text-soft-600 mb-4">
              {suggestedChallenge.description}
            </p>
            <button
              onClick={() => handleStartChallenge(suggestedChallenge.id)}
              className="btn-primary w-full"
            >
              Начать челлендж
            </button>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Challenge Offer Buttons */}
      {showChallengeOffer && (
        <div className="px-4 py-3 bg-white border-t border-soft-200">
          <div className="flex gap-2">
            <button
              onClick={() => handleChallengeOffer(true)}
              className="btn-primary flex-1"
            >
              Да, хочу
            </button>
            <button
              onClick={() => handleChallengeOffer(false)}
              className="btn-secondary flex-1"
            >
              Нет, спасибо
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="bg-white border-t border-soft-200 px-4 py-3 flex-shrink-0">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Напиши сообщение..."
            className="flex-1 px-4 py-2 border border-soft-200 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || loading}
            className="w-10 h-10 rounded-full bg-primary-500 text-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Icon name="check" size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChatPage
