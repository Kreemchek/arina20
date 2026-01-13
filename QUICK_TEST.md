# 🚀 Быстрая проверка оплаты

## За 3 шага

### 1️⃣ Запустите серверы
```bash
npm run dev:all
```

### 2️⃣ Откройте страницу подписки
```
http://localhost:3000/subscription
```

### 3️⃣ Нажмите "Оплатить подписку" и используйте тестовую карту

**Тестовая карта для успешной оплаты:**
- Номер: `5555555555554444`
- Дата: любая в будущем (например, `12/25`)
- CVC: любой (например, `123`)

## 🔍 Проверка статуса платежа

После оплаты найдите `paymentId` в:
- Консоли браузера (F12)
- localStorage: `localStorage.getItem('pendingPaymentId')`
- Логах backend сервера

Затем проверьте статус:
```bash
npm run test:payment <paymentId>
```

Или через браузерную консоль:
```javascript
const paymentId = localStorage.getItem('pendingPaymentId')
fetch('http://localhost:3001/api/payment/status', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ paymentId })
})
  .then(r => r.json())
  .then(console.log)
```

## ✅ Что должно произойти

1. ✅ Кнопка "Оплатить подписку" создает платеж
2. ✅ Перенаправление на страницу Тинькофф
3. ✅ После оплаты возврат на `/payment/success`
4. ✅ Автоматическая проверка статуса
5. ✅ Активация подписки при успешной оплате

## 📖 Подробная инструкция

См. [TESTING_PAYMENT.md](./TESTING_PAYMENT.md)
