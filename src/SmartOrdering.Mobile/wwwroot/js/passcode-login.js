// Header: <script src="~/js/mobile/passcode-login.js"></script>
// Usage: Add this script to the page where you want to implement passcode login
//        and make sure to include SweetAlert2 and Bootstrap in the page as well
// Author:  Le Xuan Manh
// Date:    2024-12-05

(function () {
  const passcodeLogin = {
    init: function () {
      this.setupEventListeners();
    },

    setupEventListeners: function () {
      document.addEventListener('DOMContentLoaded', () => {
        this.handleFormSubmission();
        this.setupPasscodeInputs();
        // document.getElementById('passcode-1').focus();
      });

      window.addEventListener('beforeunload', () => {
        // Handle cleanup if needed
        // ...
      });


    },

    handleFormSubmission: function () {
      // document.getElementById('login-form').addEventListener('submit', (event) => {
      //   console.log('Form submitted');
      //   event.preventDefault();
      //
      //   const passcode = Array.from(document.querySelectorAll('.passcode-input'))
      //     .map((input) => input.value)
      //     .join('');
      //
      //   const correctPasscode = '1234'; // Set your passcode here
      //
      //   if (passcode === correctPasscode) {
      //
      //     // Use SweetAlert2 to show a success message
      //     Swal.fire({
      //       title: 'Success!',
      //       text: 'You have successfully logged in.',
      //       icon: 'success',
      //       confirmButtonText: 'OK',
      //       allowOutsideClick: false,
      //       heightAuto: false,
      //       customClass: {
      //         confirmButton: 'btn btn-primary',
      //       },
      //     }).then(() => {
      //         window.location.href = '/Mobile/Menu'; // Redirect to success page (or any other page)
      //     });
      //   } else {
      //     this.clearInputs();
      //
      //     // Use SweetAlert2 to show an error message
      //     Swal.fire({
      //       title: 'Error!',
      //       text: 'Invalid pass, please try again.',
      //       icon: 'error',
      //       confirmButtonText: 'OK',
      //       allowOutsideClick: false,
      //       heightAuto: false,
      //       customClass: {
      //         confirmButton: 'btn btn-primary',
      //       },
      //     });
      //
      //   }
      // });
    },

    clearInputs: function () {
      document.querySelectorAll('.passcode-input').forEach((input) => {
        input.value = '';
      });
      document.getElementById('passcode-1').focus(); // Reset focus to the first input
    },

    setupPasscodeInputs: function () {
      const passcodeInputs = document.querySelectorAll('.passcode-input');

      passcodeInputs.forEach((input, index) => {
        input.addEventListener('keydown', (event) => {
          // Allow only number keys
          if (event.key >= '0' && event.key <= '9') {
            input.value = ''; // Clear the current value
          } else if (event.key === 'Backspace' && input.value === '' && index > 0) {
            passcodeInputs[index - 1].focus(); // Move to the previous input on backspace
          } else {
            event.preventDefault(); // Block non-numeric input
          }
        });

        // Trigger submit event programmatically
        const autoSubmit = (form) => {
          const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
          form.dispatchEvent(submitEvent); // This triggers the submit event listener above
        };

        input.addEventListener('input', () => {
          if (input.value.length === 1) {
            if (index < passcodeInputs.length - 1) {
              passcodeInputs[index + 1].focus();
            } else {
              // document.getElementById('login-form').submit(); // Auto-submit on the last input
              autoSubmit(document.getElementById('login-form'));
            }
          }
        });
      });
    },
  };

  passcodeLogin.init();
})();
