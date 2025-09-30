using SmartOrdering.Localization;
using Volo.Abp.UI.Navigation;

// using Volo.Abp.TenantManagement.Web.Navigation;

namespace SmartOdering.HttpApi.Host.Menus;

public class MenuContributor : IMenuContributor
{
    public async Task ConfigureMenuAsync(MenuConfigurationContext context)
    {
        if (context.Menu.Name == StandardMenus.Main)
        {
            await ConfigureMainMenuAsync(context);
        }
    }

    private static Task ConfigureMainMenuAsync(MenuConfigurationContext context)
    {
        var l = context.GetLocalizer<SmartOrderingResource>();

        // 1. Dashboard
        context.Menu.Items.Insert(
            0,
            new ApplicationMenuItem(
                Menus.Dashboard,
                l["Menu:Dashboard"],
                "~/",
                icon: "ti ti-dashboard",
                order: 0
                // , requiredPermissionName: BackOfficePermissions.Dashboard.Default
            )
        );

        //Administration
        var administration = context.Menu.GetAdministration();

        // Remove admin menu from context menu
        context.Menu.TryRemoveMenuItem(administration.Name);

        // administration.Order = 5;
        // //Administration->Tenant Management
        // // administration.SetSubItemOrder(TenantManagementMenuNames.GroupName, 2);
        // //Administration->Identity
        // administration.SetSubItemOrder(IdentityMenuNames.GroupName, 2);
        //
        // //Administration->Settings
        // administration.SetSubItemOrder(SettingManagementMenuNames.GroupName, 7);

        return Task.CompletedTask;
    }
}