// todo 백엔드 서버. MongoDB에 먼저 붙고, 연결이 확인되면 그때 서버를 띄운다.
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import todosRouter from './routers/todos.js';

// 접속 정보는 코드에 두지 않는다. .env에서 읽는다.
const MONGO_URI = process.env.MONGO_URI;
// 배포 환경은 포트를 주입한다. 로컬에는 그 값이 없으므로 5000으로 떨어진다.
const PORT = process.env.PORT ?? 5000;

const app = express();

// 프런트가 다른 포트(5500)에서 뜨므로 브라우저가 교차 출처로 판단해 막는다. 응답에 허용 헤더를 붙인다.
app.use(cors());

// 이게 없으면 JSON 본문이 파싱되지 않아 req.body가 undefined다. 라우터보다 먼저 와야 한다.
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'todo 백엔드 준비 완료' });
});

app.use('/todos', todosRouter);

// DB가 죽은 채로 서버만 뜨면 들어오는 요청이 전부 실패한다. 연결부터 확인하고 띄운다.
try {
  await mongoose.connect(MONGO_URI);
  console.log('MongoDB 연결 성공');
} catch (error) {
  console.error(`MongoDB 연결 실패: ${error.message}`);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Listening on http://localhost:${PORT}`);
});
