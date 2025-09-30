using System;
using System.Threading.Tasks;
using SmartOrdering.Permissions;
using Volo.Abp;
using Volo.Abp.Emailing;
using Volo.Abp.MultiTenancy;
using Volo.Abp.SettingManagement;

namespace SmartOrdering.Settings;

// [Authorize(SmartOrderingPermissions.Settings.Banner)]
[Authorize]
public class BannerSettingsAppService : SettingManagementAppServiceBase, IBannerSettingsAppService
{
    public BannerSettingsAppService(ISettingManager settingManager)
    {
        SettingManager = settingManager;
    }

    protected ISettingManager SettingManager { get; }
    
    public async Task<BannerSettingsDto> GetAsync()
    {
        var settingsDto = new BannerSettingsDto()
        {
            NumberOfBanners = Convert.ToInt32(await SettingProvider.GetOrNullAsync(SmartOrderingSettings.BannerSettingNames.NumberOfBanners)),
            TimeInterval = Convert.ToInt32(await SettingProvider.GetOrNullAsync(SmartOrderingSettings.BannerSettingNames.TimeInterval)),
            MobileBannerWidth = Convert.ToInt32(await SettingProvider.GetOrNullAsync(SmartOrderingSettings.BannerSettingNames.MobileBannerWidth)),
            MobileBannerHeight = Convert.ToInt32(await SettingProvider.GetOrNullAsync(SmartOrderingSettings.BannerSettingNames.MobileBannerHeight)),
            KioskBannerWidth = Convert.ToInt32(await SettingProvider.GetOrNullAsync(SmartOrderingSettings.BannerSettingNames.KioskBannerWidth)),
            KioskBannerHeight = Convert.ToInt32(await SettingProvider.GetOrNullAsync(SmartOrderingSettings.BannerSettingNames.KioskBannerHeight))
        };

        if (CurrentTenant.IsAvailable)
        {
            settingsDto.NumberOfBanners = Convert.ToInt32(await SettingManager.GetOrNullForTenantAsync(SmartOrderingSettings.BannerSettingNames.NumberOfBanners, CurrentTenant.GetId(), false));
            settingsDto.TimeInterval = Convert.ToInt32(await SettingManager.GetOrNullForTenantAsync(SmartOrderingSettings.BannerSettingNames.TimeInterval, CurrentTenant.GetId(), false));
            settingsDto.MobileBannerWidth = Convert.ToInt32(await SettingManager.GetOrNullForTenantAsync(SmartOrderingSettings.BannerSettingNames.MobileBannerWidth, CurrentTenant.GetId(), false));
            settingsDto.MobileBannerHeight = Convert.ToInt32(await SettingManager.GetOrNullForTenantAsync(SmartOrderingSettings.BannerSettingNames.MobileBannerHeight, CurrentTenant.GetId(), false));
            settingsDto.KioskBannerWidth = Convert.ToInt32(await SettingManager.GetOrNullForTenantAsync(SmartOrderingSettings.BannerSettingNames.KioskBannerWidth, CurrentTenant.GetId(), false));
            settingsDto.KioskBannerHeight = Convert.ToInt32(await SettingManager.GetOrNullForTenantAsync(SmartOrderingSettings.BannerSettingNames.KioskBannerHeight, CurrentTenant.GetId(), false));
        }

        return settingsDto;
    }

    public async Task UpdateAsync(UpdateBannerSettingsDto input)
    {
        // Validate the input
        if (input.NumberOfBanners <= 4)
        {
            throw new UserFriendlyException("Number of banners must be greater than 4");
        }
        
        if (input.TimeInterval <=  1000)
        {
            throw new UserFriendlyException("Time interval must be greater than 1000");
        }
        
        if (input.MobileBannerWidth <= 800)
        {
            throw new UserFriendlyException("Mobile banner width must be greater than 800");
        }
        
        if (input.MobileBannerHeight <= 200)
        {
            throw new UserFriendlyException("Mobile banner height must be greater than 200");
        }
        
        if (input.KioskBannerWidth <= 800)
        {
            throw new UserFriendlyException("Kiosk banner width must be greater than 800");
        }
        
        if (input.KioskBannerHeight <= 200)
        {
            throw new UserFriendlyException("Kiosk banner height must be greater than 200");
        }
        
        // Update the settings
        await SettingManager.SetForTenantOrGlobalAsync(CurrentTenant.Id, SmartOrderingSettings.BannerSettingNames.NumberOfBanners, input.NumberOfBanners.ToString());
        await SettingManager.SetForTenantOrGlobalAsync(CurrentTenant.Id, SmartOrderingSettings.BannerSettingNames.TimeInterval, input.TimeInterval.ToString());
        await SettingManager.SetForTenantOrGlobalAsync(CurrentTenant.Id, SmartOrderingSettings.BannerSettingNames.MobileBannerWidth, input.MobileBannerWidth.ToString());
        await SettingManager.SetForTenantOrGlobalAsync(CurrentTenant.Id, SmartOrderingSettings.BannerSettingNames.MobileBannerHeight, input.MobileBannerHeight.ToString());
        await SettingManager.SetForTenantOrGlobalAsync(CurrentTenant.Id, SmartOrderingSettings.BannerSettingNames.KioskBannerWidth, input.KioskBannerWidth.ToString());
        await SettingManager.SetForTenantOrGlobalAsync(CurrentTenant.Id, SmartOrderingSettings.BannerSettingNames.KioskBannerHeight, input.KioskBannerHeight.ToString());
    }
}