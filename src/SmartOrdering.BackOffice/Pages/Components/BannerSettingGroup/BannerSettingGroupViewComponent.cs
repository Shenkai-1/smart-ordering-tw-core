using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Localization;
using SmartOrdering.Localization;
using SmartOrdering.Settings;
using Volo.Abp.AspNetCore.Mvc;
using Volo.Abp.Auditing;
using Volo.Abp.SettingManagement;
using Volo.Abp.SettingManagement.Web;

namespace SmartOrdering.BackOffice.Pages.Components.BannerSettingGroup;

public class BannerSettingGroupViewComponent : AbpViewComponent
{
    protected IBannerSettingsAppService BannerSettingsAppService { get; }

    public BannerSettingGroupViewComponent(
        IBannerSettingsAppService bannerSettingsAppService)
    {
        BannerSettingsAppService = bannerSettingsAppService;
        ObjectMapperContext = typeof(AbpSettingManagementWebModule);
    }

    public virtual async Task<IViewComponentResult> InvokeAsync()
    {
        var bannerSettings = await BannerSettingsAppService.GetAsync();
        var model = ObjectMapper.Map<BannerSettingsDto, UpdateBannerSettingsViewModel>(bannerSettings);
        return View("~/Pages/Components/BannerSettingGroup/Default.cshtml", model);
    }

    public class UpdateBannerSettingsViewModel
    {
        [Required]
        [Display(Name = "NumberOfBanners")]
        [Range(1, int.MaxValue)]
        public int NumberOfBanners { get; set; } = 5; // Default is 5
    
        [Required]
        [Display(Name = "TimeInterval")]
        [Range(1000, int.MaxValue)]
        public int TimeInterval { get; set; } = 5000; // Default is 5 seconds
    
        [Required]
        [Display(Name = "MobileBannerWidth")]
        [Range(100, int.MaxValue)]
        public int MobileBannerWidth { get; set; } = 801;
    
        [Required]
        [Display(Name = "MobileBannerHeight")]
        [Range(50, int.MaxValue)]
        public int MobileBannerHeight { get; set; } = 207; 
    
        [Required]
        [Display(Name = "KioskBannerWidth")]
        [Range(100, int.MaxValue)]
        public int KioskBannerWidth { get; set; } = 801;
    
        [Required]
        [Display(Name = "KioskBannerHeight")]
        [Range(50, int.MaxValue)]
        public int KioskBannerHeight { get; set; } = 207;
    }
}
