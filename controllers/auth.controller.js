import { userModel } from "../src/models/user.model.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { sessionModel } from "../src/models/session.model.js";
import sendEmail from "../src/services/email.service.js";
import { otpModel } from "../src/models/otp.model.js";
import { generateOtp } from "../utils/utils.js";
import { getOtpHtml } from "../utils/utils.js";
// CHANGE: triggerAsyncId wali faltu import hata di

export async function register(req, res) {
  // CHANGE: ter ki jagah register kia
  const { userName, email, password } = req.body;
  try {
    const isExistingUser = await userModel.findOne({
      $or: [{ userName }, { email }],
    });
    if (isExistingUser) {
      return res.status(409).json({ message: "User already exists" });
    }
    const hash = crypto.createHash("sha256").update(password).digest("hex");
    const user = await userModel.create({
      email: email,
      userName: userName,
      password: hash,
    });
    const otp = generateOtp();
    const html = getOtpHtml(otp);
    const otpHash = crypto
      .createHash("sha256")
      .update(String(otp))
      .digest("hex"); // CHANGE: String(otp) lagaya
    await otpModel.create({
      email,
      otpHash,
      user: user._id, // CHANGE: createUser._id galat tha, user._id kia
    });
    await sendEmail(email, "verification email", html);
    return res.status(201).json({
      message: "User created successfully",
      user: {
        email: user.email,
        userName: user.userName,
        verified: user.verified,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function verifyEmail(req, res) {
  const { otp, email } = req.body;
  try {
    const otpHash = crypto
      .createHash("sha256")
      .update(String(otp))
      .digest("hex"); // CHANGE: String(otp) lagaya
    const otpDoc = await otpModel.findOne({
      email,
      otpHash,
    });
    if (!otpDoc) {
      return res.status(404).json({
        message: "Invalid otp not found",
      });
    }
    const user = await userModel.findByIdAndUpdate(
      otpDoc.user,
      { verified: true },
      { new: true },
    );
    await otpModel.deleteMany({
      user: otpDoc.user,
    });
    return res.status(200).json({
      message: "User verified successfully",
      user: {
        email: user.email,
        verified: user.verified,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function login(req, res) {
  const { email, password } = req.body;
  try {
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "Token was not found in server" });
    }
    if (!user.verified) {
      return res.status(403).json({ message: "User not verified" });
    }
    const hash = crypto.createHash("sha256").update(password).digest("hex");
    const isValidUser = hash === user.password;
    if (!isValidUser) {
      return res.status(400).json({ message: "Password was not matched" });
    }
    // CHANGE: jwt.sign ka order theek kia, pehle {id} phir secret
    const refreshToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");
    const session = await sessionModel.create({
      userId: user._id,
      refreshTokenHash,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });
    const accessToken = jwt.sign(
      { id: user._id, sessionId: session._id },
      process.env.JWT_SECRET,
      { expiresIn: "15m" },
    );
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.status(200).json({
      message: "User login successfully",
      user: {
        email: user.email,
        userName: user.userName,
        verified: user.verified,
      },
      accessToken,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function refreshToken(req, res) {
  const token = req.cookies.refreshToken;
  try {
    if (!token) {
      return res
        .status(401)
        .json({ message: "token was not found in refreshToken" });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const session = await sessionModel.findOne({
      refreshTokenHash,
      revoked: false,
    });
    if (!session) {
      return res.status(404).json({ message: "refreshToken was not found" });
    }
    // CHANGE: decoded._id galat tha, decoded.id kia + sessionId bhi dala login ki tarah
    const accessToken = jwt.sign(
      { id: decoded.id, sessionId: session._id },
      process.env.JWT_SECRET,
      { expiresIn: "15m" },
    );
    const newRefreshToken = jwt.sign(
      { id: decoded.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    const newRefreshTokenHash = crypto
      .createHash("sha256")
      .update(newRefreshToken)
      .digest("hex");
    session.refreshTokenHash = newRefreshTokenHash; // CHANGE: newRefreshTokenHash ki jagah refreshTokenHash kia
    await session.save();
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.status(200).json({
      message: "refreshToken was restored",
      accessToken,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function logout(req, res) {
  const token = req.cookies.refreshToken;
  try {
    if (!token) {
      return res.status(200).json({ message: "user logout successfully" }); // CHANGE: token na ho to bhi logout hi hai
    }
    const refreshTokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");


    const session = await sessionModel.findOne({
      refreshTokenHash,
      revoked: false,
    });


    if (session) {
      // CHANGE: session na mile to error ki jagah cookie clear karo
      session.revoked = true;
      await session.save();
    }
    res.clearCookie("refreshToken", {
      httpOnly: true,
      sameSite: "strict",
      secure: false,
    });
    return res.status(200).json({ message: "user logout successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

export async function logoutAll(req, res) {
  const token = req.cookies.refreshToken;
  try {
    if (!token) {
      return res
        .status(401)
        .json({ message: "Invalid token, pehle login karo" }); // CHANGE: message clear kia
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);


    const result = await sessionModel.updateMany(
      { userId: decoded.id, revoked: false },
      { revoked: true },
    );


    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
    });
    return res.status(200).json({ message: "User logout from all devices" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}
