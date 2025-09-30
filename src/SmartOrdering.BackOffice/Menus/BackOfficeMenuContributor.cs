// using SmartOrdering.BackOffice.Localization;

using SmartOrdering.Localization;
using SmartOrdering.Permissions;
using Volo.Abp.Identity;
using Volo.Abp.SettingManagement;
using Volo.Abp.UI.Navigation;

// using Volo.Abp.TenantManagement.Web.Navigation;

namespace SmartOrdering.BackOffice.Menus;

public class BackOfficeMenuContributor : IMenuContributor
{
    public async Task ConfigureMenuAsync(MenuConfigurationContext context)
    {
        if (context.Menu.Name == StandardMenus.Main)
        {
            await ConfigureMainMenuAsync(context);
        }

        if (context.Menu.Name == StandardMenus.User)
        {
            var l = context.GetLocalizer<BackOfficeResource>();
            context.Menu.AddItem(
                new ApplicationMenuItem(
                    "Account.Manage",
                    l["ManageYourProfile"],
                    url: "/Account/Manage",
                    icon: "ti ti-profile"
                )
            );

            context.Menu.AddItem(
                new ApplicationMenuItem(
                    "Account.Logout",
                    l["Logout"],
                    url: "/Account/Logout",
                    icon: "ti ti-power-off"
                )
            );
        }
    }

