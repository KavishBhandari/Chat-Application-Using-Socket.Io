const commonHelper = require("../helper/commonHelper");
const dbHelper = require("../helper/dbHelper");
const ApiError = require("../utils/apiError");
const { statusCode, messages } = require("../utils/constant");
const model = require("../db/models");

const socketAuthMiddleware = () => {
    return async (socket, next) => {
        try {
            const headers = socket.handshake.headers;
            console.log("headers ::::::::::", headers);
            let token = null;

            if (headers /*&& headers.authorization?.startsWith("Bearer ")*/) {
                token = headers.authorization/*.split(" ")[1];*/
            }
            if (!token || token === null) {
                throw new ApiError(statusCode.BAD_REQUEST, messages.UNAUTHORIZED);
            }
            console.log("token ::::::::::", token);

            const payload = await commonHelper.verifyAuthToken(token, process.env.JWT_SOCKET_SECERET_KEY);

            console.log("socketMiddleware ::::::::::", payload);

            const validUser = await dbHelper.getData(
                model.user,
                { id: payload.id },
                ["id", "name", "email", "password"],
                true
            );

            if (!validUser) {
                throw new ApiError(statusCode.BAD_REQUEST, messages.ACCOUNT_DOES_NOT_EXIST);
            }

            console.log("socketMiddlewarevalidUser ::::::::::", validUser);

            socket.user = validUser;

            next();

        } catch (error) {
            next(new ApiError(
                error?.statusCode || statusCode.INTERNAL_SERVER_ERROR,
                error?.message || messages.INTERNAL_SERVER_ERROR
            ));
        }
    };
};

module.exports = socketAuthMiddleware;
