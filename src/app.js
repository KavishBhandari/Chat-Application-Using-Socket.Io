require("dotenv").config();

const express = require("express");
const passport = require("passport");
const session = require("express-session");
const SequelizeStore = require("connect-session-sequelize")(session.Store);
const http = require("http");

require("./utils/passport")

const { sequelize } = require("./db/models");
const indexRoute = require("./api/indexRoutes");
const { initializeSocket } = require("./utils/socket");

const sessionStore = new SequelizeStore({
  db: sequelize,
});

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sync the session table if not exists
sessionStore.sync();

app.use(
  session({
    secret: process.env.SESSION_SECRET || "supersecret",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    proxy: true,
    cookie: {
      secure: false, // set true if https
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    },
  })
);
app.use(passport.initialize());
app.use(passport.session());

app.use("/api/v1", indexRoute);

app.use((req, res, next) => {
    return res.status(404).send({
        success: false,
        message: "Route Not Found."
    })
});

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

initializeSocket(server);

server.listen(PORT, () => {
    console.log(`server is starting at ${new Date().toISOString()}`);
    console.log(`server is running in Environment ${process.env.Environment}`);
    console.log(`server is listening on the ${PORT}`);
});//http://localhost:3000/api/v1/authenticate/auth  

//http://localhost:3000/api/v1/authenticate/auth/google/callback