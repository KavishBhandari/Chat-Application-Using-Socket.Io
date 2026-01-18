const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const randomstring = require("randomstring");

const ApiError = require("../utils/apiError");
const { statusCode, messages } = require("../utils/constant");

class CommonHelper {
    hashPassword = async (password) => {
        const genSalt = await bcrypt.genSalt(10)
        return await bcrypt.hash(password, genSalt);
    };

    verifyPassword = async (bodyPassword, savedPassword) => {
        if (!(await bcrypt.compare(bodyPassword, savedPassword))) {
            throw new ApiError(statusCode.BAD_REQUEST, messages.INVALID_CREDENTIAL);
        }
        return;
    };

    generateJwtToken = async (data) => {
        return jwt.sign(data, process.env.JWT_SECERT_KEY, {
            expiresIn: process.env.JWT_EXPIRE_TIME || "24h"
        });
    };

    verifyAuthToken = async (authToken, SECERT_KEY) => {
        return jwt.verify(authToken, SECERT_KEY);
    };

    generateOtp = async () => {
        return randomstring.generate({
            length: 6,
            charset: 'numeric'
        });
    };

    generatePassword = async () => {
        return randomstring.generate({
            length: 6,
        });
    };
};

module.exports = new CommonHelper();