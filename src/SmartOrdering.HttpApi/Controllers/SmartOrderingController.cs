using SmartOrdering.Localization;
using Volo.Abp.AspNetCore.Mvc;

namespace SmartOrdering.Controllers;

/* Inherit your controllers from this class.
 */
public abstract class SmartOrderingController : AbpControllerBase
{
    protected SmartOrderingController()
    {
        LocalizationResource = typeof(SmartOrderingResource);
    }
}