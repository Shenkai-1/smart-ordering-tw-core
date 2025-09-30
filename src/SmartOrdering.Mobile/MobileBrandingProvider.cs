using Microsoft.Extensions.Localization;
using SmartOrdering.Mobile.Localization;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Ui.Branding;

namespace SmartOrdering.Mobile;

[Dependency(ReplaceServices = true)]
public class MobileBrandingProvider : DefaultBrandingProvider
{
    private IStringLocalizer<MobileResource> _localizer;

    public MobileBrandingProvider(IStringLocalizer<MobileResource> localizer)
    {
        _localizer = localizer;
    }

    public override string AppName => _localizer["AppName"];
}