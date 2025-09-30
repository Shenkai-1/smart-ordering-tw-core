using Microsoft.Extensions.Localization;
using SmartOrdering.BackOffice.Pages.Components.BannerSettingGroup;
using SmartOrdering.Localization;
using SmartOrdering.Permissions;
using Volo.Abp.SettingManagement.Web.Pages.SettingManagement;

namespace SmartOrdering.BackOffice.Settings;

public class BannerSettingManagementPageContributor: SettingPageContributorBase
{
    public BannerSettingManagementPageContributor()
    {
        RequiredPermissions(SmartOrderingPermissions.Settings.Banner);
    }

    public override Task ConfigureAsync(SettingPageCreationContext context)
    {
        var l = context.ServiceProvider.GetRequiredService<IStringLocalizer<BackOfficeResource>>();
        context.Groups.Add(
            new SettingPageGroup(
                "Banner.Settings",
                l["Menu:Banner"],
                typeof(BannerSettingGroupViewComponent)
            )
        );
        return Task.CompletedTask;
    }
}