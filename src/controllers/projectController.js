import Project from '../models/Project.js';
console.log("CreateProject controller reached");
const createProject = async(req,res)=>{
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

export default createProject;