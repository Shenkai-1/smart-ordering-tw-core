// import { Router } from 'express';
import pkg from 'express';
import { upload, removeFile } from './init.js';
import { detectFace } from './face-tfjs-node.js';

const { Router } = pkg;

// Create a new router
export const router = Router();

// Shared validation function
const validateRequest = (req) => {
    const errors = [];

    if (!req.headers['x-subscription-key']) {
        errors.push({ status: 401, message: 'Unauthorized' });
    } else if (req.headers['x-subscription-key'] !== '1q2w3e*') {
        errors.push({ status: 403, message: 'Forbidden' });
    }

    if (!req.file) {
        errors.push({ status: 400, message: 'No file uploaded.' });
    } else if (!['image/jpeg', 'image/png', 'image/gif'].includes(req.file.mimetype)) {
        errors.push({ status: 400, message: `Unsupported image format: ${req.file.mimetype}` });
    }

    return errors;
};

// Default GET route
router.get('/', (req, res) => {
    res.send('Face recognition API');
});

// API to detect face
router.post('/face/detect', upload.single('image'), async (req, res) => {
    const errors = validateRequest(req);
    if (errors.length > 0) {
        const error = errors[0]; // Send the first error
        return res.status(error.status).send({ error: error.message });
    }

    try {
        const detection = await detectFace(req.file.path); // Assume detectFace is imported
        res.json(detection);
    } catch (error) {
        console.error('Error processing image:', error.message);
        res.status(500).send({ error: 'Error processing image: ' + error.message });
    } finally {
        removeFile(req.file.path); // Assume removeFile is imported
    }
});

// API to get face descriptor
router.post('/face/descriptor', upload.single('image'), async (req, res) => {
    const errors = validateRequest(req);
    if (errors.length > 0) {
        const error = errors[0]; // Send the first error
        return res.status(error.status).send({ error: error.message });
    }

    try {
        const detection = await detectFace(req.file.path); // Assume detectFace is imported
        res.json(detection.descriptor);
    } catch (error) {
        console.error('Error processing image:', error.message);
        res.status(500).send({ error: 'Error processing image: ' + error.message });
    } finally {
        removeFile(req.file.path); // Assume removeFile is imported
    }
});

export default router;