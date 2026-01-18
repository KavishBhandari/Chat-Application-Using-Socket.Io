class ResponseHelper {
    sendSuccessRes = (res, statusCode = 200, message = "success", data = {}) => {
        return res.status(statusCode).send({
            success: true,
            message,
            data
        });
    };

    sendErrorRes = (res, statusCode=500, message="fail", data={}) => {
        return res.status(statusCode).send({
            success: false,
            message,
            data
        });
    };
};

module.exports = new ResponseHelper();