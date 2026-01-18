const statusCode = {
    SUCCESS : 200,
    UNAUTHORIZED : 401,
    BAD_REQUEST : 400,
    INTERNAL_SERVER_ERROR : 500
};

const messages = {
    INVALID_CREDENTIAL : "Please Enter Correct Credential.",
    INTERNAL_SERVER_ERROR: "Internal Server Error.",
    USER_ACCOUNT_NOT_EXIST: "User is not associated with this email, could you create new account.",
    UNAUTHORIZED: "User is not authenticated.",
    ACCOUNT_DOES_NOT_EXIST: "Your account doest not exist."
};

module.exports = {
    statusCode,
    messages
};