// /todos 경로의 라우터.
import express from 'express';
import mongoose from 'mongoose';
import Todo from '../models/Todo.js';

const router = express.Router();

// id가 ObjectId 형식이 아니면 mongoose가 CastError를 던져 500이 된다. 형식부터 걸러 400으로 답한다.
router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: '올바르지 않은 id 형식입니다.' });
  }
  next();
});

// 할일 생성.
router.post('/', async (req, res) => {
  // req.body를 통째로 넘기면 클라이언트가 done이나 _id를 주입할 수 있다. 정할 수 있는 것만 뽑는다.
  // express 5는 본문이 없으면 req.body를 undefined로 두므로 기본값이 필요하다.
  const { title, dueDate, priority } = req.body ?? {};

  try {
    const todo = await Todo.create({ title, dueDate, priority });
    res.status(201).json(todo);
  } catch (error) {
    // 잘못된 입력은 클라이언트 잘못이다. 그 외는 express 5가 알아서 500으로 넘긴다.
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    throw error;
  }
});

// 할일 목록 조회. 최신 생성순.
router.get('/', async (req, res) => {
  const todos = await Todo.find().sort({ createdAt: -1 });
  res.json(todos);
});

// 할일 단건 조회.
router.get('/:id', async (req, res) => {
  const todo = await Todo.findById(req.params.id);
  if (!todo) {
    return res.status(404).json({ message: '할일을 찾을 수 없습니다.' });
  }
  res.json(todo);
});

// 할일 부분 수정. 보낸 필드만 바뀐다.
router.patch('/:id', async (req, res) => {
  // 생성과 마찬가지로 정할 수 있는 것만 뽑는다. _id나 createdAt은 클라이언트가 건드릴 수 없다.
  const { title, done, dueDate, priority } = req.body ?? {};

  try {
    const todo = await Todo.findByIdAndUpdate(
      req.params.id,
      // mongoose가 undefined인 키는 빼고 보내므로 안 보낸 필드는 그대로 남는다.
      { title, done, dueDate, priority },
      // returnDocument: 'after'는 수정 후 문서를 돌려받기 위한 것이고,
      // runValidators가 없으면 수정할 때는 enum도 required도 검사되지 않는다.
      { returnDocument: 'after', runValidators: true },
    );
    if (!todo) {
      return res.status(404).json({ message: '할일을 찾을 수 없습니다.' });
    }
    res.json(todo);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    throw error;
  }
});

// 할일 삭제.
router.delete('/:id', async (req, res) => {
  const todo = await Todo.findByIdAndDelete(req.params.id);
  if (!todo) {
    return res.status(404).json({ message: '할일을 찾을 수 없습니다.' });
  }
  res.status(204).end();
});

export default router;
