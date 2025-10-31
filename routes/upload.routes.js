import express from "express";
import path from 'path';
import {
    renderIndex,
    renderGallery,
    uploadApi,
    listImagesApi,
    deleteImageApi,
    uploadSingleHandler,
    upload,
} from '../controllers/upload.controller.js'


const router = express.Router();

// ejs pages 
router.get('/', renderIndex);
router.get('/gallery', renderGallery);


// from Post (server rendered from submits to this)

router.post('/uploads', upload.single("image"), uploadSingleHandler);

// api endpoints

router.post('/api/uploads', uploadApi);
router.get('/api/uploads', listImagesApi);
router.delete('/api/uploads/:id', deleteImageApi);


export default router;