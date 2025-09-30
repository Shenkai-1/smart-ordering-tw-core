using SmartOrdering.Localization;
using Volo.Abp.Application.Services;

namespace SmartOrdering;

/* Inherit your application services from this class.
 */
public abstract class SmartOrderingAppService : ApplicationService
{
    protected SmartOrderingAppService()
    {
        LocalizationResource = typeof(SmartOrderingResource);
    }
}