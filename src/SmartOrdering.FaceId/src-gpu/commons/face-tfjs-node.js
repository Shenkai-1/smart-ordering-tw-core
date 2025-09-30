// Import face-api.js and tensorflow
// import * as tf from '@tensorflow/tfjs-node-gpu';
import * as faceapi from '@vladmandic/face-api/dist/face-api.node-gpu.js';

// Import necessary modules
import path from 'path';
import { fileURLToPath } from 'url';
import fs from "fs";

// Recreate __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
    
    // Ensure models are loaded
    if (!faceapi.nets.ssdMobilenetv1.params) {
        await loadModels();
    }
    
    console.log('Model loaded successfully');
    console.log('Detecting face in image:', imagePath);
    
    // Define options for face detection
    const options = new faceapi.SsdMobilenetv1Options({ minConfidence: 0.1, maxResults: 10 });
    const buffer = fs.readFileSync(imagePath);  // Read image file
    const decodeT = faceapi.tf.node.decodeImage(buffer, 3); // decode binary buffer to rgb tensor
    const expandT = faceapi.tf.expandDims(decodeT, 0); // add batch dimension to tensor
    return faceapi.detectSingleFace(expandT, options)  // Detect faces
        .withFaceLandmarks()
        .withFaceDescriptor();
};