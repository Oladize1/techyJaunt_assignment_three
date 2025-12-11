import express from 'express'
export const userRouter = express.Router()
import { login, register, forgetPassword, resetPassword } from '../controller/user.controller.js'

userRouter.post('/login', login)
userRouter.post('/register', register)
userRouter.post('/forget-password', forgetPassword)
userRouter.put('/reset-password', resetPassword)

