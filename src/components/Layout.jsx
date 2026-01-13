import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Icon from './Icon'

const Layout = ({ children }) => {
  const location = useLocation()
  const navigate = useNavigate()

  const navItems = [
    { path: '/', icon: 'today', label: 'Сегодня' },
    { path: '/challenges', icon: 'challenges', label: 'Челленджи' },
    { path: '/chat', icon: 'chat', label: 'Чат' },
    { path: '/progress', icon: 'progress', label: 'Прогресс' },
    { path: '/profile', icon: 'profile', label: 'Профиль' },
  ]

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/'
    }
    return location.pathname.startsWith(path)
  }

  return (
    <div className="min-h-screen bg-soft-50 pb-20">
      <main className="max-w-md mx-auto bg-soft-50">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-soft-200 shadow-lg z-50">
        <div className="max-w-md mx-auto flex justify-around items-center h-16">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors duration-200 relative ${
                isActive(item.path)
                  ? 'text-primary-600'
                  : 'text-soft-500'
              }`}
            >
              <Icon name={item.icon} size={24} className="mb-1" />
              <span className="text-xs font-medium">{item.label}</span>
              {isActive(item.path) && (
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-1 bg-primary-500"
                  layoutId="activeTab"
                  initial={false}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

export default Layout
