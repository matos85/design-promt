# Design Method Studio — быстрый старт

Ничего настраивать не нужно, кроме **Node.js LTS** (один раз).

## Windows

1. Установите [Node.js LTS](https://nodejs.org/) (галочка «Add to PATH»).
2. Двойной клик по `start-studio.bat`.
3. Откроется браузер: http://127.0.0.1:5173/

## Linux / macOS

```bash
# один раз, если Node ещё нет — с https://nodejs.org/ или через пакетный менеджер
chmod +x start-studio.sh
./start-studio.sh
```

Браузер: http://127.0.0.1:5173/

## Что умеет студия

1. Создать проект или **Открыть файл проекта** (`.dms.json` от коллеги; можно перетащить на стартовый экран).
2. Пройти шаги брифа (режим высокого качества по умолчанию).
3. На шаге Prompt Studio копировать промпты → отдать нейросети.
4. **Сохранить проект в файл** (шапка или Handoff) — передать коллеге; Markdown — только текстовая спека.
5. Кнопка **Справка** — инструкции, в т.ч. сценарий «Иван → файл → вы».

## Проверка (для разработчика)

```bash
cd studio
npm install
npm test          # комбинаторный smoke + D1 + award gates
npm run build     # прод-сборка
npm run preview   # посмотреть сборку
```

## Docker (опционально)

```bash
docker build -t dms:latest .
docker run --rm -p 8090:80 dms:latest
# → http://127.0.0.1:8090/
```
