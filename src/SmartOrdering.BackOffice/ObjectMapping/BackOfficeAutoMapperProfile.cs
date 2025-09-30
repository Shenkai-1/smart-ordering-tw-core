using AutoMapper;
using SmartOrdering.BackOffice.Pages.Components.BannerSettingGroup;
using SmartOrdering.BackOffice.Pages.Components.QrcodeSettingGroup;
using SmartOrdering.Settings;

namespace SmartOrdering.BackOffice.ObjectMapping;

public class BackOfficeAutoMapperProfile : Profile
{
    public BackOfficeAutoMapperProfile()
    {
        /* Create your AutoMapper object mappings here */
        
        CreateMap<BannerSettingsDto, BannerSettingGroupViewComponent.UpdateBannerSettingsViewModel>();
        
        CreateMap<QrcodeSettingsDto, QrcodeSettingGroupViewComponent.UpdateQrcodeSettingsViewModel>();
    }
}