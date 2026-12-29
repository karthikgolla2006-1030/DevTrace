import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import {createProject,getAllProjects} from '../controllers/projectController.js';
 
const router = express.Router();

router.post('/',authMiddleware,createProject);
router.get('/',authMiddleware,getAllProjects);

export default router;