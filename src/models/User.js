import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type : String,
        required : true
    },
    email: {
        type : String,
        required : true,
        unique : true,
        lowercase : true
    },
    passwordHash: {
        type : String,
        required : true
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    deletedAt: {
        type : Date,
        default: null
    }
},{
    timestamps : true
});

const User = mongoose.model("User",userSchema);
export default User;