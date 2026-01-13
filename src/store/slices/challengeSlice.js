import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  activeChallenge: null, // { challengeId, startDate, currentDay, personalization, completedDays }
  completedChallenges: [], // Array of completed challenge IDs
  pausedChallenges: [], // Array of paused challenges
}

const challengeSlice = createSlice({
  name: 'challenge',
  initialState,
  reducers: {
    startChallenge: (state, action) => {
      const { challengeId, personalization } = action.payload
      
      // If there's an active challenge, pause it
      if (state.activeChallenge) {
        state.pausedChallenges.push({
          ...state.activeChallenge,
          pausedDate: new Date().toISOString(),
        })
      }

      // Start new challenge
      state.activeChallenge = {
        challengeId,
        startDate: new Date().toISOString(),
        currentDay: 1,
        personalization,
        completedDays: [],
      }
    },
    completeDay: (state, action) => {
      const { day, rituals } = action.payload
      if (state.activeChallenge) {
        if (!state.activeChallenge.completedDays.includes(day)) {
          state.activeChallenge.completedDays.push(day)
        }
        // Update ritual completions if provided
        if (rituals) {
          state.activeChallenge.completedDays = state.activeChallenge.completedDays.map(d => 
            d === day ? { ...d, rituals } : d
          )
        }
      }
    },
    skipDay: (state) => {
      if (state.activeChallenge) {
        state.activeChallenge.currentDay += 1
      }
    },
    advanceDay: (state) => {
      if (state.activeChallenge) {
        state.activeChallenge.currentDay += 1
      }
    },
    setCurrentDay: (state, action) => {
      if (state.activeChallenge) {
        state.activeChallenge.currentDay = action.payload
      }
    },
    completeChallenge: (state) => {
      if (state.activeChallenge) {
        state.completedChallenges.push({
          challengeId: state.activeChallenge.challengeId,
          completedDate: new Date().toISOString(),
          startDate: state.activeChallenge.startDate,
          totalDays: state.activeChallenge.currentDay,
        })
        state.activeChallenge = null
      }
    },
    pauseChallenge: (state) => {
      if (state.activeChallenge) {
        state.pausedChallenges.push({
          ...state.activeChallenge,
          pausedDate: new Date().toISOString(),
        })
        state.activeChallenge = null
      }
    },
    resumeChallenge: (state, action) => {
      const challengeId = action.payload
      const paused = state.pausedChallenges.find(c => c.challengeId === challengeId)
      if (paused) {
        state.activeChallenge = {
          ...paused,
          pausedDate: undefined,
        }
        state.pausedChallenges = state.pausedChallenges.filter(c => c.challengeId !== challengeId)
      }
    },
  },
})

export const {
  startChallenge,
  completeDay,
  skipDay,
  advanceDay,
  setCurrentDay,
  completeChallenge,
  pauseChallenge,
  resumeChallenge,
} = challengeSlice.actions

export default challengeSlice.reducer
