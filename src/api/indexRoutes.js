const adminModuleIndexRoute = require("./admin/adminModuleIndex");

const authRoutes = require("./auth/authRoutes");

const indexRoutes = require("express").Router();

indexRoutes.use("/admin", adminModuleIndexRoute);

indexRoutes.use("/authenticate", authRoutes);

module.exports = indexRoutes