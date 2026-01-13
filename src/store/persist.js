// Simple localStorage persistence for Redux state

const PERSIST_KEY = 'lifestyle-app-state'

export const loadState = () => {
  try {
    const serializedState = localStorage.getItem(PERSIST_KEY)
    if (serializedState === null) {
      return undefined
    }
    const state = JSON.parse(serializedState)
    // Обновляем цену подписки до актуальной (199 рублей)
    if (state.subscription) {
      state.subscription.price = 199
    }
    return state
  } catch (err) {
    console.error('Error loading state from localStorage:', err)
    return undefined
  }
}

export const saveState = (state) => {
  try {
    const serializedState = JSON.stringify(state)
    localStorage.setItem(PERSIST_KEY, serializedState)
  } catch (err) {
    console.error('Error saving state to localStorage:', err)
  }
}
