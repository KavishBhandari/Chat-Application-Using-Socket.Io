const passport = require("passport");

const responseHelper = require("../helper/responseHelper");
const { statusCode, messages } = require("../utils/constant");

const authTokenValidator = async (req, res, next) => {
    try {
        passport.authenticate("oauth2", { session: true }, async (err, user) => {
            if (err) {
                console.error("Passport authTokenValidator Error ::::::::::::::::::", err);
                return responseHelper.sendErrorRes(
                    res,
                    statusCode.INTERNAL_SERVER_ERROR,
                    messages.INTERNAL_SERVER_ERROR,
                    {}
                );
            }
            console.log(" authTokenValidator user ::::::::::::::::::: ", user);
            if (!user) {
                return responseHelper.sendErrorRes(
                    res,
                    statusCode.UNAUTHORIZED,
                    messages.UNAUTHORIZED,
                    {}
                );
            }
            console.log("user authtokenValidator **************", user)
            req.user = user.dataValues;
            next();
        })(req, res, next);

    } catch (error) {
        console.error("OAuth Error:", error);
        return responseHelper.sendErrorRes(
            res,
            statusCode.INTERNAL_SERVER_ERROR,
            messages.INTERNAL_SERVER_ERROR,
            {}
        );
    }
};

module.exports = authTokenValidator;