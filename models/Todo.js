// 할일 하나를 나타내는 스키마. 컬렉션 이름은 mongoose가 모델명을 복수화해 'todos'로 만든다.
import mongoose from 'mongoose';

const todoSchema = new mongoose.Schema(
  {
    // trim이 있어야 공백만 입력한 경우도 빈 문자열이 되어 required에 걸린다.
    title: { type: String, required: true, trim: true },
    done: { type: Boolean, default: false },
    // 기본값을 두지 않는다. null과 undefined 두 형태로 갈리면 조회 조건이 복잡해진다.
    dueDate: { type: Date },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  },
  { timestamps: true },
);

export default mongoose.model('Todo', todoSchema);
