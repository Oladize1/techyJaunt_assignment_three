import { User } from "../models/User.js"
import bcrypt from "bcryptjs";

export const login = async(req, res) => {
    try {
        const {email, password} = req.body
        if (!email || !password) {
            return res.status(400).json("All fields are required")
        }
        const checkUser = await User.findOne({email})
        if (!checkUser) {
            return res.status(404).json("Invalid credentials")
        }
        const checkPassword = await bcrypt.compare(password, checkUser.password)
        if (!checkPassword) {
            return res.status(400).json("Invalid credentials")
        }
        return res.status(200).json({
            message: "user log in successfully",
            name: checkUser.name,
            email: checkUser.email})
    } catch (error) {
        console.log(error);
        return res.status(500).json("Internal Server Error")
    }
}

export const register = async(req, res) => {
    try {
        const {name, email, password} = req.body
        if (!name || !email || !password) {
            return res.status(400).json("All fields are required")
        }

        const userExist = await User.findOne({email})
        if (userExist) {
            return res.status(403).json('User already exist')
        }

        if (password.length < 6 || password.length > 10) {
            return res.status(400).json('Password length ranges from 6 to 10 character')
        }

        const hashPassword = await bcrypt.hash(password, 10)
        const newUser = new User({
            name,
            email,
            password: hashPassword
        })
        await newUser.save()
        return res.status(201).json('Account created successfully')
    } catch (error) {
        console.log(error);
        return res.status(500).json("Internal Server Error")
    }
}

export const forgetPassword = async(req, res) => {
    try {
        const {email} = req.body
        if (!email) {
            return res.status(400).json("All fields are required")
        }
        const user = await User.findOne({email})
        if (!user) {
            return res.status(404).json("User not found")
        }
        const otp = Math.floor(100000 + Math.random() * 900000).toString()
        const otpExpired = Date.now() + (5 * 60 * 1000)
        user.otp = otp
        user.otpExpired = otpExpired
        await user.save()
        return res.status(200).json({message: "otp send successfully", otp})
    } catch (error) {
        console.log(error);
        return res.status(500).json("Internal Server Error")
    }
}

export const resetPassword = async(req, res) => {
    try {
        const {email, otp, password} = req.body
        if (!email || !otp || !password) {
            return res.status(400).json('All fields are required')
        }
        const checkUser = await User.findOne({email})
        if (!checkUser) {
            return res.status(400).json("Invalid credentials")
        }
        if (checkUser.otp !== otp) {
            return res.status(403).json("Invalid OTP")
        }
        const currentTime = Date.now()
        if (currentTime >= checkUser.otpExpired) {
            return res.status(403).json('Token Expired')
        }
        if (password.length < 6 || password.length > 10) {
            return res.status(400).json('Password length ranges from 6 to 10 character')
        }
        const hashPassword = await bcrypt.hash(password, 10)
        checkUser.password = hashPassword
        checkUser.otp = null
        checkUser.otpExpired = null
        await checkUser.save()
        return res.status(200).json("Password Updated Successfully")
    } catch (error) {
        console.log(error);
        return res.status(500).json("Internal Server Error")
    }
}