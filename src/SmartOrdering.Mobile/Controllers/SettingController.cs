using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.Settings;

namespace SmartOrdering.Mobile.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class SettingController: MobileController
{
    protected IBannerSettingsAppService BannerSettingsAppService => LazyServiceProvider.LazyGetRequiredService<IBannerSettingsAppService>();
    
    [HttpGet]
    [Route("banner")]
    public async Task<BannerSettingsDto> GetBannerSettingsAsync()
    {
        return await BannerSettingsAppService.GetAsync();
    }
}