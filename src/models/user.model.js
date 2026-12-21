import mongoose from "mongoose";
const userSchema=mongoose.Schema({
    userName:{type:String,required:true},
    email:{type:String,unique:true,trim:true,required:true},
    password:{type:String,trim:true,lowercase:true,required:true},
    verified:{type:Boolean,default:false}
})

export const userModel=mongoose.model("userModel",userSchema);