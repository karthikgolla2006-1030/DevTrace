import User from '../models/User.js'
import bcrypt from 'bcryptjs';
import generateToken from '../utils/generateToken.js';
const registerUser = async(req,res)=>{
    const{name,email,password} = req.body ?? {};
    if(typeof name!=="string" ||
        typeof email!== "string"||
        typeof password!=="string"
    ){
        return res.status(400).json({
            success: false,
            message: "send valid type of name,email and password",
            data: null,
            error: {
                code: "INVALID_FIELD_TYPE"
            }
        })
    }
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    if(!normalizedName || !normalizedEmail || !password.trim()){
        return res.status(400).json({
            success: false,
            message: "name,email and password are required",
            data: null,
            error: {
                code: "MISSING_FIELDS"
            }
        })
    }
    if(password.length<8){
        return res.status(400).json({
            success: false,
            message: "password must be atleast 8 characters long",
            data: null,
            error: {
                code: "WEAK_PASSWORD"
            }
        })
    }
    if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
        success: false,
        message: "Password must not exceed 72 UTF-8 bytes",
        data: null,
        error: {
            code: "PASSWORD_TOO_LONG"
        }
    });
}
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
    return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
        data: null,
        error: {
            code: "INVALID_EMAIL"
        }
    });
}
    try{
const existingUser = await User.findOne({
        email : normalizedEmail
    })
    if(existingUser){
        return res.status(409).json({
            success: false,
            message: "An account with this email already exists.. Please log in",
            data: null,
            error: {
                code: "EMAIL_ALREADY_EXISTS"
            }
        })
    }
const passwordHash = await bcrypt.hash(password,10);
const user = await User.create({
    name: normalizedName,
    email: normalizedEmail,
    passwordHash: passwordHash
})
return res.status(201).json({
    success: true,
    message: "user created successfully",
    data: {
        user: {
            id: user._id,
            name: user.name,
            email: user.email
        }
    },
    error: null
});
    }
    catch(error){
        if(error.code===11000){
            return res.status(409).json({
                success: false,
                message: "An account already exists with this email",
                data: null,
                error: {
                    code: "EMAIL_ALREADY_EXISTS"
                }
            })
        }
        console.error("Registration error: ",error);
        return res.status(500).json({
            success: false,
            message: "internal server error",
            data: null,
            error: {
                code: "INTERNAL_SERVER_ERROR"
            }
        })
    }
}
const loginUser = async(req,res)=>{
    const {email,password} = req.body ?? {};
    if(
        typeof email!== "string"||
        typeof password!=="string"
    ){
        return res.status(400).json({
            success: false,
            message: "send valid type of email and password",
            data: null,
            error: {
                code: "INVALID_FIELD_TYPE"
            }
        })
    }
    const normalizedEmail = email.trim().toLowerCase();
    if( !normalizedEmail || !password.trim()){
        return res.status(400).json({
            success: false,
            message: "email and password are required",
            data: null,
            error: {
                code: "MISSING_FIELDS"
            }
        })
    }
    try{
        const realUser = await User.findOne({
        email : normalizedEmail,
        isDeleted: false
    })
    if(!realUser){
        return res.status(401).json({
            success: false,
            message: "Invalid email or Password",
            data: null,
            error: {
                code: "INVALID_CREDENTIALS"
            }
        })
    }
    const isPasswordCorrect = await bcrypt.compare(
        password,realUser.passwordHash
    )
    if(!isPasswordCorrect){
         return res.status(401).json({
            success: false,
            message: "Invalid email or Password",
            data: null,
            error: {
                code: "INVALID_CREDENTIALS"
            }
        })
    }
    const token = generateToken(realUser._id);
    res.cookie("token",token,{
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60*60*1000
    })
    return res.status(200).json({
        success: true,
        message: "login successful",
        data: {
            user: {
                id: realUser._id,
            name: realUser.name,
            email: realUser.email
            }
        },
        error: null
    })
    }
    catch(error){
        console.error("Login error: ",error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
            data: null,
            error: {
                code: "INTERNAL_SERVER_ERROR"
            }
        })
    }
}
const logoutUser = async(req,res)=>{
    res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax"
});
    return res.status(200).json({
        success: true,
        message: "Logout successful",
        data: null,
        error: null
    })
}
export {registerUser,loginUser,logoutUser};