const responseHelper = require("../helper/responseHelper");
const { statusCode, messages } = require("../utils/constant");
const commonHelper = require("../helper/commonHelper");
const dbHelper = require("../helper/dbHelper");
const model = require("../db/models");
const ApiError = require("../utils/apiError");

const tokenBasedMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader?.startsWith("Bearer ")) {
            throw new ApiError(statusCode.UNAUTHORIZED, messages.UNAUTHORIZED);
        }

        const token = authHeader.split(" ")[1];

        const verifyPaylod = await commonHelper.verifyAuthToken(token, process.env.JWT_SECERT_KEY);

        const validUser = await dbHelper.getData(
            model.user,
            { id: verifyPaylod.id },
            ["name", "email", "password"],
            true
        );

        if (!validUser) {
            throw new ApiError(statusCode.BAD_REQUEST, messages.ACCOUNT_DOES_NOT_EXIST);
        }

        req.user = validUser.dataValues;

        next();

    } catch (error) {
        responseHelper.sendErrorRes(
            res,
            statusCode.BAD_REQUEST,
            messages.INTERNAL_SERVER_ERROR,
            {}
        );
    }
};

module.exports = tokenBasedMiddleware;