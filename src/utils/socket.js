const socketIO = require("socket.io");

const { createAdapter } = require('@socket.io/redis-adapter');

const socketHelper = require("../helper/socketHelper");

const socketAuthMiddleware = require("../middleware/socketAuthMiddleware");

const testRedisConnection = require("./redisConnection");

let io;

async function initializeSocket(server) {
    io = new socketIO.Server(server, {
        transports: ["websocket"]
    });

    const data = socketHelper.createRedisClients(); //pub, sub, kv
    console.log("************* sub *************", data.sub);

    // Test Redis connection
    await testRedisConnection(data);

    const messageRepo = await socketHelper.createDefaultMessageRepo();
    const userRepo = await socketHelper.createDefaultUserRepo();
    const cors = { origin: true, credentials: true };

    io.adapter(createAdapter(data.pub, data.sub));

    io.use(socketAuthMiddleware(process.env.JWT_SOCKET_SECERET_KEY));

    io.on("connection", async (socket) => {

        try {

            console.log(" User Connected from server : ", socket.id);

            console.log("SocketUser ::::::::", socket?.user);

            const userId = socket.user.id;

            const username = socket.user?.name;

            // join personal room
            const room = `user:${userId}`;

            await socket.join(room);

            console.log(`✅ User ${userId} joined room user:${userId}`);

            await socketHelper.incrementPresence(data.kv, userId);

            const broadcastPresence = async () => {
                try {
                    const userIds = await socketHelper.getOnlineUserIds(data.kv);
                    const users = await userRepo.bulkGet(userIds);
                    io.emit('presence:update', users);
                } catch (error) {
                    console.log(" broadcastPresence error :::::::::::::::::", error);
                }
            };

            await broadcastPresence();

            let doc;

            socket.on('message:send', async (payload) => {

                try {
                    doc = await messageRepo.create({ sender: userId, reciver: payload.reciverId, message: payload.message });
                    console.log(" doc :::::::::::: ", doc);
                    //socket.emit('message:send', doc);//added now

                    // ack to sender
                    socket.emit('message:ack', { id: doc.id, createdAt: doc.createdAt });

                    // deliver to recipient's room
                    console.log("doc info ::::::::::::::::::::: ", "docId : " + doc.id + " message : " + doc.message + " doc.reciver : ", doc.reciver);

                    const outbound = {
                        id: doc.id,
                        sender: userId,
                        senderName: username,
                        message: doc.message,
                        createdAt: doc.createdAt
                    };

                    io.to(`user:${doc.reciver}`).emit('message:receive', outbound); //send to receiver

                    io.to(`user:${userId}`).emit('message:receive', outbound); // also deliver back to sender’s own room

                } catch (err) {
                    socket.emit('error', { code: 'PERSIST_FAIL' });
                    return;
                }
            });

            socket.on("group:create", async (payload) => {
                await socketHelper.createGroup(io, socket, payload, userId);
            });

            socket.on("group:join", async (payload) => {
                await socketHelper.joinGroup(userId, socket, payload);
            });

            socket.on("disconnect", () => {
                console.log(" user disconncted from server : ", socket.id)
            });

        } catch (error) {

        }
    });
    return io;
};

function getSocketIo() {
    if (!io) {
        throw new Error("socket has not been initialized.!!")
    }
};

module.exports = { initializeSocket, getSocketIo };
