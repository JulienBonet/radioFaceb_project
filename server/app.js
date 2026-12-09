// server/app.js
import express from 'express';
import cors from 'cors';
import router from './src/router.js';
// utils
import parseTrustProxy from './src/utils/parseTrustProxy.js';

const app = express();

app.set('trust proxy', parseTrustProxy(process.env.TRUST_PROXY));

app.use(cors());
app.use(express.json());

app.use('/api', router);

export default app;
