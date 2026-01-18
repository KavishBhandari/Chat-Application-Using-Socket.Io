const commonHelper = require("../../helper/commonHelper");
const ApiError = require("../../utils/apiError");
const { statusCode, messages } = require("../../utils/constant");
const model = require("../../db/models");
const dbHelper = require("../../helper/dbHelper");

class AuthHelper {
    isValidUser = async (email) => {
        const user = await dbHelper.getData(
            model.user,
            { email: email },
            ["id", "name", "email", "password"],
            true
        );
        if (!user) {
            throw new ApiError(statusCode.BAD_REQUEST, messages.ACCOUNT_DOES_NOT_EXIST);
        }
        return user;
    }
    verifyPassword = async (bodyPassword, savedPassword) => {
        
        await commonHelper.verifyPassword(bodyPassword, savedPassword);
    }
};

module.exports = new AuthHelper();