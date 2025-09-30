using Volo.Abp.Reflection;

namespace SmartOrdering.Permissions;

public static class SmartOrderingPermissions
{
    public const string GroupName = "SmartOrdering";

    //Add your own permission names. Example:
    // public const string MyPermission1 = GroupName + ".MyPermission1";

    /// <summary>
    /// Permissions for Category entity.
    /// </summary>
    public static class Category
    {
        public const string Default = GroupName + ".Category";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for Meterial entity.
    /// </summary>
    public static class Meterial
    {
        public const string Default = GroupName + ".Meterial";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for Member entity.
    /// </summary>
    public static class Member
    {
        public const string Default = GroupName + ".Member";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for Product entity.
    /// </summary>
    public static class Product
    {
        public const string Default = GroupName + ".Product";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for ProductMaterial entity.
    /// </summary>
    public static class ProductMaterial
    {
        public const string Default = GroupName + ".ProductMaterial";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for Material entity.
    /// </summary>
    public static class Material
    {
        public const string Default = GroupName + ".Material";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for Promotion entity.
    /// </summary>
    public static class Promotion
    {
        public const string Default = GroupName + ".Promotion";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for Table entity.
    /// </summary>
    public static class Table
    {
        public const string Default = GroupName + ".Table";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for Wallet entity.
    /// </summary>
    public static class Wallet
    {
        public const string Default = GroupName + ".Wallet";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for WalletTopup entity.
    /// </summary>
    public static class WalletTopup
    {
        public const string Default = GroupName + ".WalletTopup";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for SerialNumber entity.
    /// </summary>
    public static class SerialNumber
    {
        public const string Default = GroupName + ".SerialNumber";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for Receipt entity.
    /// </summary>
    public static class Receipt
    {
        public const string Default = GroupName + ".Receipt";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for VirtualAward entity.
    /// </summary>
    public static class VirtualAward
    {
        public const string Default = GroupName + ".VirtualAward";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for LuckyDraw entity.
    /// </summary>
    public static class LuckyDraw
    {
        public const string Default = GroupName + ".LuckyDraw";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    public static class Lookup
    {
        public const string Default = GroupName + ".Lookup";
    }


    public static string[] GetAll()
    {
        return ReflectionHelper.GetPublicConstantsRecursively(typeof(SmartOrderingPermissions));
    }

    /// <summary>
    /// Permissions for Order entity.
    /// </summary>
    public static class Order
    {
        public const string Default = GroupName + ".Order";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for OrderItem entity.
    /// </summary>
    public static class OrderItem
    {
        public const string Default = GroupName + ".OrderItem";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for Payment entity.
    /// </summary>
    public static class Payment
    {
        public const string Default = GroupName + ".Payment";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for Language entity.
    /// </summary>
    public static class Language
    {
        public const string Default = GroupName + ".Language";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for LocalizationText entity.
    /// </summary>
    public static class LocalizationText
    {
        public const string Default = GroupName + ".LocalizationText";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }

    /// <summary>
    /// Permissions for CashReconciliation entity.
    /// </summary>
    public static class CashReconciliation
    {
        public const string Default = GroupName + ".CashReconciliation";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";

        public const string Delete = Default + ".Delete";
        // TODO: Add more permissions here
    }
    
    public static class Settings
    {
        public const string Default = GroupName + ".Settings";
        public const string Banner = Default + ".Banner";
        public const string Qrcode = Default + ".Qrcode";
    }
}