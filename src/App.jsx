import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import TodayPage from './pages/TodayPage'
import ChallengesPage from './pages/ChallengesPage'
import ProgressPage from './pages/ProgressPage'
import ProfilePage from './pages/ProfilePage'
import ChallengeDetailPage from './pages/ChallengeDetailPage'
import ChallengeOnboardingPage from './pages/ChallengeOnboardingPage'
import SubscriptionExplanationPage from './pages/SubscriptionExplanationPage'
import PaymentSuccessPage from './pages/PaymentSuccessPage'
import PaymentFailPage from './pages/PaymentFailPage'
import PaymentTestPage from './pages/PaymentTestPage'
import AITestPage from './pages/AITestPage'
import ChatPage from './pages/ChatPage'
import { initTelegramWebApp } from './utils/telegram'

function App() {
  useEffect(() => {
    // Initialize Telegram Web App
    initTelegramWebApp()
  }, [])

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<TodayPage />} />
        <Route path="/challenges" element={<ChallengesPage />} />
        <Route path="/challenges/:id" element={<ChallengeDetailPage />} />
        <Route path="/challenges/:id/onboarding" element={<ChallengeOnboardingPage />} />
        <Route path="/subscription" element={<SubscriptionExplanationPage />} />
        <Route path="/payment/success" element={<PaymentSuccessPage />} />
        <Route path="/payment/fail" element={<PaymentFailPage />} />
        <Route path="/payment-test" element={<PaymentTestPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/ai-test" element={<AITestPage />} />
      </Routes>
    </Layout>
  )
}

export default App
