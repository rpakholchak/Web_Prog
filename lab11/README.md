# Лабораторна №11 — Пахолчак Ростислав, КН-41

Це **оновлення того самого сервера з лабораторної №10**, як вимагає методичка. Не створюй новий репозиторій або Render-сервіс.

## 1. Розпакування
Архів містить дві папки:
- `lab10` — змінені файли наявного сервера. Злий її з `Web_Prog/lab10` із заміною відповідних файлів.
- `lab11` — звіт, готові запити Postman та ця інструкція. Поклади її поруч із `lab10`.

Існуючі `lab10/src/data/sensors.js`, `package.json` та `package-lock.json` залишаються. Архів також містить їхні сумісні копії для повноти комплекту. `node_modules` до архіву не входить.

## 2. Запуск
Зупини попередній сервер у терміналі через Ctrl+C. У CMD відкрий папку `lab10` і виконай:
```cmd
set PORT=5050
npm install
npm run dev
```
У PowerShell змінна задається так: `$env:PORT = "5050"`.

Нових залежностей немає. Запуск тестів в іншому терміналі:
```cmd
npm test
```

## 3. Готова перевірка в Postman
1. Встанови/відкрий Postman Desktop.
2. Натисни **Import** і вибери три JSON-файли з `lab11/postman`.
3. Обери середовище **Lab11 Local**.
4. Відкрий колекцію **Лабораторна 11 — Пахолчак Ростислав**.
5. Для скрінів відкривай запити 01–20 за порядком і натискай **Send**. Для POST/PUT тіло JSON уже заповнене.
6. Після POST ID автоматично зберігається у змінну `sensorId`. Не замінюй його вручну на 6: після повторних створень ID буде іншим.
7. Для загальної перевірки запусти колекцію через **Run**. Виконуй запити послідовно, одну ітерацію.
8. Збережи справжній результат запуску Runner для звіту.

POST створює тестовий датчик, PUT оновлює його, DELETE видаляє саме цей датчик. Список основних датчиків при успішному проходженні колекції залишається незмінним.
Негативний PUT до ID 1 має повернути 400 і нічого не змінити.

Якщо POST повернув 404 або HTML, переконайся, що сервер перезапущено з оновленої папки `lab10`, а baseUrl — `http://localhost:5050`.

## 4. Що змінилося
- `src/app.js` — налаштування Express без запуску порту.
- `src/server.js` — лише запуск HTTP-сервера.
- `src/routes/sensors.routes.js` — Router, CRUD, фільтри й статистика.
- `test/api.test.js` — 25 сценаріїв і батьківський тест: 26 успішних перевірок.

Основні запити:

| Метод | URL |
| --- | --- |
| GET | /api/sensors |
| GET | /api/sensors/:id |
| POST | /api/sensors |
| PUT | /api/sensors/:id |
| DELETE | /api/sensors/:id |
| GET | /api/sensors?status=active |
| GET | /api/sensors?district=Галицький |
| GET | /api/sensors?status=active&district=Галицький |
| GET | /api/sensors/stats |

Старі додаткові маршрути `/api/sensors/active` та `/api/sensors/district/:district` збережені.
У новій статистиці формат відповідає методичці №11: total, active, inactive, averageNoiseLevel; для порожнього масиву середнє 0.

## 5. Оновлення GitHub та Render
У корені `Web_Prog`:
```cmd
git status
git add lab10 lab11
git commit -m "Add lab 11 sensors REST API"
git push
```
Якщо Git повідомить про конфлікт або відхилить push, збережи повідомлення й розбери причину перед наступними діями.

У Render відкрий **наявний** сервіс acoustic-watch-pakholchak. Root Directory залишається `lab10`, Build — `npm ci`, Start — `npm start`. Дочекайся нового успішного Deploy. Якщо Auto-Deploy вимкнений, запусти Manual Deploy → Deploy latest commit.

У Postman перемкни середовище на **Lab11 Render** і повтори колекцію. Воно вже містить твою адресу:
https://acoustic-watch-pakholchak.onrender.com

Дані зберігаються тільки в пам’яті. Після перезапуску, deployment або засинання з перезапуском процесу внесені зміни можуть зникнути; це очікувана поведінка цієї лабораторної.

## 6. Звіт і скріншоти
Звіт: `lab11/report/report.md`. У ньому є підписи та місця для власних скріншотів. Запити й очікувані коди можна показати в Runner; для CRUD варто мати окремі кадри з методом, URL, тілом запиту та HTTP-статусом відповіді.

У звіті фактично підтверджені автоматизовані локальні тести. Після свого запуску Postman і оновлення Render заповни відповідні результати. До того публічний CRUD не позначений як перевірений.

## Джерела
- Надані методичні вказівки до лабораторної №11.
- [Express Routing](https://expressjs.com/en/guide/routing/)
- [Postman: тести відповідей](https://learning.postman.com/docs/tests-and-scripts/write-scripts/test-scripts/)
- [Postman Collection Runner](https://learning.postman.com/docs/tests-and-scripts/running-collections/intro-to-collection-runs/configure-collection-run/)

