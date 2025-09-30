namespace SmartOrdering.BackOffice.Menus;

public class BackOfficeMenus
{
    private const string Prefix = "BackOffice";

    public const string Dashboard = Prefix + ".Dashboard";

    // Inventory Management menus
    public const string Inventory = Prefix + ".Inventory";
    public const string Inventory_Products = Inventory + ".Products";

    public const string Inventory_Categories = Inventory + ".ProductCategories";

    // Material Management
    public const string Inventory_Materials = Inventory + ".Materials";

    // Members menus
    public const string Members = Prefix + ".Members";
    public const string Members_Search = Members + ".Search";
    public const string Members_TopupEwallet = Members + ".TopupEwallet";

    // Marketing menus
    public const string Marketing = Prefix + ".Marketing";
    public const string Marketing_Promotions = Marketing + ".Promotions";

    public const string Marketing_VirtualAwards = Marketing + ".VirtualAwards";

    // Lucky Draw
    public const string Marketing_LuckyDraw = Marketing + ".LuckyDraw";

    // table Management
    public const string TableManagement = Prefix + ".TableManagement";

    // Admin menus
    public const string AdminSettings = Prefix + ".AdminSettings";
    public const string Admin_Users = AdminSettings + ".Users";
    public const string Admin_Roles = AdminSettings + ".Roles";
    public const string Admin_Permissions = AdminSettings + ".Permissions";
    public const string Admin_AuditLogs = AdminSettings + ".AuditLogs";
    public const string Admin_Languages = AdminSettings + ".Languages";
    public const string Admin_Settings = AdminSettings + ".Settings";
    public const string Admin_TenantManagement = AdminSettings + ".TenantManagement";
    public const string Admin_ReceiptManagement = AdminSettings + ".ReceiptsManagement";

    // Order Management
    public const string OrderManagement = Prefix + ".OrderManagement";

    // current order
    public const string OrderManagement_CurrentOrders = OrderManagement + ".CurrentOrder";

    // Cash Reconciliation
    public const string OrderManagement_CashReconciliation = OrderManagement + ".CashReconciliation";

    // Reports
    public const string Reports = Prefix + ".Reports";
    public const string Report_MemberList = Reports + ".MemberList";
    public const string Report_EwalletHistory = Reports + ".EwalletHistory";

    // public const string Reports_Sales = Reports + ".Sales";
}