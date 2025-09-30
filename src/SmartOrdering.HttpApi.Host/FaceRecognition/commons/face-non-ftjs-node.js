// import face-api.js and canvas
import * as faceapi from 'face-api.js';
import * as canvas from 'canvas';
// Import necessary modules
import path from 'path';
import {fileURLToPath} from 'url';

// Recreate __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// patch canvas
const {Canvas, Image, ImageData} = canvas;
faceapi.env.monkeyPatch({Canvas, Image, ImageData});

// Initialize and load face-api models
const init = async () => {
    try {
        await loadModels();
    } catch (err) {
        console.error('Error loading Face API:', err);
    }
};

// Load pre-trained models from disk
export const loadModels = async () => {
    // Load models from disk with path [RootApp]/models
    const modelPath = path.join(__dirname, '../models');
    await faceapi.nets.ssdMobilenetv1.loadFromDisk(modelPath);
    await faceapi.nets.faceLandmark68Net.loadFromDisk(modelPath);
    await faceapi.nets.faceRecognitionNet.loadFromDisk(modelPath);
};

// export init as initFaceApi
export { init as initFaceApi };

// Function to detect face in an image
export const detectFace = async (imagePath) => {

    // Define options for face detection
    const options = new faceapi.SsdMobilenetv1Options({minConfidence: 0.1, maxResults: 10});
    // log error if tensorflow is not supported
    console.log('TensorFlow is not supported. Using face-api.js without tensorflow. This may be slower.');
    const img = await canvas.loadImage(imagePath);
    return faceapi.detectSingleFace(img, options)
        .withFaceLandmarks()
        .withFaceDescriptor();
};