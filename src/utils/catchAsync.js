const responseHelper = require("../helper/responseHelper");
const { statusCode, messages } = require("./constant");

const catchAsync = (fn) => {
    return async (req, res, next) => {
        Promise.resolve(fn(req, res, next))
            .then(async () => {
                req.transaction && await req.transaction.commit();
            })
            .catch(async (error) => {
                req.transaction && await req.transaction.rollback();
                console.log("catchAsync Error :::::::::::", error);
                return responseHelper.sendErrorRes(
                    res,
                    error.statusCode ? error.statusCode : statusCode.BAD_REQUEST,
                    error.message ? error.message : messages.INTERNAL_SERVER_ERROR,
                    {}
                );
            });
    };
};
module.exports = catchAsync;