import { withMemoryFallback } from "./memoryModel.js";
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

const MongooseUser = mongoose.model('User', userSchema);
const { Model: User, MemoryDoc } = withMemoryFallback(MongooseUser); MemoryDoc.prototype.comparePassword = function (plain) { return bcrypt.compare(plain, this.password); }; MemoryDoc.prototype.beforeSave = async function () { if (!this.password.startsWith("$2")) this.password = await bcrypt.hash(this.password, 10); }; export default User;

