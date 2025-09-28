import express from 'express';
import { universalSearch } from '../../controller/search/universalSearchController.js';

const router = express.Router();
router.get('/', universalSearch);
export default router;