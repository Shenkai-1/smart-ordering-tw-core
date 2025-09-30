/**
 * @fileoverview This file is used to define the main module of the application.
 * It initializes the app and starts the server.
 */

var abp = abp || {};
(function ($) {
  if (!Swal || !$) {
    return;
  }
  const lso = abp.localization.getResource('SmartOrdering');  // SmartOrdering localization (from shared resource)

  const l = abp.localization.getResource('BackOffice');       // BackOffice localization (this module)

// override the default configurations

// override abp.message configuration
  abp.libs.sweetAlert = {
    config: {
      'default': {},
      info: {
        icon: 'info'
      },
      success: {
        icon: 'success'
      },
      warn: {
        icon: 'warning'
      },
      error: {
        icon: 'error'
      },
      confirm: {
        icon: 'warning',
        title: l('AreYouSure'),
        showCancelButton: true,
        reverseButtons: true,
        confirmButtonText: l('Yes'),
        cancelButtonText: l('Cancel')
      }
    }
  };
  
})(jQuery);