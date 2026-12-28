import jwt from 'jsonwebtoken'

const authMiddleware = (req,res,next) =>{
    const token = req.cookies?.token;

if(!token){
    return res.status(401).json({
        success: false,
        message: "Authentication required",
        data: null,
        error: {
            code: "TOKEN_MISSING"
        }
    })
}

try{
    const decoded = jwt.verify(token,process.env.JWT_SECRET);
    req.user = decoded;
    next();
}
catch(error){
    return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
        data: null,
        error: {
            code: "INVALID_TOKEN"
        }
    })
}
}

export default authMiddleware;