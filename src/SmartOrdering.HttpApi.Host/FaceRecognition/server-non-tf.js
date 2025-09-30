/*
    * This file is the entry point for the server. It initializes the app and starts the server.
    * This app uses the Face API to detect faces in images.
    * Based on the environment, it uses TensorFlow or face-api.js for face detection.
    * The server listens on port 3000.
    * 
    * @author: Smart Ordering Team
    * @version: 1.0
 */

// Import necessary modules
import express from 'express';
import { initApp } from './commons/init.js';
import { router } from './commons/api.js';
import {initFaceApi} from "./commons/face-non-ftjs-node.js";

// Create an express app with port 3000
const app = express();
const port = 3001;

// Function to initialize the app and ensure all async tasks are completed
const startServer = async () => {
    try {
        
        // initFaceApi
        await initFaceApi();
        
        // Initialize the app (including Face API and TensorFlow)
        await initApp(app);
        console.log('App initialized successfully');

        // Set up API routes
        app.use('/api', router);

        // Start the server only after initialization is complete
        app.listen(port, () => {
            console.log(`Server running at http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Error initializing app:', error);
        process.exit(1);  // Exit the process if initialization fails
    }
};

// Start the server after initialization is complete
startServer();