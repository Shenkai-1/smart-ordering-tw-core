using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Localization;
using SmartOrdering.Localization;
using SmartOrdering.Settings;
using Volo.Abp.AspNetCore.Mvc;
using Volo.Abp.Auditing;
using Volo.Abp.SettingManagement;
using Volo.Abp.SettingManagement.Web;

namespace SmartOrdering.BackOffice.Pages.Components.QrcodeSettingGroup;

public class QrcodeSettingGroupViewComponent : AbpViewComponent
{
    protected IQrcodeSettingsAppService QrcodeSettingsAppService { get; }

    public QrcodeSettingGroupViewComponent(
        IQrcodeSettingsAppService qrcodeSettingsAppService)
    {
        QrcodeSettingsAppService = qrcodeSettingsAppService;
        ObjectMapperContext = typeof(AbpSettingManagementWebModule);
    }

    public virtual async Task<IViewComponentResult> InvokeAsync()
    {
        var qrcodeSettings = await QrcodeSettingsAppService.GetAsync();
        var model = ObjectMapper.Map<QrcodeSettingsDto, UpdateQrcodeSettingsViewModel>(qrcodeSettings);
        return View("~/Pages/Components/QrcodeSettingGroup/Default.cshtml", model);
    }

    public class UpdateQrcodeSettingsViewModel
    {
        [Required]
        [Display(Name = "UseLogo")]
        public bool IsUseLogo { get; set; } = false;
        
        [Required]
        [Display(Name = "ColorInHex", Description = "ColorInHex")]
        public string? Color { get; set; } = "#000000";
        
        [Required]
        [Display(Name = "QrcodeShape")]
        public QrCodeType Type { get; set; } = QrCodeType.Square;
        
        [Required]
        [Display(Name = "MobileAppUrl")]
        public string? MobileAppUrl { get; set; }
        
        [Display(Name = "Logo")]
        public IFormFile? LogoFile { get; set; }
    }
    
    public enum QrCodeType
    {
        Square,
        Circle,
        Oval,
    }
}
