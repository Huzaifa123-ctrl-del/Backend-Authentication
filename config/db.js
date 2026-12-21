import mongoose from "mongoose";

async function connectDb(cb){
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Mongoose connected");
        cb();
    } catch (error) {
        console.log("error found",error);
        process.exit(1);
    }
    

}
export default connectDb;