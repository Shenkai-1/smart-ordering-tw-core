// using SmartOrdering.BackOffice.Localization;

using SmartOrdering.Localization;
using Volo.Abp.Application.Services;

namespace SmartOrdering.BackOffice.Services;

/* Inherit your application services from this class. */
public abstract class BackOfficeAppService : ApplicationService
{
    protected BackOfficeAppService()
    {
        LocalizationResource = typeof(BackOfficeResource);
    }
}