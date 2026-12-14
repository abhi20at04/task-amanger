import { withMemoryFallback } from "./memoryModel.js";
import mongoose from 'mongoose';

const todoSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dueDate: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
});

const MongooseTodo = mongoose.model('Todo', todoSchema);
const { Model: Todo } = withMemoryFallback(MongooseTodo); export default Todo;
