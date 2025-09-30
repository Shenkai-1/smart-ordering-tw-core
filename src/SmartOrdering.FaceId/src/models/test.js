const canvas = require('canvas');
const faceapi = require('@vladmandic/face-api');
const tf = require('@tensorflow/tfjs-node');

async function processImage(imagePath) {
    const img = await canvas.loadImage(imagePath); // Load image into a canvas
    const tensor = tf.browser.fromPixels(img); // Convert image to Tensor

    const detections = await faceapi.detectAllFaces(tensor); // Detect faces
    console.log(detections); // Log the face detections
}