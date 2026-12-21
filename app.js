import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import connectDb from "./config/db.js";
import auth from "./routes/auth.routes.js";

const app = express();

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", auth);

connectDb(() => {
  app.listen(3000, () => {
    console.log("the server is listening on http://localhost:3000");
  });
});
