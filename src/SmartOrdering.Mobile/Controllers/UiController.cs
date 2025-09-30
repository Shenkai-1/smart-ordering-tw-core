using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.Settings;
using SmartOrdering.Ui;

namespace SmartOrdering.Mobile.Controllers;

[Authorize]
[ApiController]
[Route("api/ui")]
public class UiController : MobileController
{
    protected IBannerSettingsAppService BannerSettingsAppService => LazyServiceProvider.LazyGetRequiredService<IBannerSettingsAppService>();
    private readonly IBannerAppService _bannerAppService;

    public UiController(IBannerAppService bannerAppService)
    {
        _bannerAppService = bannerAppService;
    }

    // Get Banner
    [HttpGet]
    [Route("banner")]
    public async Task<BannerSettings> GetBannerAsync()
    {
        var bannerSettings = await BannerSettingsAppService.GetAsync();
        var banners = await _bannerAppService.GetMobileAsync(bannerSettings.NumberOfBanners);
        
        return new BannerSettings
        {
            TimeInterval = bannerSettings.TimeInterval,
            Banners = banners,
            MobileBannerWidth = bannerSettings.MobileBannerWidth,
            MobileBannerHeight = bannerSettings.MobileBannerHeight
        };
    }
}

public class BannerSettings
{
    public int TimeInterval { get; set; }
    public List<string> Banners { get; set; } = new List<string>();
    public int MobileBannerWidth { get; set; }  
    public int MobileBannerHeight { get; set; }
}