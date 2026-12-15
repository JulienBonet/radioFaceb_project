import { Router } from 'express';
import { getSitemap } from '../controller/sitemapController.js';

const router = Router();

router.get('/', getSitemap);

export default router;
