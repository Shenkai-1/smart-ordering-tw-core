/**
 * This file handles all common functions for the app.
 * Created by: Le Xuan Manh
 */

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

let app = (function() {

  // Constants
  const defaultAbpAjaxParams = {
    abpHandleError: false
  };

  // Variables
  const l = abp.localization.getResource('BackOffice');

  const statusObj = {
    0: { title: l('New'), class: 'bg-label-primary' },
    1: { title: l('Paid'), class: 'bg-label-info' },
    2: { title: l('Delivered'), class: 'bg-label-success' },
    3: { title: l('Cancelled'), class: 'bg-label-danger' }

  };

  function emulateQRCodeScannerInput(input, delayBetweenKeys = 10) {
    return new Promise((resolve) => {
      const inputArray = [...input, 'Enter']; // Append "Enter" to simulate scanner's final action
      let index = 0;

      function emitKey() {
        if (index < inputArray.length) {
          const event = new KeyboardEvent('keydown', { key: inputArray[index] });
          document.dispatchEvent(event); // Dispatch the key event
          index++;
          setTimeout(emitKey, delayBetweenKeys);
        } else {
          resolve();
        }
      }

      emitKey();
    });
  }


  return {
    // Initialize the application
    init: function() {

      window.app = this;
      window.emulateQRCodeScannerInput = emulateQRCodeScannerInput;

      // Handle qrcode scanner
      const callbacks = {
        TOPUP: (memberId, amount) => this.handleTopup(memberId, amount),
        ORDER: (orderId, status) => this.handleOrderProcess(orderId, status),
        CLAIMFREE: (orderId, freeProductId) => this.handleClaimFreeProduct(orderId, freeProductId),
        CLAIMDRAW: (winningDrawId, winningItemId) => this.handleClaimDraw(winningDrawId, winningItemId)
      };

      const scanner = new QRCodeScanner(callbacks);

      console.log('Ready to scan QR codes!');

    },

    api: smartOrdering,

    //! Messaging utilities
    showMessage: function(message, type) {
      // use abp.message
      abp.message[type](message);
    },
    message: {
      success: function(message) {
        app.showMessage(message, 'success');
      },
      error: function(message) {
        app.showMessage(message, 'error');
      },
      info: function(message) {
        app.showMessage(message, 'info');
      }
    },

    //! UI Utilities
    ui: {
      setBusy: function(opts) {
        abp.ui.setBusy(opts);
      },
      clearBusy: function(opts) {
        abp.ui.clearBusy(opts);
      }
    },

    // Handle the qrcode scanner
    /**
     * Handle the topup process
     * @param memberId
     * @param amount
     */
    handleTopup: function(memberId, amount) {
      const $this = this;
      console.log(`TOPUP: Member ID = ${memberId}, Amount = ${amount}`);

      try {
        // Get member information
        this.api.members.member.get(memberId, {
          ...defaultAbpAjaxParams
        })
          .then((member) => {

            function uuid() {
              // return random number
              return Math.floor(Math.random() * 1000000);
            }

            // render modal with member information and topup amount (input)
            const guid = uuid();
            const element = document.createElement('div');
            element.innerHTML = `
            <div class="modal fade modal-topmost" id="global-topup-modal-${guid}" tabindex="-1" role="dialog" aria-labelledby="globalTopupModalLabel">
              <div class="modal-dialog " role="document">
                  <div class="modal-content">
                    <div class="modal-header">
                      <h5>Topup Member</h5>
                      <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                      </div>
                      <div class="modal-body">
                      <form id="topup-form">    
                       <div class="mb-6">
                          <label class="form-label" >${l('Member')} ${l('ID')}</label>
                          <input type="hidden" class="form-control" id="topup-member-id" name="topup-member-id" value="${member.id}" />
                          <input type="text" class="form-control bg-light bg-warning-subtle border-none" value="${member.code}" readonly />
                        </div>    
                        <div class="mb-6">
                          <label class="form-label" >${l('Member')} ${l('Name')}</label>
                          <input type="text" class="form-control bg-light bg-warning-subtle border-none " value="${member.name}" readonly />
                        </div>  
                        <div class="mb-6">
                          <label class="form-label" >${l('Balance')}</label>
                          <input type="text" class="form-control bg-light bg-warning-subtle border-none " value="${member.walletBalance}" readonly />
                        </div>
                        <div class="mb-6">
                          <label class="form-label" >${l('Amount')}</label>
                          <input type="text" class="form-control" id="topup-amount" name="topup-amount" value="${amount}" required />
                        </div>
                        </form>
                      </div>
                      <div class="modal-footer">
                        <button type="button" class="btn btn-primary topup-button">Topup</button>
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                      </div>
                  </div>
              </div> 
            </div>`;

            document.body.appendChild(element);

            // show modal
            const modal = new bootstrap.Modal(document.getElementById(`global-topup-modal-${guid}`));

            // handle modal close event then remove modal from DOM
            document.getElementById(`global-topup-modal-${guid}`).addEventListener('hidden.bs.modal', function(event) {
              document.getElementById(`global-topup-modal-${guid}`).remove();
            });

            if (modal) {
              modal.show();
            }

            // handle topup button click
            document.querySelector('.topup-button').addEventListener('click', async () => {

              // create formvalidation for topup form
              const form = document.getElementById('topup-form');

              // prevent form submission
              form.addEventListener('submit', (e) => {
                e.preventDefault();
              });

              const fv = FormValidation.formValidation(form, {
                fields: {
                  'topup-amount': {
                    validators: {
                      notEmpty: {
                        message: l('PleaseEnterEntityField', l('Topup'), l('Amount'))
                      },
                      numeric: {
                        message: l('TheFieldMustBeNumeric', l('Amount'))
                      }
                    }
                  }
                },
                plugins: {
                  trigger: new FormValidation.plugins.Trigger(),
                  bootstrap5: new FormValidation.plugins.Bootstrap5({
                    // Use this for enabling/changing valid/invalid class
                    eleValidClass: 'is-valid',
                    rowSelector: function(field, ele) {
                      // field is the field name & ele is the field element
                      return '.mb-6';
                    }
                  }),
                  submitButton: new FormValidation.plugins.SubmitButton(),
                  // Submit the form when all fields are valid
                  // defaultSubmit: new FormValidation.plugins.DefaultSubmit(),
                  autoFocus: new FormValidation.plugins.AutoFocus()
                }
              });

              // validate form
              fv.validate().then((status) => {
                if (status === 'Valid') {
                  console.log('Form is valid');
                } else {
                  console.log('Form is invalid');
                }
              });


              const topupAmount = document.getElementById('topup-amount').value;
              const topupMemberId = document.getElementById('topup-member-id').value;

              // topup
              try {
                const input = {
                  memberId: topupMemberId,
                  amount: topupAmount
                };
                await $this.api.wallets.walletTopup.create(input, {
                  ...defaultAbpAjaxParams
                });

                // close modal
                modal.hide();
                this.message.success('Topup successfully!');
              } catch (error) {
                console.error(error);
                this.message.error('Error while processing topup!');
              }

            });
          })
          .catch((error) => {
            console.error(error);
            this.notify.error('Member with ID ' + memberId + ' not found!');
          });
      } catch (error) {
        console.error(error);
        this.notify.error('Error while processing topup!');
      }
    } // End of handleTopup
    ,

    /**
     * Handle the order process.
     * This handle just show the order information in notification with processing status (indicator).
     */
    handleOrderProcess: function(orderId, status) {
      const $this = this;
      console.log(`ORDER: Order ID = ${orderId}, Status = ${status}`);

      const formatOrderId = (orderId) => {
        const firstPart = orderId.slice(0, 3); // First 5 characters
        const lastPart = orderId.slice(-4);   // Last 5 characters
        return `${firstPart}*****${lastPart}`;
      };
      const dOrderId = formatOrderId(orderId);

      // toastr.options = {
      //   timeOut: 1, // Prevents auto-closing
      //   extendedTimeOut: 0, // No delay after hover
      //   tapToDismiss: true, // Closes when clicked
      //   positionClass: 'toast-bottom-right', // Position
      // };

      // let message = abp.notify.info('Processing order with ID ' + dOrderId + '...');
      let message = toastr.info('Processing order with ID ' + dOrderId + '...');

      try {
        // Get order information
        this.api.orders.order.updateStatus(orderId, null, {
          ...defaultAbpAjaxParams
        })
          .then((order) => {
              // render modal with order information and status
              toastr.clear(message);
              message = toastr.success('Order ' + order.number + ' changed to ' + (statusObj[order.status]?.title ?? order.status) + ' status!');

            }
          )
          .catch((error) => {
            // console.error(error);
            toastr.clear(message);
            message = toastr.error('Error while processing order ' + dOrderId + '!\r\n' + error?.message ?? '');
          });

      } catch (error) {
        // console.error(error);         
        toastr.clear(message);
        message = toastr.error('Error while processing order! Error: ' + error?.message ?? 'Unknown error');
      }

    } // End of handleOrderProcess
    ,

    /**
     * Handle the claim free product process
     * @param orderId
     * @param freeProductId
     */
    handleClaimFreeProduct: function(orderId, freeProductId) {
      console.log(`CLAIMFREE: Order ID = ${orderId}, Free Product ID = ${freeProductId}`);

      // Update promotion free item of order is claimed
      this.api.orders.order.claimPromotion(orderId, {
        freeProductId: freeProductId
      }, {
        ...defaultAbpAjaxParams
      })
        .then((order) => {
          // console.log('Claim free product successfully!');
          
          // this.message.success('Claim free product '+ order.promotionProductName +' successfully!');
          const imageUrl = `/api/file/image/product_${order.promotionProductId}.jpg`;
          Swal.fire({
            title: 'Claim Free Product',
            text: 'Claim free product ' + order.promotionProductName + ' successfully!',
            icon: 'success',
            imageUrl: imageUrl,
            confirmButtonText: 'OK',
            customClass: {
              image: 'modal-image',
            }
          });
        })
        .catch((error) => {
          console.error(error);
          this.message.error(error?.message ?? '');
        });
    }

    ,

    /**
     * Handle the claim draw process
     * @param winningDrawId
     * @param winningItemId
     */

    handleClaimDraw: function(winningDrawId, winningItemId) {
      console.log(`CLAIMDRAW: Winning Draw ID = ${winningDrawId}, Winning Item ID = ${winningItemId}`);

      // Update winning draw item is claimed
      this.api.orders.order.claimLuckyDraw({
        winningDrawId: winningDrawId,
        winningProductId: winningItemId
      }, {
        ...defaultAbpAjaxParams
      })
        .then((winningDraw) => {
          // console.log('Claim draw successfully!');
          // this.message.success('Claim draw successfully!');
          
          const imageUrl = winningDraw.winningProduct.imageUrl;
          Swal.fire({
            title: 'Claim Draw',
            text: 'Claim winning draw item ' + winningDraw.winningProduct.name + ' successfully!',
            icon: 'success',
            imageUrl: imageUrl,
            confirmButtonText: 'OK',
            customClass: {
              image: 'modal-image',
            }
          });
            
        })
        .catch((error) => {
          console.error(error);
          this.message.error(error?.message ?? '');
        });
    }

  };
})();

// Initialize the app
app.init();
