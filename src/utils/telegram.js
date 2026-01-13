// Telegram Web App utilities

export const initTelegramWebApp = () => {
  if (window.Telegram?.WebApp) {
    const tg = window.Telegram.WebApp
    tg.ready()
    tg.expand()
    
    // Set theme colors to match app
    tg.setHeaderColor('#ffffff')
    tg.setBackgroundColor('#faf9f7')
    
    return tg
  }
  return null
}

export const sendTelegramData = (data) => {
  if (window.Telegram?.WebApp) {
    window.Telegram.WebApp.sendData(JSON.stringify(data))
  }
}

export const showTelegramAlert = (message) => {
  if (window.Telegram?.WebApp) {
    window.Telegram.WebApp.showAlert(message)
  } else {
    alert(message)
  }
}

export const showTelegramConfirm = (message, callback) => {
  if (window.Telegram?.WebApp) {
    window.Telegram.WebApp.showConfirm(message, callback)
  } else {
    const result = window.confirm(message)
    if (callback) callback(result)
  }
}
