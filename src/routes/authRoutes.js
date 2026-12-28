import express from 'express';
import {registerUser} from '../controllers/authController.js';
import {loginUser} from '../controllers/authController.js'
import { logoutUser } from '../controllers/authController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();
router.post('/register',registerUser);
router.post('/login',loginUser);
router.post('/logout',logoutUser);

router.get('/profile',authMiddleware,(req,res)=>{
    return res.status(200).json({
        success: true,
        message: "Authenticated User",
        data: {
            user : req.user
        },
        error: null
    })
})


export default router;