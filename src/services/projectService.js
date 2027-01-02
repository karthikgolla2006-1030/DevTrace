
import Project from '../models/Project.js';

export const createProjectService = async ({ ownerId, name, description }) => {

    // 1. Check whether the project already exists
    const existingProject = await Project.findOne({
        owner: ownerId,
        name: name,
        isDeleted: false
    });

    if (existingProject) {
        return null;
    }

    // 2. Create the project
    const newProject = await Project.create({
        owner: ownerId,
        name: name,
        description: description
    });

    return newProject;
};

export const getAllProjectsService = async ({ ownerId, skip, limit }) => {

    const projects = await Project.find({
        owner: ownerId,
        isDeleted: false
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    const totalProjects = await Project.countDocuments({
        owner: ownerId,
        isDeleted: false
    });

    return { projects, totalProjects };
};
export const getSingleProjectService = async ({ projectId, ownerId }) => {

    const project = await Project.findOne({
        _id: projectId,
        owner: ownerId,
        isDeleted: false
    });

    return project;
};

export const updateProjectService = async ({
    projectId,
    ownerId,
    updateData
}) => {

    const updatedProject = await Project.findOneAndUpdate(
        {
            _id: projectId,
            owner: ownerId,
            isDeleted: false
        },
        {
            $set: updateData
        },
        {
            new: true,
            runValidators: true
        }
    );

    return updatedProject;
};
export const deleteProjectService = async ({ projectId, ownerId }) => {

    const deletedProject = await Project.findOneAndUpdate(
        {
            _id: projectId,
            owner: ownerId,
            isDeleted: false
        },
        {
            $set: {
                isDeleted: true,
                deletedAt: new Date()
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    return deletedProject;
};
