---
name: run-todo-app
description: Use when running, launching, restarting, or browser-testing the todo app, or when the UI shows no data, "불러오지 못했습니다", CORS errors, or MongoDB 연결 실패 / uri parameter must be a string, got "undefined"
---

# Running the todo app

## Overview

The app is **two folders**. This repo is the API only — it has no HTML. Starting it alone gives you JSON at `/`, never a UI.

```
Study/
├─ 1-3 todo 앱 만들기/   ← UI (index.html, script.js) — port 5500
└─ 1-4 todo 백엔드/      ← this repo, API + MongoDB Atlas — port 5000
```

`1-3 todo 앱 만들기/script.js` hardcodes `API_URL = 'http://localhost:5000/todos'`. Both must run.

## Launch

Two terminals, both from the `Study/` parent folder:

```bash
# Terminal 1 — API
cd "1-4 todo 백엔드"
npm start

# Terminal 2 — UI
cd "1-3 todo 앱 만들기"
python -m http.server 5500
```

Then open **http://localhost:5500**.

For the UI, VS Code's Live Server ("Go Live") is equivalent — its default port is 5500 too. Either way, don't open `index.html` as a `file://` URL: the browser sends `Origin: null` and requests can be blocked.

## Verify

Backend is up when terminal 1 prints both lines:

```
MongoDB 연결 성공
Listening on http://localhost:5000
```

Smoke test without a browser (PowerShell):

```powershell
Invoke-RestMethod http://localhost:5000/todos    # 빈 배열이면 정상 — Atlas 질의 성공, 문서 없음
```

An empty result is success, not failure. A bad connection kills the process before it listens.

## Quick reference

| | Port | Command | Check |
|---|---|---|---|
| API | 5000 | `npm start` | http://localhost:5000/ → `{"message":"todo 백엔드 준비 완료"}` |
| UI | 5500 | `python -m http.server 5500` | http://localhost:5500 → 할 일 화면 |

Routes: `GET/POST /todos`, `GET/PATCH/DELETE /todos/:id`.

## Common mistakes

| Symptom | Cause | Fix |
|---|---|---|
| `uri parameter to openUri() must be a string, got "undefined"` | Ran `node index.js` — `.env` never loaded | Use `npm start`; its script carries `--env-file=.env` |
| Same error under `npm start` | Wrong working directory — `--env-file=.env` is a relative path | Run from the repo root |
| UI loads but list stays empty / fetch fails | Only the UI is running | Start terminal 1 too |
| CORS error in devtools | Opened `index.html` via `file://` | Serve it over http on 5500 |
| `EADDRINUSE` | An old server is still alive | Kill it, or pick another port — but if you move 5000 you must also edit `API_URL` in `script.js` |

Credentials live in `.env`, which is gitignored. A fresh clone has no `.env` and will fail to start until one exists with `MONGO_URI`.
