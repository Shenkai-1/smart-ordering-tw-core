using Volo.Abp.Identity;

namespace SmartOrdering;

public static class SmartOrderingConsts
{
    public const string DbTablePrefix = "App";
    public const string? DbSchema = null;
    public const string AdminEmailDefaultValue = "admin@smartordering.tnsolution.vn";
    public const string AdminPasswordDefaultValue = IdentityDataSeedContributor.AdminPasswordDefaultValue;
    public const string KioskApiGroupName = "Kiosk";
    public const string KioskApiGroupDisplayName = "Kiosk API";

    // Members
    public const string MemberUserRole = "member";
}