# Лабораторна №10 — «Акустична варта»
Автор: **Пахолчак Ростислав, КН-41**.

## Куди розпакувати
Перенеси папку `lab10` з архіву в наявний репозиторій:
- якщо інші роботи лежать у `Web_Prog/lab1`, `Web_Prog/lab2` — поклади її в `Web_Prog/lab10`;
- якщо вони лежать у `Web_Prog/lab/lab1` — поклади її в `Web_Prog/lab/lab10`.

Новий Git-репозиторій створювати не потрібно. У терміналі відкрий саме папку, де лежить цей `package.json`.

## Локальний запуск
```bash
npm install
npm run dev
```
У Windows, якщо PowerShell блокує npm.ps1, використовуй `npm.cmd install` і `npm.cmd run dev`.

Відкрий:
- http://localhost:3000/ — повідомлення про роботу API;
- http://localhost:3000/api/sensors — п’ять датчиків;
- http://localhost:3000/api/sensors/1 — один датчик;
- http://localhost:3000/api/sensors/999 — відповідь 404;
- http://localhost:3000/api/sensors/active — чотири активні;
- http://localhost:3000/api/sensors/stats — статистика;
- http://localhost:3000/api/sensors/district/Сихівський — два датчики району.

Сервер зупиняється комбінацією Ctrl+C. Звичайний запуск — `npm start`.
Автоматизована перевірка — `npm test`.

## Важливо про GitHub Pages
GitHub Pages показує статичні файли і не запускає Node.js-сервер. Для API використовуй Render Web Service.
Файл `index.html` у цьому комплекті — статична довідка, а не сам сервер.

## Завантаження в GitHub
У корені свого репозиторію перевір автора:
```bash
git config user.name
git config user.email
git status
```
Ім’я та email мають відповідати акаунту Ростислава. Додай лише папку цієї лабораторної, використовуючи свій шлях:
```bash
git add lab10
git commit -m "Add lab 10 Node.js Express API"
git push
```
Якщо папка вкладена в `lab`, команда буде `git add lab/lab10`. Папка `node_modules` виключена через `.gitignore`.

## Розгортання на Render
1. Увійди в https://dashboard.render.com/ через GitHub-акаунт, який має доступ до `rpakholchak/Web_Prog`.
2. Обери **New → Web Service** і підключи **цей наявний репозиторій**.
3. Задай налаштування:

| Поле | Значення |
| --- | --- |
| Name | acoustic-watch-pakholchak (якщо назва доступна) |
| Branch | main |
| Language / Runtime | Node |
| Root Directory | lab10 або lab/lab10 — точний шлях до папки з package.json |
| Build Command | npm ci |
| Start Command | npm start |
| Health Check Path | / |
| Compute Plan | Free, якщо доступний для твого акаунта |

`npm ci` встановлює точні версії з наданого `package-lock.json`. Також можна використати `npm install`, як у методичці.
Не задавай PORT вручну: сервер читає `process.env.PORT` і слухає `0.0.0.0`.

4. Натисни кнопку створення/розгортання сервісу, дочекайся успішного запуску в Logs.
5. Скопіюй **фактичний URL**, який покаже Render. Не вгадуй адресу за назвою.
6. Відкрий на ньому `/`, `/api/sensors`, `/api/sensors/1` та `/api/sensors/999`.
7. Залиш сервіс для наступних лабораторних.

## Як завершити звіт
Основна частина — `report/report.md`. Після власного запуску додай справжні скріншоти:
- усі датчики;
- один датчик;
- відповідь 404 (статус видно у DevTools → Network);
- налаштування або логи Render та робота API за публічним URL.

Поки Render не розгорнуто, у звіті чесно зазначено, що цей етап не завершений. Після успішного розгортання заміни цей розділ фактичним URL і результатами перевірки.

## Джерела
- [Методичні вказівки] — PDF «10 лабораторна», наданий до завдання.
- [Express](https://expressjs.com/)
- [Node Express на Render](https://render.com/docs/deploy-node-express-app)
- [Root Directory для репозиторію з кількома проєктами](https://render.com/docs/monorepo-support)
- [Render Web Services](https://render.com/docs/web-services)

