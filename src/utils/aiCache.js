/**
 * Простой кэш для AI-контента в localStorage
 */
const CACHE_PREFIX = 'ai_content_cache_'
const CACHE_TTL = 24 * 60 * 60 * 1000 // 24 часа

export const getCacheKey = (challengeId, day, personalization) => {
  const personalizationKey = JSON.stringify({
    workStatus: personalization.workStatus,
    scheduleType: personalization.scheduleType,
    energyLevel: personalization.energyLevel
  })
  return `${CACHE_PREFIX}${challengeId}_${day}_${personalizationKey}`
}

export const getCachedContent = (key) => {
  try {
    const cached = localStorage.getItem(key)
    if (!cached) return null
    
    const { value, expires } = JSON.parse(cached)
    if (Date.now() > expires) {
      localStorage.removeItem(key)
      return null
    }
    
    return value
  } catch (e) {
    console.error('Cache read error:', e)
    return null
  }
}

export const setCachedContent = (key, value) => {
  try {
    const cacheData = {
      value,
      expires: Date.now() + CACHE_TTL
    }
    localStorage.setItem(key, JSON.stringify(cacheData))
  } catch (e) {
    console.error('Cache write error:', e)
  }
}

export const clearCache = () => {
  try {
    const keys = Object.keys(localStorage)
    keys.forEach(key => {
      if (key.startsWith(CACHE_PREFIX)) {
        localStorage.removeItem(key)
      }
    })
  } catch (e) {
    console.error('Cache clear error:', e)
  }
}
