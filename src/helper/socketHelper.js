const Redis = require('ioredis');
const model = require("../db/models");
const dbHelper = require('./dbHelper');

class SocketHelper {
    createRedisClients = () => {
        const url = process.env.REDIS_URL || 'redis://localhost:6379';
        const pub = new Redis(url);
        const sub = new Redis(url);
        const kv = new Redis(url);
        return { pub, sub, kv };
    };

    incrementPresence = async (Redis, userId) => {
        const key = `presence:count:${userId}`;
        const newCount = await Redis.incr(key);
        if (newCount === 1) await Redis.sadd('presence:online', userId);
        return newCount;
    };

    decrementPresence = async (Redis, userId) => {
        const key = `presence:count:${userId}`;
        const newCount = await Redis.decr(key);
        if (newCount <= 0) {
            await Redis.del(key);
            await Redis.srem('presence:online', userId);
        }
        return Math.max(0, newCount);
    };

    getOnlineUserIds = async (Redis) => {
        return await Redis.smembers('presence:online');
    };

    createDefaultMessageRepo = () => {
        const store = new Map();
        return {
            async create({ sender, reciver, message }) {
                const id = crypto.randomUUID();
                const createdAt = new Date().toISOString();
                const doc = { id, sender, reciver, message, createdAt };
                store.set(id, doc);
                console.log(" socketHelper doc :::::::::::::::::: ***************************************************************************", doc);
                return doc;
            },
        };
    };

    createDefaultUserRepo = () => {
        const users = new Map();
        return {
            async get(id) {
                return users.get(id) || null;
            },
            async bulkGet(ids) {
                return ids.map((id) => users.get(id) || { id, username: `User ${id}`/*, avatarLink: null*/ });
            },
        };
    };

    createGroup = async (io, socket, payload, userId) => {
        try {

            console.log(" payload :::::::::::: ", payload);

            const groupCreation = await model.group.create({ groupName: payload.groupName, createdBy: userId });

            console.log(" groupCreation :::::::::::: ", groupCreation);

            const groupMemberData = await payload.groupMemberData.userId.map((uId) => ({
                groupId: groupCreation.id,
                userId: uId,
                admin: false
            }));

            console.log(" groupMemberData :::::::::::: ", groupMemberData);

            await model.groupMember.bulkCreate(groupMemberData);

            const groupRoom = `group${groupCreation.id}`;
            await socket.join(groupRoom);

            socket.emit("group:created", { groupId: groupCreation.id, groupName: groupCreation.groupName });

            payload.groupMemberData.userId.map((uId) => {
                io.to(`user:${uId}`).emit("group:invited", ({
                    groupId: groupCreation.id,
                    groupName: groupCreation.groupName,
                }));
            });

            return groupCreation;

        } catch (error) {

        }
    };

    joinGroup = async (userId, socket, payload) => {
        try {
            await socket.join(`group${payload.groupId}`);

            console.log(`user ${userId} is joined group ${payload.groupId}`);

            socket.emit("group:joined", {
                success: true,
                message: `You have successfully joined group ${payload.groupId}`,
                GroupId: payload.groupId,
                userId
            });

            console.log("socket room in joinGroup ::::::::::::::::: ", socket.room)

            // ✅ Notify other group members (optional)
            socket.to(`group${payload.groupId}`).emit("group:userJoined", {
                message: `User ${userId} has joined the group`,
                groupId: payload.groupId,
                userId
            }); 
            
        } catch (error) {

        }
    };
};   

module.exports = new SocketHelper();







