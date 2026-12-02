// server/app.js
import express from 'express';
import cors from 'cors';
import router from './src/router.js';

const app = express();

const trustProxy = process.env.TRUST_PROXY || false;
app.set('trust proxy', trustProxy);
app.use(cors());
app.use(express.json());

app.use('/api', router);

export default app;
