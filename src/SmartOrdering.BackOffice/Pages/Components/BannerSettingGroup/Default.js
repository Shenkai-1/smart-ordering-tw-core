(function ($) {

   
    $(function () {

        // var l = abp.localization.getResource('BackOffice');

        $("#BannerSettingsForm").on('submit', function (event) {
            event.preventDefault();

            if (!$(this).valid()) {
                return;
            }

            const form = $(this).serializeFormToObject();
            smartOrdering.settings.bannerSettings.update(form).then(function (result) {
                $(document).trigger("AbpSettingSaved");
            });

        });
    });

})(jQuery);
