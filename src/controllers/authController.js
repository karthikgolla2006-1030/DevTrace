import User from '../models/User.js'
import bcrypt from 'bcryptjs';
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
export {registerUser};