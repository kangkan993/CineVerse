const { createClient } = require('redis')

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASSWORD,
    socket: {
        host: 'redis-12376.c73.us-east-1-2.ec2.cloud.redislabs.com',
        port: 12376
    }
});

module.exports = redisClient

