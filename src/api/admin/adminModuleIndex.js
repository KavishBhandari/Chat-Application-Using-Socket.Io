const authTokenValidator = require("../../middleware/authenticationMiddleware");

const chatRoutes = require("./chat/chatRoutes");

const adminModuleIndexRoute = require("express").Router();

adminModuleIndexRoute.use("/chat", authTokenValidator,  chatRoutes);

module.exports = adminModuleIndexRoute;