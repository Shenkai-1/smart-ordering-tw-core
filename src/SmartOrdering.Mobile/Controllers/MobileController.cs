using Microsoft.AspNetCore.Authorization;
using SmartOrdering.Mobile.Localization;
using Volo.Abp.AspNetCore.Mvc;

namespace SmartOrdering.Mobile.Controllers;

[Authorize]
public abstract class MobileController : AbpControllerBase
{
    protected MobileController()
    {
        LocalizationResource = typeof(MobileResource);
    }
}