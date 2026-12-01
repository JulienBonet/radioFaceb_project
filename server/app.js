// server/app.js
import express from 'express';
import cors from 'cors';
import router from './src/router.js';

const app = express();

app.set('trust proxy', '172.20.0.6');
app.use(cors());
app.use(express.json());

app.use('/api', router);

export default app;
