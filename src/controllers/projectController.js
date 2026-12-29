import Project from '../models/Project.js';
import mongoose from 'mongoose';
console.log("CreateProject controller reached");
export const createProject = async(req,res)=>{
    if(!req.body || typeof req.body!== "object" || Array.isArray(req.body)){
        return res.status(400).json({
            success: false,
            message: "Please provide valid request body",
            data: null,
            error: {
                code: "INVALID_REQUEST_BODY"
            }
        })
    }
    const {name,description} = req.body;
    if(typeof name!== "string" || (description!==undefined && typeof description!= "string")){
        return res.status(400).json({
            success: false,
            message: "Please enter name and description in a correct format",
            data: null,
            error: {
                code: "INVALID_FIELD_TYPE"
            }
        })
    }
    const normalizedName = name.trim();
    const normalizedDescription = description?.trim() || undefined;
    if(normalizedName===""){
        return res.status(400).json({
            success: false,
            message: "Name must be present",
            data: null,
            error: {
                code: "MISSING_PROJECT_NAME"
            }
        })
    }
    if(Object.keys(req.body).some(
        key => !["name","description"].includes(key)
    )){
        return res.status(400).json({
            success: false,
            message: "Please provide only valid fields",
            data: null,
            error: {
                code: "INVALID_REQUEST_FIELDS"
            }
        })
    }
    try{
        console.log("Before findOne");
        const existingProject = await Project.findOne({
        owner : req.user.userId,
        name : normalizedName,
        isDeleted: false
    });
    console.log("After findOne");
    if(existingProject){
        return res.status(409).json({
            success: false,
            message: "an active project with this name already exists",
            data: null,
            error: {
                code: "PROJECT_ALREADY_EXISTS"
            }
        })
    }
    const newProject = await Project.create({
        owner : req.user.userId,
        name: normalizedName,
        description: normalizedDescription
    })
    return res.status(201).json({
        success: true,
        message: "Project created successfully",
        data: {project:{
            id: newProject._id,
            name: newProject.name,
            description: newProject.description,
            createdAt: newProject.createdAt
        }},
        error: null
    })
    }
    catch(error){
        if(error.code===11000){
            return res.status(409).json({
                success: false,
                message: "Project already exists",
                data: null,
                error: {
                    code: "PROJECT_ALREADY_EXISTS"
                }
            })
        }
        console.error(error);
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
export const getAllProjects = async(req,res)=>{
  try{
     const rawPage = req.query.page;
   const rawLimit = req.query.limit;
   const page = rawPage===undefined? 1 : Number(rawPage);
   const limit = rawLimit===undefined? 10 : Number(rawLimit);
   if(!Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page<=0 || limit<=0){
        return res.status(400).json({
            success: false,
            message: "Page and limit must be positive integers",
            data: null,
            error: {
                code : "INVALID_PAGINATION_VALUES"
            }
        })
    }
    if(limit>100){
        return res.status(400).json({
            success: false,
            message: "limit should not exceed 100",
            data: null,
            error: {
                code: "LIMIT_EXCEEDED"
            }
        })
    }
    const skip = (page-1)*limit;
    const projects = await Project.find({
        owner : req.user.userId,
        isDeleted: false
    })
    .sort({createdAt: -1})
    .skip(skip)
    .limit(limit);
    const formattedProjects = projects.map(project => ({
    id: project._id,
    name: project.name,
    description: project.description,
    createdAt: project.createdAt
}));
    const totalProjects = await Project.countDocuments({
        owner: req.user.userId,
        isDeleted: false
    });
    const totalPages = Math.ceil(totalProjects/limit);
    return res.status(200).json({
        success: true,
        message: "Projects fetched successfully",
        data: {
            projects: formattedProjects,
            pagination: {
                currentPage: page,
                limit: limit,
                totalProjects: totalProjects,
                totalPages: totalPages
            }
        },
        error: null
    })
  }
   catch(error){
        console.error(error);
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
export const getSingleProject = async(req,res)=>{
    try{
        const projectId = req.params.projectId;
    if(!mongoose.isValidObjectId(projectId)){
        return res.status(400).json({
            success: false,
            message: "Please provide a valid projectId",
            data: null,
            error: {
                code: "INVALID_PROJECT_ID"
            }
        })
    }
    const project = await Project.findOne({
        _id: projectId,
        owner: req.user.userId,
        isDeleted: false
    });
    if(!project){
        return res.status(404).json({
            success: false,
            message: "project not found",
            data: null,
            error: {
                code: "PROJECT_NOT_FOUND"
            }
        })
    }
    const formattedProject = {
         id: project._id,
    name: project.name,
    description: project.description,
    createdAt: project.createdAt
    };
    return res.status(200).json({
        success: true,
        message: "Project fetched successfully",
        data: {
            project: formattedProject
        },
        error: null
    })
    }
    catch(error){
        console.error(error);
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
export const updateProject = async(req,res)=>{
     const projectId = req.params.projectId;
    if(!mongoose.isValidObjectId(projectId)){
        return res.status(400).json({
            success: false,
            message: "Please provide a valid projectId",
            data: null,
            error: {
                code: "INVALID_PROJECT_ID"
            }
        })
    }
    if (Object.keys(req.body ?? {}).length === 0) {
    return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update",
        data: null,
        error: {
            code: "EMPTY_UPDATE_BODY"
        }
    });
    }

    const allowedFields = ["name", "description"];

    const invalidFields = Object.keys(req.body).filter(
    field => !allowedFields.includes(field)
    );
    if(invalidFields.length>0){
        return res.status(400).json({
            success: false,
            message: "please provide valid fields",
            data: null,
            error: {
                code: "INVALID_FIELDS"
            }
        })
    }
    if("name" in req.body){
        if(typeof req.body.name!=="string"){
           return res.status(400).json({
            success: false,
            message: "Project name must be a string",
            data: null,
            error: {
                code: "INVALID_PROJECT_NAME"
            }
        });
        }
        const name = req.body.name.trim();
        if(name.length===0){
             return res.status(400).json({
            success: false,
            message: "Project name cannot be empty",
            data: null,
            error: {
                code: "MISSING_PROJECT_NAME"
            }
        });
        }
        req.body.name = name;
    }
    if("description" in req.body){
        if(typeof req.body.description !== "string"){
            return res.status(400).json({
            success: false,
            message: "Description must be a string",
            data: null,
            error: {
                code: "INVALID_PROJECT_DESCRIPTION"
            }
        });
        }
        req.body.description = req.body.description.trim();
    }
    const updateData = {};
    if("name" in req.body){
        updateData.name = req.body.name;
    }
    if("description" in req.body){
        updateData.description = req.body.description;
    }
    try{
        const updatedProject = await Project.findOneAndUpdate(
    {
        owner: req.user.userId,
        _id: projectId,
        isDeleted: false
    },
    { $set: updateData },
    { new: true, runValidators: true }
);
if (!updatedProject) {
    return res.status(404).json({
        success: false,
        message: "Project not found",
        data: null,
        error: {
            code: "PROJECT_NOT_FOUND"
        }
    });
}
const formattedProject = {
    id: updatedProject._id,
    name: updatedProject.name,
    description: updatedProject.description,
    createdAt: updatedProject.createdAt
};
    return res.status(200).json({
        success: true,
        message: "Project updated successfully",
        data: {
            project: formattedProject
        },
        error: null
    })
    }
    catch(error){
        if(error.code===11000){
            return res.status(409).json({
             "success": false,
             "message": "A project with this name already exists",
             "data": null,
             "error": {
            "code": "PROJECT_ALREADY_EXISTS"
            }
          })
        }
        console.error(error);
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
export const deleteProject = async(req,res)=>{
    const projectId = req.params.projectId;
    if(!mongoose.isValidObjectId(projectId)){
        return res.status(400).json({
            success: false,
            message: "Please provide a valid projectId",
            data: null,
            error: {
                code: "INVALID_PROJECT_ID"
            }
        })
    }
    try{
        const projectToDelete = await Project.findOneAndUpdate({
        owner: req.user.userId,
        _id: projectId,
        isDeleted: false
    },
    {$set: {isDeleted: true, deletedAt: new Date()}},
    {new: true, runValidators: true}
);
if (!projectToDelete) {
    return res.status(404).json({
        success: false,
        message: "Project not found",
        data: null,
        error: {
            code: "PROJECT_NOT_FOUND"
        }
    });
}
const formattedProject = {
    id: projectToDelete._id,
    name: projectToDelete.name
}
return res.status(200).json({
    success: true,
    message: "Project is soft-deleted successfully",
    data: {
        project: formattedProject
    },
    error: null
});
    }
    catch(error){
        console.error("Delete project error:", error);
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
