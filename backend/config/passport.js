import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/User.js";
import Profile from "../models/Profile.js";

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_REDIRECT_URI,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;
        const fullName = profile.displayName; // ✅ Google name

        let user = await User.findOne({ email });

        if (!user) {
          // 🔹 create user
          user = await User.create({
            email,
            password: "GOOGLE_AUTH",
            role: "buyer",
          });

          // 🔹 create profile
          await Profile.create({
            userId: user._id,
            email,
            full_name: fullName,
          });
        } else {
          // 🔹 ensure profile exists
          const profileExists = await Profile.findOne({ userId: user._id });
          if (!profileExists) {
            await Profile.create({
              userId: user._id,
              email,
              full_name: fullName,
            });
          }
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

export default passport;