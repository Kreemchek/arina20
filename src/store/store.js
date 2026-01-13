import { configureStore } from '@reduxjs/toolkit'
import subscriptionReducer from './slices/subscriptionSlice'
import challengeReducer from './slices/challengeSlice'
import { loadState, saveState } from './persist'

const preloadedState = loadState()

export const store = configureStore({
  reducer: {
    subscription: subscriptionReducer,
    challenge: challengeReducer,
  },
  preloadedState,
})

// Save state to localStorage on every state change
store.subscribe(() => {
  saveState(store.getState())
})
