const app = require('./src/app');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = require('./src/config/db');
connectDB()

const {connectRedis} = require('./src/config/redis');
connectRedis()


const PORT = 3000;

app.listen(PORT,() => {
    console.log(`Server is running on port ${PORT}`);
})