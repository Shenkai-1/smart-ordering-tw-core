// Import the face-api.js library
// import * as faceapi from 'face-api.js';

// Import the Swal library
// import Swal from 'sweetalert2';

// Import the loadModels and startVideo functions from face-api.js
// import { loadModels, startVideo } from './face-api.js';

(function () {
    const faceLogin = {

        init: function () {

            if (window.cameraSupported === false) {
                // show message
                // abp.message.warn("Camera not supported. Face recognition will not work.");
                Swal.fire({
                    icon: 'warning',
                    title: 'Camera not supported',
                    text: 'Face recognition will not work.',
                    willClose: () => {
                        // redirect to login page   
                        const urlParams = new URLSearchParams(window.location.search);
                        const returnUrl = urlParams.get('returnUrl');
                        // redirect to login page
                        window.location.href = "/Login?returnUrl=" + encodeURIComponent(returnUrl);
                    }
                });
                return;
            }


            // ensure the face-api.js library is loaded
            if (!window.faceapi || !window.loadModels || !window.startVideo || !window.detectFaceAndDrawBoundary) {
                console.error("face-api.js not found.");
                return;
            }

            this.faceLogin();
        },
        faceLogin: function () {
            // Wait for the DOM to be fully loaded
            document.addEventListener('DOMContentLoaded', (event) => {

                abp.ui.setBusy();
                
                const recognizeButton = document.getElementById('recognizeButton');

                // temporary store the register button html
                const recognizeButtonHtml = recognizeButton.innerHTML;

                // show stats message in regconize button
                recognizeButton.innerText = 'Initializing...';

                // Call startVideo() once the page is fully loaded
                startVideo('video').then(() => {
                    console.log("Video started successfully.");

                    if (!window.cameraSupported) {
                        // disable the button face recognition
                        recognizeButton.disabled = true;
                    }

                    // update the button text -> Register new face
                    recognizeButton.innerText = 'Setting up...';

                    // Call setup() once the video has started
                    setup().then(() => {
                        console.log("Setup completed successfully.");

                        // Show message indicating the camera is ready
                        // document.getElementById('status').innerText = "Ready to recognize or register.";

                        // update the button text -> Register new face
                        recognizeButton.innerHTML = recognizeButtonHtml;

                        // enable buttons
                        document.getElementById('recognizeButton').disabled = false;

                        // find .message element and show message
                        const message = document.querySelector('.message');
                        if (message) {
                            message.classList.remove('d-none');
                            message.innerHTML = `<em>Ready.</em>`;
                        }
                        
                        // Wait for the video to be fully loaded
                        abp.ui.clearBusy();

                    });
                });

                // detect face and draw boundary
                if (detectFaceAndDrawBoundary) {
                    detectFaceAndDrawBoundary('video');
                }
            });

            // handle when page close or go to another page to stop the video
            window.addEventListener('beforeunload', (event) => {
                const video = document.getElementById('video');
                if (video.srcObject) {
                    video.srcObject.getTracks().forEach(track => track.stop());
                }

                // reset the isVideoStarted flag
                window.isVideoStarted = false;
                // reset detectionLoopRunning flag
                // detectionLoopRunning = false;
                // window.detectionLoopRunning = false;
                window.stopDetection = true;
            });

            async function setup() {
                // Initialize the video element
                const video = document.getElementById('video');
                if (!video) {
                    console.error('Video element not found.');
                    return;
                }

                // Call face-api to start face detection and draw on canvas
                if (typeof detectFaceAndDrawBoundary === 'function') {
                    detectFaceAndDrawBoundary('video');
                }

                // Set up button events
                document.getElementById('recognizeButton').addEventListener('click', async () => {
                    if (document.getElementById('recognizeButton').disabled) return;

                    // Show the spinner and hide the icon
                    toggleSpinner('recognizeButton', true);

                    try {
                        await recognize(video);
                    } finally {
                        // Hide the spinner and show the icon
                        toggleSpinner('recognizeButton', false);
                    }
                });
            }

            function toggleSpinner(buttonId, show) {
                const spinner = document.getElementById(`${buttonId}Spinner`);
                const button = document.getElementById(buttonId);
                const icon = button.querySelector('i'); // Select the icon within the button

                if (!spinner || !button || !icon) {
                    console.error("Invalid buttonId:", buttonId);
                    return;
                }

                if (show) {
                    spinner.classList.remove('d-none'); // Show spinner
                    icon.classList.add('d-none'); // Hide icon
                    button.disabled = true; // Disable button
                } else {
                    spinner.classList.add('d-none'); // Hide spinner
                    icon.classList.remove('d-none'); // Show icon
                    button.disabled = false; // Re-enable button
                }
            }

            async function recognize(video) {

                const detection = await faceapi.detectSingleFace(video)
                    .withFaceLandmarks()
                    .withFaceDescriptor();

                if (!detection) {
                    console.log("No face detected.");
                    // document.getElementById('status').innerText = "No face detected.";

                    // show message on screen


                    return;
                }

                // TODO: Validate the face on the server-side

                console.log("Face detected:", detection);

                // Prepare face descriptor for API call
                const faceDescriptor = {
                    data: detection.descriptor,
                };

                const form = document.getElementById('formAuthentication');
                if (form) {

                    // Set the face descriptor to form data
                    const faceDescriptorInput = document.createElement('input');
                    faceDescriptorInput.type = 'hidden';
                    faceDescriptorInput.name = 'faceDescriptor';
                    faceDescriptorInput.value = JSON.stringify(faceDescriptor);
                    form.appendChild(faceDescriptorInput);

                    form.submit();
                }
            }
        }
    };
    
    faceLogin.init();
})();
