import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  isActive: false, // Default: no subscription
  price: 199, // RUB per month
}

const subscriptionSlice = createSlice({
  name: 'subscription',
  initialState,
  reducers: {
    toggleSubscription: (state) => {
      state.isActive = !state.isActive
    },
    setSubscription: (state, action) => {
      state.isActive = action.payload
    },
  },
})

export const { toggleSubscription, setSubscription } = subscriptionSlice.actions
export default subscriptionSlice.reducer
