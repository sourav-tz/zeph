import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/User.js";
import Profile from "../models/Profile.js";

/* ================= ENV VARIABLES ================= */
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_CALLBACK_URL = process.env.GOOGLE_CALLBACK_URL || 
  "http://localhost:5005/api/auth/google/callback";

console.log("🔐 Passport Google Strategy loaded");

/* ================= GOOGLE OAUTH STRATEGY ================= */
passport.use(
  new GoogleStrategy(
    {
      clientID: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      callbackURL: GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        console.log("🔐 Google OAuth Profile received:", {
          id: profile.id,
          email: profile.emails?.[0]?.value,
          name: profile.displayName,
          picture: profile.photos?.[0]?.value,
        });

        const email = profile.emails?.[0]?.value;
        const googleId = profile.id; // 🔥 Google ID

        if (!email) {
          console.error("❌ No email from Google profile");
          return done(new Error("No email from Google"), null);
        }

        // Check if user already exists
        let user = await User.findOne({ email });

        if (user) {
          /* ========================================
             EXISTING USER - Update with Google ID
          ======================================== */
          if (!user.googleId) {
            console.log("✅ Updating existing user with Google ID:", email);
            user.googleId = googleId;
            
            // Remove password for Google users (migration)
            if (user.password) {
              user.password = undefined;
            }
            
            await user.save();
          } else {
            console.log("✅ Existing Google user logged in:", email);
          }

          // Check if profile exists, create if missing
          let userProfile = await Profile.findOne({ userId: user._id });
          if (!userProfile) {
            console.log("⚠️ Profile missing, creating...");
            await Profile.create({
              userId: user._id,
              full_name: profile.displayName || profile.name?.givenName || email.split("@")[0],
              email: email,
              phone: "",
              address: "",
              avatar_url: profile.photos?.[0]?.value || "",
            });
          }
        } else {
          /* ========================================
             NEW USER - Create with Google ID
          ======================================== */
          console.log("✅ Creating new Google user:", email);
          
          user = await User.create({
            email: email,
            googleId: googleId, // 🔥 SAVE GOOGLE ID
            role: "buyer",
            // NO password field for Google users
          });

          // Create profile with Google data
          await Profile.create({
            userId: user._id,
            full_name: profile.displayName || profile.name?.givenName || email.split("@")[0],
            email: email,
            phone: "",
            address: "",
            avatar_url: profile.photos?.[0]?.value || "",
          });

          console.log("✅ Profile created for new Google user");
        }

        // Return user to passport
        return done(null, user);
      } catch (err) {
        console.error("❌ Google OAuth Strategy error:", err);
        return done(err, null);
      }
    }
  )
);

/* ================= SERIALIZE / DESERIALIZE ================= */
// Required by passport (even though we use JWT, not sessions)

passport.serializeUser((user, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

export default passport;