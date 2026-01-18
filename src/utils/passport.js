const passport = require("passport");
const OAuth2Strategy = require("passport-oauth2");

const model = require("../db/models");
const ApiError = require("./apiError");
const { statusCode, messages } = require("./constant");

passport.use(new OAuth2Strategy({
  authorizationURL: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenURL: 'https://oauth2.googleapis.com/token',
  clientID: process.env.clientID,
  clientSecret: process.env.clientSecret,
  callbackURL: "http://localhost:3000/api/v1/authenticate/auth/google/callback",//http://localhost:3000/auth/google/callback
  scope: ['openid', 'profile', 'email'],
  passReqToCallback: true
},
  async function (req, accessToken, refreshToken, params, cb) {

    try {

      const response = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      const userInfo = await response.json();

      console.log("userInfo**********", userInfo);

      if (userInfo.error) {
        console.error("Google API Error:", userInfo.error);
        return cb(new ApiError(statusCode.UNAUTHORIZED, userInfo.error.message), null);
      }

      const user = await model.user.findOne({
        where: {
          email: userInfo?.email
        }
      });
      console.log(" user *************", user);
      if (!user) {
        return cb(new ApiError(statusCode.BAD_REQUEST, messages.USER_ACCOUNT_NOT_EXIST), null);
      }

      return cb(null, user);

    } catch (error) {
      return cb(new ApiError(statusCode.INTERNAL_SERVER_ERROR, messages.INTERNAL_SERVER_ERROR), null);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id); // save only user.id in session
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await model.user.findByPk(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;