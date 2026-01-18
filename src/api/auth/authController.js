const commonHelper = require("../../helper/commonHelper");
const responseHelper = require("../../helper/responseHelper");
const { statusCode, messages } = require("../../utils/constant");

const userHelper = require("./authHelper");

class AuthController {
    signIn = async (req, res, next) => {

        const isValidUser = await userHelper.isValidUser(req.body.email);

        await userHelper.verifyPassword(req.body.password, isValidUser.password);

        const token = await commonHelper.generateJwtToken({id:isValidUser.id});

        isValidUser.token = token;

        return responseHelper.sendSuccessRes(
            res,
            statusCode.SUCCESS,
            messages.SIGN_IN_SUCCESS,
            isValidUser
        );
    }
};

module.exports = new AuthController();