    private static Task ConfigureMainMenuAsync(MenuConfigurationContext context)
    {
        var l = context.GetLocalizer<BackOfficeResource>();

        // 1. Dashboard
        context.Menu.Items.Insert(
            0,
            new ApplicationMenuItem(
                BackOfficeMenus.Dashboard,
                l["Menu:Dashboard"],
                "~/",
                icon: "ti ti-dashboard",
                order: 0
                // , requiredPermissionName: BackOfficePermissions.Dashboard.Default
            )
        );

        // 2. Inventory
        var inventoryMenu = new ApplicationMenuItem(
            BackOfficeMenus.Inventory,
            l["Menu:Inventory"],
            icon: "ti ti-building-warehouse",
            order: 1
            , requiredPermissionName: SmartOrderingPermissions.Category.Default
        );

        inventoryMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Inventory_Categories,
                l["Menu:Categories"],
                url: "/Inventory/Categories",
                icon: "ti ti-category",
                order: 0
                , requiredPermissionName: SmartOrderingPermissions.Category.Default
            )
        );

        inventoryMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Inventory_Products,
                l["Menu:Products"],
                url: "/Inventory/Products",
                icon: "ti ti-burger",
                order: 1
                , requiredPermissionName: SmartOrderingPermissions.Product.Default
            )
        );

        // Material Management
        inventoryMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Inventory_Materials,
                l["Menu:Materials"],
                url: "/Inventory/Materials",
                icon: "ti ti-package",
                order: 2
                , requiredPermissionName: SmartOrderingPermissions.Material.Default
            )
        );

        context.Menu.AddItem(inventoryMenu);

        // 3. Members
        var membersMenu = new ApplicationMenuItem(
            BackOfficeMenus.Members,
            l["Menu:Members"],
            icon: "ti ti-users",
            order: 2
            , requiredPermissionName: SmartOrderingPermissions.Member.Default
        );

        membersMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Members_Search,
                l["Menu:SearchMembers"],
                url: "/Members/Search",
                icon: "ti ti-user-search",
                order: 0
                , requiredPermissionName: SmartOrderingPermissions.Member.Default
            )
        );

        membersMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Members_TopupEwallet,
                l["Menu:TopupEwallet"],
                url: "/Members/WalletTopups",
                icon: "ti ti-wallet",
                order: 1
                , requiredPermissionName: SmartOrderingPermissions.Member.Default
            )
        );

        context.Menu.AddItem(membersMenu);

        // 4. Marketing
        var marketingMenu = new ApplicationMenuItem(
            BackOfficeMenus.Marketing,
            l["Menu:Marketing"],
            icon: "ti ti-ad-circle",
            order: 3
            , requiredPermissionName: SmartOrderingPermissions.Promotion.Default
        );

        marketingMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Marketing_Promotions,
                l["Menu:Promotions"],
                url: "/Marketing/Promotions",
                icon: "ti ti-location-discount",
                order: 0
                , requiredPermissionName: SmartOrderingPermissions.Promotion.Default
            )
        );

        marketingMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Marketing_VirtualAwards,
                l["Menu:VirtualAwards"],
                url: "/Marketing/VirtualAwards",
                icon: "ti ti-gift",
                order: 1
                , requiredPermissionName: SmartOrderingPermissions.VirtualAward.Default
            )
        );

        // Lucky Draw
        marketingMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Marketing_LuckyDraw,
                l["Menu:LuckyDraw"],
                //TODO: Change URL
                url: "/Marketing/LuckyDraws",
                icon: "ti ti-wheel",
                order: 2
                , requiredPermissionName: SmartOrderingPermissions.LuckyDraw.Default
            )
        );

        context.Menu.AddItem(marketingMenu);

        // 5. Table Management
        context.Menu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.TableManagement,
                l["Menu:TableManagement"],
                url: "/TableManagement",
                icon: "ti ti-desk",
                order: 4
                , requiredPermissionName: SmartOrderingPermissions.Table.Default
            )
        );


        // 6. Order Management
        var orderManagementMenu = new ApplicationMenuItem(
            BackOfficeMenus.OrderManagement,
            l["Menu:OrderManagement"],
            url: "/OrderManagement/",
            icon: "ti ti-shopping-cart",
            order: 6
            // , requiredPermissionName: SmartOrderingPermissions.Order.Default
        )
        {
            // IsDisabled = true
        };

        context.Menu.AddItem(orderManagementMenu);


        // 8. Reports
        var reportsMenu = new ApplicationMenuItem(
            BackOfficeMenus.Reports,
            l["Menu:Reports"],
            icon: "ti ti-chart-pie",
            order: 7
            // , requiredPermissionName: SmartOrderingPermissions.Report.Default
        )
        {
            IsDisabled = true
        };

        reportsMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.OrderManagement_CashReconciliation,
                l["Menu:CashReconciliation"],
                url: "#",
                // url: "/OrderManagement/CashReconciliation",
                icon: "ti ti-calendar-dollar",
                order: 1
                // , requiredPermissionName: SmartOrderingPermissions.CashReconciliation.Default
            )

            {
                IsDisabled = true
            }
        );


        reportsMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Reports,
                l["MemberReport"],
                url: "/Reports/Member",
                icon: "ti ti-users",
                order: 1
                // , requiredPermissionName: SmartOrderingPermissions.Order.Default
            )
        );
        reportsMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Reports,
                l["ProductReport"],
                url: "/Reports/Product",
                icon: "ti ti-category",
                order: 2
                // , requiredPermissionName: SmartOrderingPermissions.Order.Default
            )
        );
        reportsMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Reports,
                l["VirtualAwardReport"],
                url: "/Reports/VirtualAward",
                icon: "ti ti-gift",
                order: 3
                // , requiredPermissionName: SmartOrderingPermissions.Order.Default
            )
        );


        reportsMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Reports,
                l["MarketingReport"],
                url: "/Reports/Maketing",
                icon: "ti ti-ad-circle",
                order: 4
                // , requiredPermissionName: SmartOrderingPermissions.Order.Default
            )
        );

        reportsMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Reports,
                l["SaleReport"],
                // url: "/Reports/Sales",
                icon: "ti ti-shopping-cart",
                order: 5
                // , requiredPermissionName: SmartOrderingPermissions.Order.Default
            )
            {
                IsDisabled = true
            }
        );
        reportsMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Reports,
                l["EWalletHistory"],
                // url: "/Reports/EwalletHistory",
                icon: "ti ti-wallet",
                order: 6
                // , requiredPermissionName: SmartOrderingPermissions.Order.Default
            )
            {
                IsDisabled = true
            }
        );

        // for (int i = 1; i <= 10; i++)
        // {
        //     string[] icons =
        //     [
        //         "ti ti-chart-bar", "ti ti-chart-line", "ti ti-chart-pie", "ti ti-chart-area", "ti ti-chart-bar",
        //         "ti ti-chart-line", "ti ti-chart-pie", "ti ti-chart-area", "ti ti-chart-bar", "ti ti-chart-line"
        //     ];
        //
        //     // random icon
        //     var randomIndex = new Random().Next(0, icons.Length);
        //
        //     reportsMenu.AddItem(
        //         new ApplicationMenuItem(
        //             BackOfficeMenus.OrderManagement_CashReconciliation,
        //             l["Menu:Report"] + " " + i,
        //             url: "#",
        //             icon: icons[randomIndex],
        //             order: i + 1
        //             // , requiredPermissionName: SmartOrderingPermissions.CashReconciliation.Default
        //         )
        //
        //         {
        //             IsDisabled = true
        //         }
        //     );
        // }

        context.Menu.AddItem(reportsMenu);

        // 8. Admin
        var adminMenu = new ApplicationMenuItem(
            BackOfficeMenus.AdminSettings,
            l["Menu:AdminSettings"],
            icon: "ti ti-settings",
            order: 8
        );

        adminMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Admin_Users,
                l["Menu:Users"],
                url: "/Identity/Users",
                icon: "ti ti-users",
                order: 0
                , requiredPermissionName: IdentityPermissions.Users.Default
            )
        );

        adminMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Admin_Roles,
                l["Menu:Roles"],
                url: "/Identity/Roles",
                icon: "ti ti-lock",
                order: 1
                , requiredPermissionName: IdentityPermissions.Roles.Default
            )
        );

        // adminMenu.AddItem(
        //     new ApplicationMenuItem(
        //         BackOfficeMenus.Admin_Permissions,
        //         l["Menu:Permissions"],
        //         url: "/Admin/Permissions",
        //         icon: "ti ti-lock",
        //         order: 2
        //     )
        // );

        // adminMenu.AddItem(
        //     new ApplicationMenuItem(
        //         BackOfficeMenus.Admin_AuditLogs,
        //         l["Menu:AuditLogs"],
        //         url: "/Admin/AuditLogs",
        //         icon: "ti ti-lock",
        //         order: 3
        //     )
        // );

        adminMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Admin_Languages,
                l["Menu:Languages"],
                url: "/Admin/Localization/Languages",
                icon: "ti ti-language",
                order: 4
            )
            {
                // IsDisabled = true,
                // RequiredPermissionName = BackOfficePermissions.Languages.Default
            }
        );

        adminMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Admin_Settings,
                l["Menu:Settings"],
                url: "/SettingManagement",
                icon: "ti ti-settings",
                order: 5
                , requiredPermissionName: SmartOrderingPermissions.Settings.Default
            )
        );

        // receipt management
        adminMenu.AddItem(
            new ApplicationMenuItem(
                BackOfficeMenus.Admin_ReceiptManagement,
                l["Menu:ReceiptManagement"],
                url: "#",
                // url: "/Admin/ReceiptManagement",
                icon: "ti ti-receipt",
                order: 5
                , requiredPermissionName: SmartOrderingPermissions.Receipt.Default
            )
            {
                IsDisabled = true
            }
        );

        // Tenant Management
        // adminMenu.AddItem(
        //     new ApplicationMenuItem(
        //         BackOfficeMenus.Admin_TenantManagement,
        //         l["Menu:TenantManagement"],
        //         url: "/Admin/TenantManagement",
        //         icon: "ti ti-lock",
        //         order: 7
        //     )
        // );

        context.Menu.AddItem(adminMenu);


        // //Administration
        var administration = context.Menu.GetAdministration();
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