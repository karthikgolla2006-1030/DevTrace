import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    deletedAt: {
        type: Date,
        default: null
    }
},{
    timestamps: true
});

projectSchema.index(
    {owner: 1, name: 1},
    {
        unique: true,
        partialFilterExpression: {
            isDeleted: false
        }
    }
);

const Project = mongoose.model("Project",projectSchema);
export default Project;