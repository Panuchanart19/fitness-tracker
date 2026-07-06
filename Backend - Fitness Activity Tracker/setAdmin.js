import mongoose from 'mongoose'
import User from './models/User.js'
import dotenv from 'dotenv'
dotenv.config()

await mongoose.connect(process.env.MONGO_URI)

const updated = await User.findOneAndUpdate(
  { email: 'panuchanart2548@gmail.com' },
  { role: 'admin' },
  { new: true }
)

console.log('✅ อัพเดทแล้ว:', updated.username, '→ role:', updated.role)
process.exit()