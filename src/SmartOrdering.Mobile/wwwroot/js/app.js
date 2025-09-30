/**
 * This file handles all common functions for the app.
 * Created by: Le Xuan Manh
 */
let app = (function () {

    // Utility: Get Query Parameter
    function getQueryParameter(name) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(name);
    }

    // Constants
    const defaultAbpAjaxParams = {
        abpHandleError: false
    };
    
    this.defaultAbpAjaxParams = defaultAbpAjaxParams;
    

    // Handle TableId
    function handleTableId() {
        let tableId = getQueryParameter('TableId')
            || getQueryParameter('tableId');
        
        if (tableId) {
            // Validate tableId via the API using smartOrdering.mobile.controllers.table.get
            app.api.table.get(tableId, defaultAbpAjaxParams).then(function (response) {
                // If the response is valid, store the TableId
                if (response) {
                    // Save TableId in localStorage
                    localStorage.setItem('TableId', tableId);
                    console.log('TableId stored:', tableId);
                    app.tableId = tableId;
                } else {
                    // Redirect to "not found" if the tableId is invalid
                    // window.location.href = '/notfound';
                }
            }).catch(function (error) {
                // Handle error (e.g., API call failure)
                console.log('Error validating TableId:', error);
                // window.location.href = '/notfound';
            });
        } else {
            // Check if tableId exists in localStorage
            const storedTableId = localStorage.getItem('TableId');
            if (!storedTableId) {
                // window.location.href = '/notfound';
            } else {
                console.log('Loaded TableId from storage:', storedTableId);
                app.tableId = tableId;
            }
        }
    }
    
    let cameraSupported = false; // Camera support flag, need check because some devices don't have camera or user denied access
    
    // check if the browser supports the camera
   function checkCameraSupport() {
        cameraSupported = !(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia);
        
        // navigator.mediaDevices.getUserMedia({ video: true })
        //     .then(function (stream) {
        //         cameraSupported = true;
        //         stream.getTracks().forEach(function (track) {
        //             track.stop();
        //         });
        //     })
        //     .catch(function (error) {
        //         cameraSupported = false;
        //     });
    }

    return {
        tableId: null,
        returnUrl: null,
        // Initialize the application
        init: function () {
            
            window.app = this;

            this.handleTableId();
            this.tableId =  localStorage.getItem('TableId') || null;
            window.app.tableId = window.app.tableId || localStorage.getItem('TableId') || null;

            checkCameraSupport();
            window.cameraSupported = cameraSupported;
            
            this.returnUrl = getQueryParameter('ReturnUrl') || getQueryParameter('returnUrl');
            
            if(cameraSupported === false) {
                abp.notify.warn("DEBUG: Camera not supported or access denied (https required)",
                    "", {
                    positionClass: 'toast-top-right',
                    autoCloseDelay: 1000
                });
            }
        },

        api: smartOrdering.mobile.controllers,

        //! Common functions for working with tables
        handleTableId: function () {
            handleTableId();
        },

        //! Messaging utilities
        showMessage: function (message, type) {
            
            // use abp.message
            abp.message[type](message);
            
            
            // if (type === 'success') {
            //     abp.notify.success(message, "", {
            //         positionClass: 'toast-top-right',
            //         autoCloseDelay: 1000
            //     });
            // } else if (type === 'error') {
            //     abp.notify.error(message, "", {
            //         positionClass: 'toast-top-right',
            //         autoCloseDelay: 1000
            //     });
            // } 
            // else if (type === 'info') {
            //     abp.notify.info(message, "", {
            //         positionClass: 'toast-top-right',
            //         autoCloseDelay: 1000
            //     });
            // }
            // else if (type === 'warning' || type === 'warn') {
            //     abp.notify.warn(message, "", {
            //         positionClass: 'toast-top-right',
            //         autoCloseDelay: 1000
            //     });
            // }
            // else {
            //     abp.notify.info(message, "", {
            //         positionClass: 'toast-top-right',
            //         autoCloseDelay: 1000
            //     });
            // }
        },
        message: {
            success: function (message) {
                app.showMessage(message, 'success');
            },
            error: function (message) {
                app.showMessage(message, 'error');
            },
            info: function (message) {
                app.showMessage(message, 'info');
            }
        },

        //! UI Utilities
        ui: {
            setBusy: function () {
                abp.ui.setBusy();
            },
            clearBusy: function () {
                abp.ui.clearBusy();
            }
        }
    };
})();

// Initialize the app
app.init();