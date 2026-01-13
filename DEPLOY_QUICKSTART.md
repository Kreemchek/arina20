# ⚡ Быстрый старт деплоя

## ✅ Что уже готово

Я создал все необходимые файлы для автоматического деплоя:

- ✅ `vercel.json` - конфигурация для Vercel (фронтенд)
- ✅ `server/package.json` - зависимости для бекенда
- ✅ `server/Procfile` - конфигурация для Railway (бекенд)
- ✅ Обновлен CORS в `server/index.cjs` для продакшена
- ✅ `DEPLOY.md` - подробная инструкция

## 🚀 Что делать дальше

### 1. Закоммитьте изменения в Git

```bash
git add .
git commit -m "Add deployment configuration"
git push
```

### 2. Деплой бекенда на Railway

1. Зайдите на https://railway.app
2. Войдите через GitHub
3. **New Project** → **Deploy from GitHub repo**
4. Выберите ваш репозиторий
5. В настройках проекта укажите **Root Directory: `server`**
6. Добавьте переменные окружения в **Variables**:
   ```
   FRONTEND_URL=https://your-frontend.vercel.app (обновите после деплоя фронтенда)
   TINKOFF_TERMINAL_KEY=ваш_терминал_ключ
   TINKOFF_SECRET_KEY=ваш_секретный_ключ
   TINKOFF_ENV=production
   PAYMENT_AMOUNT=199
   ```
7. Скопируйте URL бекенда (Railway → Settings → Networking → Public Domain)

### 3. Деплой фронтенда на Vercel

1. Зайдите на https://vercel.com
2. Войдите через GitHub
3. **Add New Project** → выберите репозиторий
4. Добавьте переменные окружения:
   ```
   VITE_API_URL=https://your-backend.railway.app (URL из шага 2)
   ```
5. **Deploy**
6. Скопируйте URL фронтенда

### 4. Обновите FRONTEND_URL в Railway

Вернитесь в Railway → Variables → обновите:
```
FRONTEND_URL=https://your-frontend.vercel.app (URL из шага 3)
```

### 5. Настройте callback в Tinkoff

В личном кабинете Tinkoff укажите:
```
https://your-backend.railway.app/api/payment/callback
```

## 📖 Подробная инструкция

См. [DEPLOY.md](./DEPLOY.md) для детальной инструкции

## ⚠️ Важно

- Не добавляйте `PORT` в Railway - он устанавливается автоматически
- URL должны быть без слеша в конце: `https://app.com` (не `https://app.com/`)
- После изменения переменных окружения в Vercel нужен передеплой
