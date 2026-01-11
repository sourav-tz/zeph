import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    full_Name: {          
      type: String,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: false, // 🔥 Google users won't have password
    },

    // 🔐 Google OAuth field
    googleId: {
      type: String,
      unique: true,
      sparse: true, // allows multiple null values
    },

    role: {
      type: String,
      enum: ["buyer", "seller"],
      default: "buyer",
    },

    // 🔐 OTP fields
    otp: {
      type: String,
    },
    otpExpiry: {
      type: Date,
    },
  },
  { timestamps: true }
);

// 🔥 Validation: Either password OR googleId must exist
userSchema.pre("save", async function () {
  if (!this.password && !this.googleId) {
    throw new Error("User must have either password or googleId");
  }
});

const User = mongoose.model("User", userSchema);
export default User;