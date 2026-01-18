const chatRouter = require("express").Router();

chatRouter.get("/createChat", async(req, res)=> {
    return res.status(200).send({
        success : true,
        message : "Middleware working Fine."
    })
})

module.exports = chatRouter;