// using SmartOrdering.BackOffice.Localization;

using SmartOrdering.Localization;
using Volo.Abp.AspNetCore.Mvc.UI.RazorPages;

namespace SmartOrdering.BackOffice.Pages;

/* Inherit your PageModel classes from this class.
 */
public abstract class BackOfficePageModel : AbpPageModel
{
    protected BackOfficePageModel()
    {
        LocalizationResourceType = typeof(BackOfficeResource);
        ObjectMapperContext = typeof(BackOfficeModule);
    }
}