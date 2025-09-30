using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace SmartOrdering.Settings;

public interface IBannerSettingsAppService : IApplicationService
{
    /// <summary>
    /// Get the banner settings
    /// </summary>
    /// <returns></returns>
    Task<BannerSettingsDto> GetAsync();

    /// <summary>
    /// Update the banner settings
    /// </summary>
    /// <param name="input"></param>
    /// <returns></returns>
    Task UpdateAsync(UpdateBannerSettingsDto input);
}

public class BannerSettingsDto
{
    /// <summary>
    /// Number of banners to display
    /// </summary>
    public int NumberOfBanners { get; set; } = 5; // Default is 5
    
    /// <summary>
    /// Time interval between each banner
    /// </summary>
    public int TimeInterval { get; set; } = 5000; // Default is 5 seconds
    
    /// <summary>
    /// Width of the banner in mobile view (in pixels)
    /// </summary>
    public int MobileBannerWidth { get; set; } = 801;
    
    /// <summary>
    /// Height of the banner in mobile view (in pixels)
    /// </summary>
    public int MobileBannerHeight { get; set; } = 207; 
    
    /// <summary>
    /// Width of the banner in kiosk view (in pixels)
    /// </summary>
    public int KioskBannerWidth { get; set; } = 801;
    
    /// <summary>
    /// Height of the banner in kiosk view (in pixels)
    /// </summary>
    public int KioskBannerHeight { get; set; } = 207;
}

public class UpdateBannerSettingsDto : BannerSettingsDto
{
    
}

