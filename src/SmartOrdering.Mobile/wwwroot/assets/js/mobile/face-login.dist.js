
// Import the face-api.js library
// import * as faceapi from 'face-api.js';

// Import the Swal library
// import Swal from 'sweetalert2';

// Import the loadModels and startVideo functions from face-api.js
// import { loadModels, startVideo } from './face-api.js';

(function () {
  const faceLogin = {

    init: function () {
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

        const recognizeButton = document.getElementById('recognizeButton');

        // temporary store the register button html
        const recognizeButtonHtml = recognizeButton.innerHTML;

        // show stats message in regconize button
        recognizeButton.innerText = 'Initializing...';

        // Call startVideo() once the page is fully loaded
        startVideo('video').then(() => {
          console.log("Video started successfully.");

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
            document.getElementById('registerButton').disabled = false;
          });
        });

        // detect face and draw boundary
        if(detectFaceAndDrawBoundary) {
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

      // async function loadModels() {
      //   await faceapi.nets.ssdMobilenetv1.loadFromUri('/models');
      //   await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
      //   await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
      //   console.log("Models loaded successfully.");
      // }
      //
      // async function startVideo() {
      //   const video = document.getElementById('video');
      //   try {
      //     const stream = await navigator.mediaDevices.getUserMedia({video: {}});
      //     video.srcObject = stream;
      //   } catch (error) {
      //     console.error("Error accessing the webcam:", error);
      //     // document.getElementById('status').innerText = "Error accessing the webcam.";
      //   }
      //
      //
      // }

      async function setup() {
        await loadModels();
        const knownFaceDescriptors = await loadKnownFaceDescriptors();  // Load known face descriptors
        const video = document.getElementById('video');

        // Start the video and initialize face recognition
        // TODO enable face recognition when the video starts playing
        // video.addEventListener('play', () => recognizeFaces(video, knownFaceDescriptors));

        // Set up button events
        document.getElementById('recognizeButton').addEventListener('click', async () => {
          if (document.getElementById('recognizeButton').disabled) return;

          // Show the spinner and hide the icon
          toggleSpinner('recognizeButton', true);

          try {
            await recognize(video, knownFaceDescriptors);
          } finally {
            // Hide the spinner and show the icon
            toggleSpinner('recognizeButton', false);
          }
        });

        document.getElementById('registerButton').addEventListener('click', async () => {
          if (document.getElementById('registerButton').disabled) return;

          // Get the label from the input textbox
          /*
          const labelInput = document.getElementById('labelInput');
          if(!labelInput) {
            // create input element for label and add bellow button register
            const labelInput = document.createElement('input');
            labelInput.id = 'labelInput';
            labelInput.type = 'text';
            labelInput.placeholder = 'Enter your name';
            labelInput.classList.add('form-control', 'mb-2');
            // insertAfter register button
            document.getElementById('registerButton').insertAdjacentElement('afterend', labelInput);

            // update the button text -> Register
            document.getElementById('registerButton').innerText = 'Register';

            labelInput.focus();
            return;
          }

          const label = labelInput.value.trim();

          if (!label) {
            alert("Please enter a label for the face.");
            return;
          }
          */

          // Show the spinner and hide the icon
          toggleSpinner('registerButton', true);

          try {
            await register(video).then(() => {
              // remove the input element
              // labelInput.remove();
              // update the button text -> Register new face
              // document.getElementById('registerButton').innerText = 'Register new face';
            });
          } finally {
            // Hide the spinner and show the icon
            toggleSpinner('registerButton', false);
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

      async function loadKnownFaceDescriptors() {
        const labeledDescriptors = JSON.parse(localStorage.getItem('labeledDescriptors')) || [];

        // Convert stored descriptors to Float32Array and create LabeledFaceDescriptors
        return labeledDescriptors.map(item => {
          // Ensure the descriptors are parsed into Float32Array
          item.descriptors = item.descriptors.map(d => new Float32Array(d));

          // Return the LabeledFaceDescriptors with label and descriptors
          return new faceapi.LabeledFaceDescriptors(item.label, item.descriptors);
        });
      }

      async function recognize(video, knownFaceDescriptors) {
        // const canvas = faceapi.createCanvasFromMedia(video);
        // document.querySelector('.video-container').append(canvas);
        // canvas.style.position = 'absolute';
        // canvas.style.top = 0;
        // canvas.style.left = 0;
        // canvas.width = video.videoWidth;
        // canvas.height = video.videoHeight;
        //
        // const displaySize = {width: video.videoWidth, height: video.videoHeight};
        // faceapi.matchDimensions(canvas, displaySize);

        const detection = await faceapi.detectSingleFace(video)
          .withFaceLandmarks()
          .withFaceDescriptor();

        if (!detection) {
          console.log("No face detected.");
          // document.getElementById('status').innerText = "No face detected.";

          // using sweetalert2 to show the result
          Swal.fire({
            target: 'body',
            title: 'No face detected!',
            text: 'Please try again.',
            icon: 'error',
            confirmButtonText: 'Retry',
            customClass: {
              confirmButton: 'btn btn-primary me-2 waves-effect waves-light'
            },
            buttonsStyling: false,
            heightAuto: false,
            backdrop: 'rgba(0,0,0,0.99)',
            allowOutsideClick: false
          });

          return;
        }

        // Draw the face detection box
        // const resizedDetections = faceapi.resizeResults(detection, displaySize);
        // faceapi.draw.drawDetections(canvas, resizedDetections);

        // ensure knownFaceDescriptors is not empty
        if (knownFaceDescriptors.length === 0) {
          knownFaceDescriptors = await loadKnownFaceDescriptors();

          if (knownFaceDescriptors.length === 0) {
            console.log("No face registered.");
            // document.getElementById('status').innerText = "No face registered.";

            // using sweetalert2 to show the result
            Swal.fire({
              target: 'body',
              title: 'No face registered! Please register first.',
              text: 'Please register your face first.',
              icon: 'error',
              confirmButtonText: 'Register',
              customClass: {
                confirmButton: 'btn btn-primary me-2 waves-effect waves-light'
              },
              buttonsStyling: false,
              heightAuto: false,
              backdrop: 'rgba(0,0,0,0.99)',
              allowOutsideClick: false
            }).then(r => {
              if (r.isConfirmed) {
                // redirect to register page
                // window.location.href = '/Mobile/Index#Register';
              }
            });
            return;
          }
        }

        // Use FaceMatcher to find the best match
        const faceMatcher = new faceapi.FaceMatcher(knownFaceDescriptors, 0.6); // 0.6 is the threshold for similarity
        const result = faceMatcher.findBestMatch(detection.descriptor);

        // Log the recognition results
        if (result.label === "unknown") {
          console.log("No match found.");
          // document.getElementById('status').innerText = "No match found.";

          // using sweetalert2 to show the result
          Swal.fire({
            target: 'body',
            title: 'Login Failed!',
            text: 'No match found. Please register first.',
            icon: 'error',
            confirmButtonText: 'Return to login',
            cancelButtonText: 'Retry',
            customClass: {
              confirmButton: 'btn btn-primary me-2 waves-effect waves-light',
              cancelButton: 'btn btn-secondary me-2 waves-effect waves-light'
            },
            buttonsStyling: false,
            heightAuto: false,
            backdrop: 'rgba(0,0,0,0.99)',
            allowOutsideClick: false,
            showCancelButton: true,
          }).then(r => {
            if (r.isConfirmed) {
              // redirect to register page
              window.location.href = '/Mobile/Index#Login';
            }
          });

        } else {
          console.log("Match found:", result.label);
          // document.getElementById('status').innerText = `Match found: ${result.label}`;

          // using sweetalert2 to show the result
          Swal.fire({
            target: 'body',
            title: 'Login Successful!',
            text: `Welcome back, ${result.label}!`,
            icon: 'success',
            confirmButtonText: 'Go to store',
            customClass: {
              confirmButton: 'btn btn-primary me-2 waves-effect waves-light'
            },
            buttonsStyling: false,
            heightAuto: false,
            backdrop: 'rgba(0,0,0,0.99)',
            allowOutsideClick: false
          }).then(r => {
            if (r.isConfirmed) {
              // redirect to store page
              window.location.href = '/Mobile/Menu';
            }
          });

        }
      }

      async function register(video, label = "Tester") {

        // disable the buttons while registering
        document.getElementById('recognizeButton').disabled = true;
        document.getElementById('registerButton').disabled = true;

        // store temporary the html of the register button
        const registerButton = document.getElementById('registerButton');
        const registerButtonHtml = registerButton.innerHTML;

        // Show message indicating registration is starting
        // document.getElementById('status').innerText = "Registering face...";
        registerButton.innerText = 'Registering face...';

        try {
          // Capture face and generate descriptor
          const img = await captureFace(video);
          const descriptor = await generateFaceDescriptor(img);

          // Save the descriptor (This could be to a database or localStorage)
          await saveFaceDescriptor(label, descriptor);

          // Show message indicating registration is complete
          // document.getElementById('status').innerText = "Registration complete!";
          // registerButton.innerText = 'Registration complete!';
          // using sweetalert2 to show the result
          Swal.fire({
            text: 'Face registered successfully.',
            icon: 'success',
            confirmButtonText: 'OK',
            customClass: {
              confirmButton: 'btn btn-primary me-2 waves-effect waves-light'
            },
            buttonsStyling: false,
            heightAuto: false,
            backdrop: 'rgba(0,0,0,0.5)',
            allowOutsideClick: false
          });


          // Reload known face descriptors
          // const knownFaceDescriptors = await loadKnownFaceDescriptors();
          // show log
          // console.log(knownFaceDescriptors);
        } catch (error) {
          console.error("Error registering face:", error);
          // document.getElementById('status').innerText = "Error registering face.";

          // using sweetalert2 to show the result
          Swal.fire({
            text: 'Error registering face. Please try again.',
            icon: 'error',
            confirmButtonText: 'Retry',
            customClass: {
              confirmButton: 'btn btn-primary me-2 waves-effect waves-light'
            },
            buttonsStyling: false,
            heightAuto: false,
            backdrop: 'rgba(0,0,0,0.5)',
            allowOutsideClick: false
          });

        } finally {

          // update the button text -> Register new face
          registerButton.innerHTML = registerButtonHtml;

          // Re-enable the buttons
          document.getElementById('recognizeButton').disabled = false;
          document.getElementById('registerButton').disabled = false;

        }

      }

      async function captureFace(video) {
        const detections = await faceapi.detectSingleFace(video)
          .withFaceLandmarks()
          .withFaceDescriptor();

        if (!detections) {
          // alert("No face detected! Please try again.");
          Swal.fire({
            target: 'body',
            title: 'No face detected!',
            text: 'Please try again.',
            icon: 'error',
            confirmButtonText: 'OK',
            customClass: {
              confirmButton: 'btn btn-primary me-2 waves-effect waves-light'
            },
            buttonsStyling: false,
            heightAuto: false,
            backdrop: 'rgba(0,0,0,0.5)',
            allowOutsideClick: false
          });
          return;
        }

        return detections;
      }

      async function generateFaceDescriptor(img) {
        return img.descriptor;
      }

      async function saveFaceDescriptor(label, faceDescriptor) {
        // console.log("Face descriptor for registration:", faceDescriptor);

        // Create a new LabeledFaceDescriptors object
        const labeledFaceDescriptors = new faceapi.LabeledFaceDescriptors(label, [faceDescriptor]);

        // Store the LabeledFaceDescriptors (e.g., in localStorage for this example)
        let labeledDescriptors = JSON.parse(localStorage.getItem('labeledDescriptors')) || [];
        labeledDescriptors.push(labeledFaceDescriptors);
        localStorage.setItem('labeledDescriptors', JSON.stringify(labeledDescriptors));

        console.log("Face registered successfully.");

      }
    }
  };
  faceLogin.init();
})();
