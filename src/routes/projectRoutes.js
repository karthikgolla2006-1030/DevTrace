import express from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import {createProject,getAllProjects,getSingleProject} from '../controllers/projectController.js';
 
const router = express.Router();

router.post('/',authMiddleware,createProject);
router.get('/',authMiddleware,getAllProjects);
router.get('/:projectId',authMiddleware,getSingleProject);

export default router;