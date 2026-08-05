---
name: run-todo-app
description: Use when running, launching, restarting, or browser-testing the todo app, or when the UI shows no data, "불러오지 못했습니다", CORS errors, or MongoDB 연결 실패 / uri parameter must be a string, got "undefined"
---

# Running the todo app

## Overview

The app is **two folders**. This repo is the API only — it has no UI. Starting it alone gives you JSON at `/`, never a screen.

```
Study/
├─ 1-5_todo_react/   ← UI (React + Vite) — port 5173
└─ 1-4 todo 백엔드/   ← this repo, API + MongoDB Atlas — port 5000
```

`1-5_todo_react/src/api/todos.js` hardcodes `BASE_URL = 'http://localhost:5000/todos'`. Both must run.

(`1-3 todo 앱 만들기/` is the earlier vanilla-JS UI. It talks to the same API but is no longer the frontend of record.)

## Launch

Two terminals, both from the `Study/` parent folder:

```bash
# Terminal 1 — API
cd "1-4 todo 백엔드"
npm start

# Terminal 2 — UI
cd 1-5_todo_react
npm run dev
```

Then open **http://localhost:5173**. Vite prints the URL; if 5173 is taken it silently picks 5174 — read the terminal rather than assuming.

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
| UI | 5173 | `npm run dev` | http://localhost:5173 → 할 일 화면 |

Routes: `GET/POST /todos`, `GET/PATCH/DELETE /todos/:id`.

## Common mistakes

| Symptom | Cause | Fix |
|---|---|---|
| `uri parameter to openUri() must be a string, got "undefined"` | No `.env`, or ran `node index.js` directly | Use `npm start` from the repo root; create `.env` with `MONGO_URI` if missing |
| UI loads but list stays empty / 요청 실패 | Only the UI is running | Start terminal 1 too |
| `EADDRINUSE` on 5000 | An old server is still alive | Kill it. Don't just change the port — `BASE_URL` in `src/api/todos.js` is hardcoded to 5000 |
| UI on an unexpected port | Vite fell back to 5174+ | Harmless — the API allows any origin. Just open the URL Vite printed |

The API sends `Access-Control-Allow-Origin: *`, so any frontend port works without touching the backend.

Credentials live in `.env`, which is gitignored. The start script uses `--env-file-if-exists`, so a fresh clone boots without `.env` but dies at `mongoose.connect` — deployment platforms inject `MONGO_URI` as a real env var instead.
