const { createClient } = require('redis');

const client = createClient({
    username: process.env.REDIS_USERNAME,
    password: process.env.REDIS_PASSWORD,
    socket: {
        host: 'redis-11633.crce182.ap-south-1-1.ec2.cloud.redislabs.com',
        port: 11633,
    }
});

client.on('error', (err) => {
    console.error('Redis Error:', err);
});

const connectRedis = async () => {
    if (!client.isOpen) {
        await client.connect();
        console.log('Redis connected');
    }
};

module.exports= {
    client,
    connectRedis
}