import express from 'express'
import morgan from 'morgan'
import dotenv from 'dotenv'
dotenv.config()

import { connectDB } from './src/config/connectDB.js'
import { userRouter } from './src/routes/user.route.js'

const app = express()
const PORT = process.env.PORT || 4000

app.use(morgan('dev'))
app.use(express.json())

app.use('/api/auth', userRouter)

app.get('/test', (req, res)=> {
    res.send("Hello world")
})

const startApp = async() => {
    try {
        await connectDB(process.env.MONGO_URI)
        app.listen(PORT, ()=>{
            console.log(`Server listening on PORT ${PORT}`);
        })
    } catch (error) {
        console.log(error);
        process.exit(1)
    }
}

startApp()
