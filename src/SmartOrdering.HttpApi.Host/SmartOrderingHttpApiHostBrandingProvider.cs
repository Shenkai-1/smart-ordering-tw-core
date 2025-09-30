using Microsoft.Extensions.Localization;
using SmartOrdering.Localization;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Ui.Branding;

namespace SmartOdering.HttpApi.Host;

/// <summary>
/// This class is used to define the branding of your application.
/// </summary>
[Dependency(ReplaceServices = true)]
public class SmartOrderingHttpApiHostBrandingProvider : DefaultBrandingProvider
{
    private IStringLocalizer<SmartOrderingResource> _localizer;

    /// <summary>
    /// Creates a new instance of <see cref="SmartOrderingHttpApiHostBrandingProvider"/>.
    /// </summary>
    /// <param name="localizer"></param>
    public SmartOrderingHttpApiHostBrandingProvider(IStringLocalizer<SmartOrderingResource> localizer)
    {
        _localizer = localizer;
    }

    public override string AppName => _localizer["AppName"];
}