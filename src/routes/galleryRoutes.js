const express = require('express');
const multer = require('multer');
const { uploadGalleryFile, listGalleryItems } = require('../controllers/galleryController');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

// Upload gallery file
router.post('/gallery/upload', upload.single('file'), uploadGalleryFile);

// List gallery items for a team
router.get('/gallery/list/:teamId', listGalleryItems);

module.exports = router;