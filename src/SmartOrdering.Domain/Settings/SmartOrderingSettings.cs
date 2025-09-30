using Volo.Abp.Emailing;

namespace SmartOrdering.Settings;

public static class SmartOrderingSettings
{
    private const string Prefix = "SmartOrdering";

    //Add your own setting names here. Example:
    public static class BannerSettingNames
    {
        public const string NumberOfBanners = Prefix + ".Banner.NumberOfBanners";
        public const string TimeInterval = Prefix + ".Banner.TimeInterval";
        public const string MobileBannerWidth = Prefix + ".Banner.MobileBannerWidth";
        public const string MobileBannerHeight = Prefix + ".Banner.MobileBannerHeight";
        public const string KioskBannerWidth = Prefix + ".Banner.KioskBannerWidth";
        public const string KioskBannerHeight = Prefix + ".Banner.KioskBannerHeight";
    }
    
    public static class QrcodeSettingNames
    {
        public const string IsUseLogo = Prefix + ".Qrcode.IsUseLogo";
        public const string Logo = Prefix + ".Qrcode.Logo";
        public const string Color = Prefix + ".Qrcode.Color";
        public const string Type = Prefix + ".Qrcode.Type";
        public const string MobileAppUrl = Prefix + ".Qrcode.MobileAppUrl";
    }
}