import multer from 'multer';
import path from 'path';
import fs from 'fs';
import ImageModel from '../models/Images.model.js';

// Ensure uploads directory exists
const uploadDir = path.join(path.resolve(), 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Multer configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname);
        const base = path.basename(file.originalname, ext).replace(/\s+/g, '_');
        cb(null, `${Date.now()}-${base}${ext}`);
    }
});

// Accept only image files
function fileFilter(req, file, cb) {
    const allowed = /jpeg|jpg|png|gif/;
    const ext = path.extname(file.originalname).toLowerCase();
    const mimetypeOK = allowed.test(file.mimetype);
    const extOK = allowed.test(ext);
    if (mimetypeOK && extOK) cb(null, true);
    else cb(new Error('Only image files (jpeg, jpg, png, gif) are allowed'));
}

// File size limit: 5 MB
const limits = { fileSize: 5 * 1024 * 1024 };

export const upload = multer({ storage, fileFilter, limits });

// -------------------- CONTROLLERS --------------------

// Home Page
export async function renderIndex(req, res, next) {
    try {
        res.render('index', { baseUrl: process.env.BASE_URL || '' });
    } catch (err) {
        next(err);
    }
}

// Gallery Page
export async function renderGallery(req, res, next) {
    try {
        const images = await ImageModel.find().sort({ createdAt: -1 }).limit(100);
        res.render('gallery', { images, baseUrl: process.env.BASE_URL || '' });
    } catch (err) {
        next(err);
    }
}

// Upload (form)
export async function uploadSingleHandler(req, res, next) {
    try {
        if (!req.file)
            return res.status(400).send({ message: 'No file uploaded' });

        const file = req.file;
        const url = `${process.env.BASE_URL || ''}/uploads/${file.filename}`;

        const imageDoc = new ImageModel({
            filename: file.filename,
            originalName: file.originalname, // ✅ corrected spelling
            mimetype: file.mimetype,
            size: file.size,
            url
        });

        await imageDoc.save();

        // For API requests
        if (req.xhr || req.headers.accept?.includes('application/json')) {
            res.json({ message: 'Uploaded', image: imageDoc });
        } else {
            res.redirect('/gallery');
        }
    } catch (err) {
        next(err);
    }
}

// REST API (for React or Postman)
export const uploadApi = [
    upload.single('image'),
    uploadSingleHandler
];

// List Images (API)
export async function listImagesApi(req, res, next) {
    try {
        const images = await ImageModel.find().sort({ createdAt: -1 }).limit(500);
        res.json(images);
    } catch (err) {
        next(err);
    }
}

// Delete Image (API)
export async function deleteImageApi(req, res, next) {
    try {
        const id = req.params.id;
        const doc = await ImageModel.findByIdAndDelete(id);

        if (!doc)
            return res.status(404).json({ message: 'Not found' });

        const filePath = path.join(uploadDir, doc.filename);
        fs.unlink(filePath, (err) => {
            if (err) console.warn('Failed delete file:', err);
        });

        res.json({ message: 'Deleted', id });
    } catch (err) {
        next(err);
    }
}
