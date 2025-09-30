using Volo.Abp.AspNetCore.Mvc.UI.Bundling;

namespace SmartOrdering.BackOffice.Settings;

public class SmartOrderingSettingScriptBundleContributor : BundleContributor
{
    public override void ConfigureBundle(BundleConfigurationContext context)
    {
        context.Files.AddIfNotContains("/client-proxies/app-proxy.js");
        // context.Files.AddIfNotContains("/Pages/XXX/Shared/Components/Comments/default.js");
    }
}