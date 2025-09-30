using Microsoft.AspNetCore.Mvc.Razor.Internal;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.Extensions.Localization;
using SmartOrdering.Localization;
// using SmartOrdering.BackOffice.Localization;
using Volo.Abp.AspNetCore.Mvc.UI.Layout;

namespace SmartOrdering.BackOffice.Pages;

public class BackOfficePageBase : Page
{
    [RazorInject] public IStringLocalizer<BackOfficeResource> L { get; set; } = default!;

    [RazorInject] public IPageLayout PageLayout { get; set; } = default!;

    public override Task ExecuteAsync()
    {
        return Task.CompletedTask; // Will be overriden by razor pages. (.cshtml)
    }
}