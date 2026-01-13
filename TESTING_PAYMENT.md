# Как проверить оплату через Тинькофф эквайринг

## 🚀 Быстрый старт для тестирования

### 1. Запустите серверы

```bash
# Терминал 1 - Frontend
npm run dev

# Терминал 2 - Backend
npm run dev:server
```

### 2. Проверьте работоспособность backend

Откройте в браузере или выполните curl:
```bash
curl http://localhost:3001/api/health
```

Должен вернуться ответ:
```json
{"status":"ok","timestamp":"2024-..."}
```

## 🧪 Тестирование полного цикла оплаты

### Шаг 1: Инициируйте платеж

1. Откройте `http://localhost:3000`
2. Перейдите на страницу подписки: `http://localhost:3000/subscription`
3. Нажмите кнопку **"Оплатить подписку"**

### Шаг 2: Проверьте создание платежа

В консоли backend сервера вы должны увидеть:
```
Payment server running on port 3001
```

При нажатии на кнопку оплаты в консоли браузера (F12 → Console) вы увидите запрос к `/api/payment/init`.

### Шаг 3: Тестовая оплата

После нажатия "Оплатить подписку" вы будете перенаправлены на страницу оплаты Тинькофф.

#### Для тестового окружения используйте тестовые карты:

**✅ Успешная оплата:**
- Номер карты: `5555555555554444`
- Срок действия: любая дата в будущем (например, `12/25`)
- CVC: любой 3-значный код (например, `123`)
- Имя держателя: любое

**❌ Отклоненная оплата (для теста ошибки):**
- Номер карты: `5555555555554477`
- Остальные данные: любые

### Шаг 4: Проверка после оплаты

После успешной оплаты вы вернетесь на `/payment/success`. На этой странице:
1. Автоматически проверяется статус платежа
2. Если платеж подтвержден (`CONFIRMED`) - активируется подписка
3. Статус подписки сохраняется в Redux store и localStorage

## 🔍 Ручная проверка статуса платежа

### Через API (curl или Postman)

```bash
# Замените PAYMENT_ID на реальный ID платежа
curl -X POST http://localhost:3001/api/payment/status \
  -H "Content-Type: application/json" \
  -d '{"paymentId":"PAYMENT_ID"}'
```

Ответ будет содержать:
```json
{
  "success": true,
  "status": "CONFIRMED",
  "orderId": "order_...",
  "paymentId": "..."
}
```

### Через браузерную консоль

Откройте консоль браузера (F12) на странице `/payment/success` и выполните:

```javascript
// Получить paymentId из localStorage
const paymentId = localStorage.getItem('pendingPaymentId')
console.log('Payment ID:', paymentId)

// Проверить статус
fetch('http://localhost:3001/api/payment/status', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ paymentId })
})
  .then(r => r.json())
  .then(data => console.log('Payment status:', data))
```

## 📊 Проверка callback от Тинькофф

### Локальное тестирование callback

Для локального тестирования callback нужно использовать туннель (ngrok, localtunnel и т.д.):

1. Установите ngrok:
```bash
npm install -g ngrok
```

2. Запустите туннель:
```bash
ngrok http 3001
```

3. Скопируйте полученный URL (например, `https://abc123.ngrok.io`)

4. В личном кабинете Тинькофф настройте callback URL:
   - `https://abc123.ngrok.io/api/payment/callback`

5. При изменении статуса платежа вы увидите в консоли backend:
```
Payment callback received: {
  OrderId: 'order_...',
  Status: 'CONFIRMED',
  PaymentId: '...'
}
```

### Проверка callback вручную

Можно симулировать callback (только для тестирования):

```bash
curl -X POST http://localhost:3001/api/payment/callback \
  -H "Content-Type: application/json" \
  -d '{
    "TerminalKey": "1759218412689",
    "OrderId": "test_order",
    "Success": true,
    "Status": "CONFIRMED",
    "PaymentId": "test_payment",
    "Amount": 19900,
    "Token": "calculated_token_here"
  }'
```

**Примечание:** Для реального callback нужно правильно рассчитать Token. Используйте этот метод только для проверки обработки.

## 🐛 Отладка проблем

### Проблема: "Ошибка инициации платежа"

**Проверьте:**
1. Backend сервер запущен (`npm run dev:server`)
2. Правильность терминала и пароля в `server/tinkoff.cjs`
3. Консоль backend на наличие ошибок

**Решение:**
```bash
# Проверьте логи backend
# Должны увидеть детали ошибки от Тинькофф API
```

### Проблема: "Invalid signature" в callback

**Причина:** Неправильная подпись callback от Тинькофф

**Решение:**
- Убедитесь, что пароль терминала правильный
- Проверьте, что callback URL настроен в личном кабинете Тинькофф

### Проблема: Платеж не активирует подписку

**Проверьте:**
1. Статус платежа через API (см. выше)
2. Консоль браузера на странице `/payment/success`
3. Redux DevTools - состояние `subscription.isActive`

**Решение:**
```javascript
// В консоли браузера проверьте:
localStorage.getItem('pendingPaymentId') // Должен быть paymentId
// Проверьте статус подписки
// В Redux DevTools: state.subscription.isActive
```

## 📝 Чек-лист проверки

- [ ] Backend сервер запущен и отвечает на `/api/health`
- [ ] Frontend запущен и доступен на `http://localhost:3000`
- [ ] Кнопка "Оплатить подписку" создает платеж
- [ ] Перенаправление на страницу Тинькофф работает
- [ ] Тестовая оплата проходит успешно
- [ ] Возврат на `/payment/success` работает
- [ ] Статус платежа проверяется автоматически
- [ ] Подписка активируется после успешной оплаты
- [ ] Callback от Тинькофф обрабатывается (если настроен туннель)

## 🔐 Переход на продакшен

1. Измените `TINKOFF_ENV=production` в переменных окружения
2. Убедитесь, что используете продакшен терминал и пароль
3. Настройте реальный callback URL в личном кабинете Тинькофф
4. Протестируйте на реальной карте с небольшой суммой

## 📞 Полезные ссылки

- [Документация Тинькофф эквайринг](https://www.tinkoff.ru/kassa/develop/api/)
- [Личный кабинет Тинькофф](https://www.tinkoff.ru/business/)
