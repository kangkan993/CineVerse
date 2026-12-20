const { createClient } = require('redis')

const redisClient = createClient(process.env.REDIS_URL ? {
    url: process.env.REDIS_URL,
    socket: { connectTimeout: 5000, reconnectStrategy: false }
} : {
    username: 'default',
    password: process.env.REDIS_PASSWORD,
    socket: {
        host: 'redis-12376.c73.us-east-1-2.ec2.cloud.redislabs.com',
        port: 12376
    }
});

redisClient.on("error", () => console.error("Redis connection error"))
module.exports = redisClient

