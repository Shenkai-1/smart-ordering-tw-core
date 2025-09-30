// Description: Face detection and recognition using face-api.js
// import * as faceapi from 'face-api.js';

// Global initialization
let faceApiInitialized = false;
let videoInitialized = false;
let detectionLoopRunning = false;
window.isVideoStarted = false;


async function loadModels() {
  try {
    await faceapi.nets.ssdMobilenetv1.loadFromUri('/models');
    await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
    await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
    console.log("Models loaded successfully.");
    faceApiInitialized = true;
  }
  catch (error) {
    console.error("Error loading models:", error);
    faceApiInitialized = false;
  }

}

async function startVideo(elementId) {
  if (isVideoStarted) return; // Prevent multiple calls
  window.isVideoStarted = true;

  const video = document.getElementById(elementId);
  if(!video) {
    console.error("Video element not found.");
    return;
  }

  try {
    video.srcObject = await navigator.mediaDevices.getUserMedia({video: {}});
    video.play();
    videoInitialized = true;
    // set camera support flag
    // window.cameraSupported = true;
  } catch (error) {
    console.error("Error accessing the webcam:", error);
    videoInitialized = false;
    // set camera support flag
    // window.cameraSupported = false;
  }
}

function stopVideoStream(elementId) {
  const videoElement = document.getElementById(elementId);
  
  if(!videoElement) {
    console.error("Video element not found.");
    return;
  }
  
  
  if (videoElement.srcObject) {
    const stream = videoElement.srcObject;
    const tracks = stream.getTracks(); // Get all media tracks

    // Stop each track
    tracks.forEach(track => track.stop());

    // Remove the stream from the video element
    videoElement.srcObject = null;
    
    window.isVideoStarted = false;
  }
}

// autodetect face and draw bounding box
async function detectFaceAndDrawBoundary(elementId) {
  // Ensure models and video are initialized
  const initialize = async () => {
    if (!faceApiInitialized) await loadModels();
    if (!videoInitialized) await startVideo(elementId);
  };

  await initialize();

  const video = document.getElementById(elementId);
  if (!video) {
    console.error("Video element not found.");
    return;
  }

  // Ensure the video is loaded and playing
  if (video.readyState < 2) { // READY_STATE 2: HAVE_CURRENT_DATA
    await new Promise((resolve) => {
      video.onloadeddata = () => resolve();
    });
  }

  // Create or reuse the canvas
  let canvas = document.querySelector('.overlay-canvas');
  if (!canvas) {
    canvas = faceapi.createCanvasFromMedia(video);
    canvas.classList.add('overlay-canvas');
    document.querySelector('.video-container').append(canvas);
  }

  // Set canvas size to match video
  const setCanvasSize = () => {
    const displaySize = { width: video.videoWidth, height: video.videoHeight };
    canvas.width = displaySize.width;
    canvas.height = displaySize.height;
    faceapi.matchDimensions(canvas, displaySize);
  };

  // Update canvas dimensions initially and on resize
  setCanvasSize();
  window.addEventListener('resize', setCanvasSize);

  // Continuous detection loop
  const detectionInterval = 100; // Detect and draw every 1 second
  const runDetectionLoop = async () => {
    if (!detectionLoopRunning) return; // Exit if loop is stopped

    const displaySize = { width: video.videoWidth, height: video.videoHeight };
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height); // Clear previous frame

    // Perform face detection
    // const detection = await faceapi.detectSingleFace(video)
    //   .withFaceLandmarks()
    //   .withFaceDescriptors();

    const detection = await faceapi.detectSingleFace(video)
      .withFaceLandmarks();

    if(!detection) return; // Exit if no face is detected

    // Resize results to match video size
    const resizedDetection = faceapi.resizeResults(detection, displaySize);

    // Draw detections and landmarks
    faceapi.draw.drawDetections(canvas, resizedDetection);
    // faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
  };

  // Start the detection loop
  if (!detectionLoopRunning) {
    detectionLoopRunning = true;
    setInterval(runDetectionLoop, detectionInterval);
  }
}

// Stop the detection loop
function stopDetection() {
  detectionLoopRunning = false;
}

// reset function
function reset() {
  stopDetection();
  const canvas = document.querySelector('.overlay-canvas');
  if (canvas) canvas.remove();
}

// Expose functions to the global scope for testing or reuse
try {
  window.loadModels = loadModels;
  window.startVideo = startVideo;
  window.stopVideoStream = stopVideoStream;
  window.detectFaceAndDrawBoundary = detectFaceAndDrawBoundary;
  window.stopDetection = stopDetection;
  window.resetFaceDetection = reset;
} catch (e) {}

// Export functions if using a module system
// export { loadModels, startVideo, detectFaceAndDrawBoundary, stopDetection, reset };
