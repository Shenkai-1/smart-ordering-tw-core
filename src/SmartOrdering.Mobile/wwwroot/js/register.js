// Define the register module
let register = (function () {

    return {
        init: function () {
            const $this = this;
            // do some thing.

            // handle form submit
            let form = document.getElementById('formRegister');

            if (form) {
                // Init validation fv
                let fv = FormValidation.formValidation(
                    form,
                    {
                        fields: {
                            Phone: {
                                validators: {
                                    notEmpty: {
                                        message: 'The ID is required'
                                    }
                                }
                            },
                            Name: {
                                validators: {
                                    notEmpty: {
                                        message: 'The name is required'
                                    }
                                }
                            },
                            Email: {
                                validators: {
                                    emailAddress: {
                                        message: 'The email address is not valid'
                                    }
                                }
                            },
                            Passcode: {
                                validators: {
                                    notEmpty: {
                                        message: 'The passcode is required'
                                    },
                                    stringLength: {
                                        min: 6,
                                        message: 'The passcode must be at least 6 characters'
                                    }
                                }
                            }
                        },
                        plugins: {
                            trigger: new FormValidation.plugins.Trigger(),
                            bootstrap: new FormValidation.plugins.Bootstrap5({
                                rowSelector: '.mb-6'
                            })
                        }
                    }
                );
                
                // handle fv validation valid event
                fv.on('core.form.valid', function () {
                    // get form data
                    const formData = new FormData(form);
                    $this.registerUser(formData);
                });
                
                
                form.addEventListener('submit', function (e) {
                    e.preventDefault();
                });
                
                // handle sign up button click
                let btnSignUp = document.getElementById('btnSignUp');
                if (btnSignUp) {
                    btnSignUp.addEventListener('click', function () {
                        fv.validate();
                    });
                }
            }

        },

        // Register user
        registerUser: function (formData) {
            const $this = this;
            // show spinner
            this.showSpinner(true);

            const data = {
                Phone: formData.get('Phone'),
                Name: formData.get('Name'),
                Email: formData.get('Email'),
                Passcode: formData.get('Passcode'),
                Gender: formData.get('Gender') ?? '2' // Unknown
            };
            
            // call api to register user
            app.api.identity.register(data, {
                abpHandleError: false
            })
                .then(function (response) {
                    // If the response is valid, store the TableId
                    if (response) {
                        
                        Swal.fire({
                            icon: 'success',
                            title: 'Register successfully',
                            text: 'Please login.',
                            willClose: () => {
                                // redirect to login page
                                window.location.href = '/login';
                            }
                        });
                                               
                        
                    } else {
                        // show message
                        app.showMessage( 'Register failed. Please try again.','error');
                    }
                    $this.showSpinner(false);
                })
                .catch(function (error) {
                    $this.showSpinner(false);
                    console.log('Error to register user:', error);
                    
                    const errorText = error.responseText  || 'Register failed. Please try again.';
                    
                    // show message
                    app.showMessage( errorText,'error');
                });
                           
        },

        // Show or hide the spinner
        showSpinner: function (show) {
            if (show === true) {
                abp.ui.setBusy();
            } else {
                abp.ui.clearBusy();
            }
        }
    }

})();

// Initialize the register module
register.init();
