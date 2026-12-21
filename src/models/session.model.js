import mongoose from "mongoose";
const sessionSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "userModel",
      required: true,
    },
    refreshTokenHash: {
      type: String,
      required: [true, "refresh token was required"],
    },
    ip: {
      type: String,
      default: "unknown",
    },
    userAgent: {
      type: String,
      default: "unknown",
    },
    revoked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);
export const sessionModel = mongoose.model("sessionModels", sessionSchema);
