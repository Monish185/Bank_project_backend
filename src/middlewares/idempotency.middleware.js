const {client} = require('../config/redis')

const idempotencyMiddleware = async (req, res, next) => {
    const key = req.headers['idempotency-key'];

    if (!key) {
        return res.status(400).json({ message: "Idempotency key required" });
    }

    const existing = await client.get(key);

    if (existing) {
        return res.json(JSON.parse(existing));
    }

    const originalJson = res.json.bind(res);

    res.json = async (body) => {
        await client.set(key, JSON.stringify(body), {
            EX: 600
        });
        return originalJson(body);
    };

    next();
};

module.exports = {idempotencyMiddleware}