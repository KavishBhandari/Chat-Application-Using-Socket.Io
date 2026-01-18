const authRoutes = require("express").Router();

const passport = require("passport");

const authController = require("./authController");
const catchAsync = require("../../utils/catchAsync");

authRoutes.get("/auth", passport.authenticate("oauth2", {
  response_type: 'code',
  scope: ["openid", "profile", "email"],
  prompt: "consent",
  accessType: "offline"
}));

// Step 2: Handle callback
/*authRoutes.get(
  "/auth/google/callback",
  passport.authenticate("oauth2", { failureRedirect: "/login", session: false }),
  (req, res) => {
    res.send("Google login successful");
  }
//authTokenValidator
);*/

authRoutes.get(
  "/auth/google/callback",
  (req, res, next) => {
    passport.authenticate("oauth2", { session: true }, (err, user, info) => {
      if (err || !user) {
        return res.status(401).json({
          success: false,
          message: "Google login failed",
          error: info || err,
        });
      }

      return res.status(200).json({
        success: true,
        message: "Google login successful",
        //user,
      });
    })(req, res, next);
  }
);

authRoutes.post("/signIn", catchAsync(authController.signIn));


module.exports = authRoutes;