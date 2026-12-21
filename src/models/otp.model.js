import mongoose from "mongoose";
const otpSchema=new mongoose.Schema({
    email:{type:String,required:[true,"Email was needed for OTP"]},
    user:{type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:[true,"User was needed for OTP"]
    },
    otpHash:{type:String,required:[true,"otpHash was needed for OTP"]}
},{
    timestamps:true,
})
export const otpModel=mongoose.model("otpModel",otpSchema);