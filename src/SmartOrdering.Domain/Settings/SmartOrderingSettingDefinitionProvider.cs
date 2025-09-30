using Volo.Abp.Settings;

namespace SmartOrdering.Settings;

public class SmartOrderingSettingDefinitionProvider : SettingDefinitionProvider
{
    public override void Define(ISettingDefinitionContext context)
    {
        //Define your own settings here. Example:
        context.Add(new SettingDefinition(
            SmartOrderingSettings.BannerSettingNames.NumberOfBanners, "4" , isVisibleToClients: true)
        );
        context.Add(new SettingDefinition(SmartOrderingSettings.BannerSettingNames.TimeInterval, "5000", isVisibleToClients: true));
        context.Add(new SettingDefinition(SmartOrderingSettings.BannerSettingNames.MobileBannerWidth, "801", isVisibleToClients: true));
        context.Add(new SettingDefinition(SmartOrderingSettings.BannerSettingNames.MobileBannerHeight, "207", isVisibleToClients: true));
        context.Add(new SettingDefinition(SmartOrderingSettings.BannerSettingNames.KioskBannerWidth, "801", isVisibleToClients: true));
        context.Add(new SettingDefinition(SmartOrderingSettings.BannerSettingNames.KioskBannerHeight, "207", isVisibleToClients: true));
        
        context.Add(new SettingDefinition(SmartOrderingSettings.QrcodeSettingNames.IsUseLogo, "false"));
        context.Add(new SettingDefinition(SmartOrderingSettings.QrcodeSettingNames.Logo, ""));
        context.Add(new SettingDefinition(SmartOrderingSettings.QrcodeSettingNames.Color, "#000000", isVisibleToClients: true));
        context.Add(new SettingDefinition(SmartOrderingSettings.QrcodeSettingNames.Type, "0"));
        context.Add(new SettingDefinition(SmartOrderingSettings.QrcodeSettingNames.MobileAppUrl, "https://smartordering.haha", isVisibleToClients: true));
        
        
    }
}