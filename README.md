# Lifestyle Application - Забота о себе

A gentle, supportive lifestyle application for women aged 18-35 in Russia, focused on self-care, daily routines, and emotional well-being.

## 🌿 Features

- **Four Main Sections**: Today, Challenges, Progress, Profile
- **10 Pre-defined Challenges** in Russian covering sleep, self-care, routines, and emotional well-being
- **Subscription Model** with real payment processing via Tinkoff Acquiring (199 RUB/month)
- **Personalization Questionnaire** that adapts challenges to user's life circumstances
- **Daily Rituals** with gentle, supportive content
- **Progress Tracking** focused on journey, not achievements
- **Telegram Web App** integration ready

## 🚀 Getting Started

### Prerequisites

- Node.js (v14.x or higher)
- npm or yarn

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:

   **Option 1: Run frontend and backend separately**
   ```bash
   # Terminal 1 - Frontend
   npm run dev
   
   # Terminal 2 - Backend (payment server)
   npm run dev:server
   ```

   **Option 2: Run both simultaneously**
   ```bash
   npm run dev:all
   ```

3. Open your browser to `http://localhost:3000`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## 📱 Telegram Web App Setup

This app is designed to work as a Telegram Web App. To test it:

1. The app automatically initializes Telegram Web App API when available
2. In development, the app works in a regular browser
3. For Telegram integration, deploy to a public URL and configure in Telegram Bot settings

## 🎯 Application Structure

### Main Sections

- **Today** (`/`) - Current day's challenge content and rituals
- **Challenges** (`/challenges`) - Catalog of all available challenges
- **Progress** (`/progress`) - Challenge history and progress visualization
- **Profile** (`/profile`) - Subscription management and settings

### Challenge Flow

1. Browse challenges in the Challenges section
2. View challenge details
3. Start challenge (requires subscription)
4. Complete personalization questionnaire
5. Begin daily rituals and practices
6. Track progress gently

### Subscription Logic

- Default: No active subscription
- Real payment processing via Tinkoff Acquiring
- Subscription price: 199 RUB per month
- Payment flow: User clicks "Оплатить подписку" → Redirected to Tinkoff payment page → Returns to success/fail page
- See `PAYMENT_SETUP.md` for payment integration details

## 🛠️ Technology Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Redux Toolkit** - State management
- **React Router v6** - Routing
- **TailwindCSS** - Styling
- **Framer Motion** - Animations
- **React Hook Form** - Form handling

## 📁 Project Structure

```
/
├── public/              # Static assets
├── src/
│   ├── components/     # Reusable components
│   │   ├── Layout.jsx
│   │   └── ChallengeCard.jsx
│   ├── pages/          # Page components
│   │   ├── TodayPage.jsx
│   │   ├── ChallengesPage.jsx
│   │   ├── ChallengeDetailPage.jsx
│   │   ├── ChallengeOnboardingPage.jsx
│   │   ├── ProgressPage.jsx
│   │   ├── ProfilePage.jsx
│   │   └── SubscriptionExplanationPage.jsx
│   ├── store/          # Redux store
│   │   ├── store.js
│   │   ├── persist.js
│   │   └── slices/
│   │       ├── subscriptionSlice.js
│   │       └── challengeSlice.js
│   ├── data/           # Challenge data
│   │   └── challenges.js
│   ├── utils/          # Utilities
│   │   └── telegram.js
│   ├── App.jsx         # Main app component
│   ├── main.jsx        # Entry point
│   └── index.css       # Global styles
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🎨 Design Principles

- **Soft, supportive language** - No "must" or "should"
- **Flexibility** - Skipping days is normalized
- **No punishments** - No streak resets or negative feedback
- **Safe space** - Calm, supportive environment
- **Human-centered** - Personalization feels caring, not technical

## 📝 Available Challenges

1. **7 дней здорового сна** (7 days, ⭐⭐)
2. **Анти-выгорание: когда ты просто устала** (14 days, ⭐⭐⭐)
3. **Мягкий распорядок дня** (14 days, ⭐⭐⭐)
4. **Забота о себе без чувства вины** (7 days, ⭐)
5. **Спокойные утра** (7 days, ⭐⭐)
6. **Отдыхающие вечера** (7 days, ⭐⭐)
7. **Тихий здоровый образ жизни** (14 days, ⭐⭐⭐)
8. **Месяц без самокритики** (30 days, ⭐⭐⭐⭐)
9. **Я живу нормально** (14 days, ⭐⭐)
10. **30 дней заботы о себе** (30 days, ⭐⭐⭐⭐)

## 💾 State Persistence

The app uses localStorage to persist:
- Subscription status
- Active challenge state
- Challenge progress
- Completed challenges

State is automatically saved and restored on app load.

## 🔧 Development

### Adding New Challenges

Edit `src/data/challenges.js`:
1. Add challenge to `CHALLENGES` array
2. Add challenge-specific messages in `generateDailyContent`
3. Add challenge-specific rituals in `generateRituals`

### Customizing Styles

Edit `tailwind.config.js` for theme customization and `src/index.css` for global styles.

## 📄 License

This project is private and proprietary.

---

Built with care and attention to creating a supportive, gentle experience for self-care and emotional well-being.
