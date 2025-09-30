class QRCodeScanner {
  /**
   * @param {object} callbacks - Object containing callbacks for each QR code type.
   * @param {number} scanThreshold - Time in ms to consider input as scanner data (default: 50ms).
   * @param {number} timeoutDuration - Time in ms to clear the buffer after inactivity (default: 500ms).
   */
  constructor(callbacks, scanThreshold = 50, timeoutDuration = 500) {
    this.scannedData = ''; // Buffer for scanned data
    this.lastKeyTime = Date.now(); // Timestamp of the last key press
    this.timeout = null; // Timeout handler
    this.scanThreshold = scanThreshold; // Max time between key presses for scanner input
    this.timeoutDuration = timeoutDuration; // Time to clear buffer after inactivity
    this.callbacks = callbacks; // Callbacks for different QR code types

    if (typeof this.callbacks !== 'object') {
      throw new Error('A valid callbacks object must be provided.');
    }

    // Initialize event listener
    this.initializeListener();
  }

  initializeListener() {
    document.addEventListener('keydown', (event) => this.handleKeydown(event));
  }

  handleKeydown(event) {
    const currentTime = Date.now();
    const timeSinceLastKey = currentTime - this.lastKeyTime;

    clearTimeout(this.timeout); // Reset timeout
    this.lastKeyTime = currentTime; // Update last key time

    // Append the key to the buffer
    if (event.key !== 'Enter') {
      this.scannedData += event.key;
    }

    // Check for scanner-like behavior
    if (timeSinceLastKey > this.scanThreshold) {
      // Likely human input, reset buffer
      this.scannedData = event.key !== 'Enter' ? event.key : '';
    }

    // Process input on "Enter" key
    if (event.key === 'Enter') {
      if (this.isScannerInput()) {
        this.processScannedData(this.scannedData.trim());
      }
      this.scannedData = ''; // Reset buffer
    }

    // Clear the buffer after inactivity
    this.timeout = setTimeout(() => this.scannedData = '', this.timeoutDuration);
  }

  isScannerInput() {
    // Consider it scanner input if buffer length > 5 and input is fast
    return this.scannedData.length > 5;
  }

  processScannedData(data) {
    const [type, ...values] = data.split('|');

    if (this.callbacks[type]) {
      this.callbacks[type](...values); // Call the appropriate callback with parsed data
    } else {
      console.warn(`No callback defined for type: ${type}`);
    }
  }
}

// Instantiate the QRCodeScanner class
document.addEventListener('DOMContentLoaded', () => {
  const callbacks = {
    TOPUP: (memberId, amount) => {
      console.log(`TOPUP: Member ID = ${memberId}, Amount = ${amount}`);
      alert(`TOPUP processed for Member ID: ${memberId}, Amount: ${amount}`);
    },
    ORDER: (orderId, status) => {
      console.log(`ORDER: Order ID = ${orderId}, Status = ${status}`);
      alert(`ORDER processed for Order ID: ${orderId}, Status: ${status}`);
    },
    CLAIMFREE: (orderId, freeProductId) => {
      console.log(`CLAIMFREE: Order ID = ${orderId}, Free Product ID = ${freeProductId}`);
      alert(`CLAIMFREE processed for Order ID: ${orderId}, Free Product ID: ${freeProductId}`);
    },
    CLAIMDRAW: (winningDrawId, winningItemId) => {
      console.log(`CLAIMDRAW: Winning Draw ID = ${winningDrawId}, Winning Item ID = ${winningItemId}`);
      alert(`CLAIMDRAW processed for Winning Draw ID: ${winningDrawId}, Winning Item ID: ${winningItemId}`);
    }
  };

  // Create the scanner instance with the callbacks
  new QRCodeScanner(callbacks);
});