using Microsoft.Extensions.Localization;
using SmartOrdering.BackOffice.Pages.Components.QrcodeSettingGroup;
using SmartOrdering.Localization;
using SmartOrdering.Permissions;
using Volo.Abp.SettingManagement.Web.Pages.SettingManagement;

namespace SmartOrdering.BackOffice.Settings;

public class QrcodeSettingManagementPageContributor: SettingPageContributorBase
{
    public QrcodeSettingManagementPageContributor()
    {
        RequiredPermissions(SmartOrderingPermissions.Settings.Qrcode);
    }

    public override Task ConfigureAsync(SettingPageCreationContext context)
    {
        var l = context.ServiceProvider.GetRequiredService<IStringLocalizer<BackOfficeResource>>();
        context.Groups.Add(
            new SettingPageGroup(
                "Qrcode.Settings",
                l["Menu:Qrcode"],
                typeof(QrcodeSettingGroupViewComponent)
            )
        );
        return Task.CompletedTask;
    }
}