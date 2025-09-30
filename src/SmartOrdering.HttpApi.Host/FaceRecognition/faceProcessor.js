// Import the required modules using CommonJS syntax
// require('@tensorflow/tfjs-node'); // Import TensorFlow.js for Node
const canvas = require('canvas');
const faceapi = require('face-api.js');
const fs = require('fs');

// Patch the environment for Node.js to support canvas and image operations
const { Canvas, Image, ImageData } = canvas;
faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

// Initialize face-api.js with models
async function loadModels() {
    const MODEL_URL = './models';
    await faceapi.nets.ssdMobilenetv1.loadFromDisk(MODEL_URL);
    await faceapi.nets.faceLandmark68Net.loadFromDisk(MODEL_URL);
    await faceapi.nets.faceRecognitionNet.loadFromDisk(MODEL_URL);
}

// Process an image and extract face descriptors
async function processImage(imagePath) {
    const img = await canvas.loadImage(imagePath); // Correct way to load image in Node.js
    const detections = await faceapi
        .detectAllFaces(img)
        .withFaceLandmarks()
        .withFaceDescriptors();
    
    return detections.map((d) => ({
        box: d.detection.box,
        descriptor: d.descriptor,
    }));
}

// Main entry point
(async () => {
    await loadModels();
    const args = process.argv.slice(2);
    const imagePath = args[0];

    if (!fs.existsSync(imagePath)) {
        console.error('Image file does not exist:', imagePath);
        process.exit(1);
    }

    const results = await processImage(imagePath);
    
    // get descriptor
// Extracting only the descriptors
    const descriptors = results.map(face => face.descriptor);

    console.log(JSON.stringify(descriptors));
    
    // console.log(JSON.stringify(results)); // Output the results
})();