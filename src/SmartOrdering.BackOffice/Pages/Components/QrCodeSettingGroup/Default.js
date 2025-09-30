(function ($) {

   
    $(function () {

        // var l = abp.localization.getResource('BackOffice');
        function reloadImage(imgId) {
            const img = document.getElementById(imgId);
            const src = img.src;
            img.src = src.split('?')[0] + '?text=SmartOrdering.Haha&t=' + new Date().getTime(); // Append a timestamp
        }
        

        $("#QrcodeSettingsForm").on('submit', function (event) {
            event.preventDefault();

            if (!$(this).valid()) {
                return;
            }

            // show sample qr code preview
            // const qrCodeUrl = abp.appPath + 'api/app/qr-code/generate?text=' + form.mobileAppUrl ?? 'SmartOrdering.Haha';
            // $("#qrCodePreview").attr('src', qrCodeUrl);
            
            const form = $(this).serializeFormToObject();

            const qrcodeSettingsUpdate = function(input, ajaxParams) {
                return abp.ajax($.extend(true, {
                    url: abp.appPath + 'api/app/qrcode-settings',
                    type: 'PUT',
                    dataType: null,
                    data: input,
                    contentType: false, // Let the browser set the appropriate content type for FormData
                    processData: false // Prevent jQuery from trying to process the FormData
                }, $.extend(true, {}, ajaxParams)));
            };
            
            console.log(form);

            const formData = new FormData();
            formData.append('mobileAppUrl', form.mobileAppUrl);
            formData.append('isUseLogo', form.isUseLogo);
            // formData.append('logoFile', form.logoFile);
            formData.append('color', form.color);
            formData.append('type', form.type);
            
            // find file input
            const fileInput = document.getElementById('LogoFile');
            if (fileInput.files.length > 0) {
                formData.append('logoFile', fileInput.files[0]);
            }
            
            qrcodeSettingsUpdate(formData).then(function (result) {
                $(document).trigger("AbpSettingSaved");
                
                // reload qr code preview image
                reloadImage('qrCodePreview');
                
                // clear file input
                fileInput.value = '';
                
            });
            

        });
    });

})(jQuery);
