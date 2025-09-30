using SmartOrdering.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;

namespace SmartOrdering.Permissions;

public class SmartOrderingPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var smartOrderingGroup = context.AddGroup(SmartOrderingPermissions.GroupName);

        smartOrderingGroup
            .AddPermission(SmartOrderingPermissions.Lookup.Default, L("Permission:Lookup"))
            .WithProviders(ClientPermissionValueProvider.ProviderName);
        
        // Add Settings permission group
        var SettingsPermission =
            smartOrderingGroup.AddPermission(SmartOrderingPermissions.Settings.Default, L("Permissions:Settings"));
        SettingsPermission.AddChild(SmartOrderingPermissions.Settings.Banner, L("Permissions:Banner"));
        SettingsPermission.AddChild(SmartOrderingPermissions.Settings.Qrcode, L("Permissions:Qrcode"));

        // Create Inventory permission group
        var CategoryPermission =
            smartOrderingGroup.AddPermission(SmartOrderingPermissions.Category.Default, L("Permissions:Category"));
        CategoryPermission.AddChild(SmartOrderingPermissions.Category.Create, L("Permissions:Create"));
        CategoryPermission.AddChild(SmartOrderingPermissions.Category.Update, L("Permissions:Update"));
        CategoryPermission.AddChild(SmartOrderingPermissions.Category.Delete, L("Permissions:Delete"));


        var ProductPermission =
            smartOrderingGroup.AddPermission(SmartOrderingPermissions.Product.Default, L("Permissions:Product"));
        ProductPermission.AddChild(SmartOrderingPermissions.Product.Create, L("Permissions:Create"));
        ProductPermission.AddChild(SmartOrderingPermissions.Product.Update, L("Permissions:Update"));
        ProductPermission.AddChild(SmartOrderingPermissions.Product.Delete, L("Permissions:Delete"));


        var ProductMaterialPermission = smartOrderingGroup.AddPermission(SmartOrderingPermissions.ProductMaterial.Default,
            L("Permissions:ProductMaterial"));
        ProductMaterialPermission.AddChild(SmartOrderingPermissions.ProductMaterial.Create, L("Permissions:Create"));
        ProductMaterialPermission.AddChild(SmartOrderingPermissions.ProductMaterial.Update, L("Permissions:Update"));
        ProductMaterialPermission.AddChild(SmartOrderingPermissions.ProductMaterial.Delete, L("Permissions:Delete"));


        var TablePermission = smartOrderingGroup.AddPermission(SmartOrderingPermissions.Table.Default, L("Permissions:Table"));
        TablePermission.AddChild(SmartOrderingPermissions.Table.Create, L("Permissions:Create"));
        TablePermission.AddChild(SmartOrderingPermissions.Table.Update, L("Permissions:Update"));
        TablePermission.AddChild(SmartOrderingPermissions.Table.Delete, L("Permissions:Delete"));


        var WalletTopupPermission =
            smartOrderingGroup.AddPermission(SmartOrderingPermissions.WalletTopup.Default, L("Permissions:WalletTopup"));
        WalletTopupPermission.AddChild(SmartOrderingPermissions.WalletTopup.Create, L("Permissions:Create"));
        WalletTopupPermission.AddChild(SmartOrderingPermissions.WalletTopup.Update, L("Permissions:Update"));
        WalletTopupPermission.AddChild(SmartOrderingPermissions.WalletTopup.Delete, L("Permissions:Delete"));


        var PromotionPermission =
            smartOrderingGroup.AddPermission(SmartOrderingPermissions.Promotion.Default, L("Permissions:Promotion"));
        PromotionPermission.AddChild(SmartOrderingPermissions.Promotion.Create, L("Permissions:Create"));
        PromotionPermission.AddChild(SmartOrderingPermissions.Promotion.Update, L("Permissions:Update"));
        PromotionPermission.AddChild(SmartOrderingPermissions.Promotion.Delete, L("Permissions:Delete"));


        var ReceiptPermission =
            smartOrderingGroup.AddPermission(SmartOrderingPermissions.Receipt.Default, L("Permissions:Receipt"));
        ReceiptPermission.AddChild(SmartOrderingPermissions.Receipt.Create, L("Permissions:Create"));
        ReceiptPermission.AddChild(SmartOrderingPermissions.Receipt.Update, L("Permissions:Update"));
        ReceiptPermission.AddChild(SmartOrderingPermissions.Receipt.Delete, L("Permissions:Delete"));


        var VirtualAwardPermission =
            smartOrderingGroup.AddPermission(SmartOrderingPermissions.VirtualAward.Default, L("Permissions:VirtualAward"));
        VirtualAwardPermission.AddChild(SmartOrderingPermissions.VirtualAward.Create, L("Permissions:Create"));
        VirtualAwardPermission.AddChild(SmartOrderingPermissions.VirtualAward.Update, L("Permissions:Update"));
        VirtualAwardPermission.AddChild(SmartOrderingPermissions.VirtualAward.Delete, L("Permissions:Delete"));


        var LuckyDrawPermission =
            smartOrderingGroup.AddPermission(SmartOrderingPermissions.LuckyDraw.Default, L("Permissions:LuckyDraw"));
        LuckyDrawPermission.AddChild(SmartOrderingPermissions.LuckyDraw.Create, L("Permissions:Create"));
        LuckyDrawPermission.AddChild(SmartOrderingPermissions.LuckyDraw.Update, L("Permissions:Update"));
        LuckyDrawPermission.AddChild(SmartOrderingPermissions.LuckyDraw.Delete, L("Permissions:Delete"));


        var MemberPermission = smartOrderingGroup.AddPermission(SmartOrderingPermissions.Member.Default, L("Permissions:Member"));
        MemberPermission.AddChild(SmartOrderingPermissions.Member.Create, L("Permissions:Create"));
        MemberPermission.AddChild(SmartOrderingPermissions.Member.Update, L("Permissions:Update"));
        MemberPermission.AddChild(SmartOrderingPermissions.Member.Delete, L("Permissions:Delete"));


        var WalletPermission = smartOrderingGroup.AddPermission(SmartOrderingPermissions.Wallet.Default, L("Permissions:Wallet"));
        WalletPermission.AddChild(SmartOrderingPermissions.Wallet.Create, L("Permissions:Create"));
        WalletPermission.AddChild(SmartOrderingPermissions.Wallet.Update, L("Permissions:Update"));
        WalletPermission.AddChild(SmartOrderingPermissions.Wallet.Delete, L("Permissions:Delete"));


        var MaterialPermission =
            smartOrderingGroup.AddPermission(SmartOrderingPermissions.Material.Default, L("Permissions:Material"));
        MaterialPermission.AddChild(SmartOrderingPermissions.Material.Create, L("Permissions:Create"));
        MaterialPermission.AddChild(SmartOrderingPermissions.Material.Update, L("Permissions:Update"));
        MaterialPermission.AddChild(SmartOrderingPermissions.Material.Delete, L("Permissions:Delete"));


        var SerialNumberPermission =
            smartOrderingGroup.AddPermission(SmartOrderingPermissions.SerialNumber.Default, L("Permissions:SerialNumber"));
        SerialNumberPermission.AddChild(SmartOrderingPermissions.SerialNumber.Create, L("Permissions:Create"));
        SerialNumberPermission.AddChild(SmartOrderingPermissions.SerialNumber.Update, L("Permissions:Update"));
        SerialNumberPermission.AddChild(SmartOrderingPermissions.SerialNumber.Delete, L("Permissions:Delete"));


        var OrderPermission = smartOrderingGroup.AddPermission(SmartOrderingPermissions.Order.Default, L("Permissions:Order"));
        OrderPermission.AddChild(SmartOrderingPermissions.Order.Create, L("Permissions:Create"));
        OrderPermission.AddChild(SmartOrderingPermissions.Order.Update, L("Permissions:Update"));
        OrderPermission.AddChild(SmartOrderingPermissions.Order.Delete, L("Permissions:Delete"));


        var OrderItemPermission =
            smartOrderingGroup.AddPermission(SmartOrderingPermissions.OrderItem.Default, L("Permissions:OrderItem"));
        OrderItemPermission.AddChild(SmartOrderingPermissions.OrderItem.Create, L("Permissions:Create"));
        OrderItemPermission.AddChild(SmartOrderingPermissions.OrderItem.Update, L("Permissions:Update"));
        OrderItemPermission.AddChild(SmartOrderingPermissions.OrderItem.Delete, L("Permissions:Delete"));


        var PaymentPermission =
            smartOrderingGroup.AddPermission(SmartOrderingPermissions.Payment.Default, L("Permissions:Payment"));
        PaymentPermission.AddChild(SmartOrderingPermissions.Payment.Create, L("Permissions:Create"));
        PaymentPermission.AddChild(SmartOrderingPermissions.Payment.Update, L("Permissions:Update"));
        PaymentPermission.AddChild(SmartOrderingPermissions.Payment.Delete, L("Permissions:Delete"));

        var LanguagePermission =
            smartOrderingGroup.AddPermission(SmartOrderingPermissions.Language.Default, L("Permissions:Language"));
        LanguagePermission.AddChild(SmartOrderingPermissions.Language.Create, L("Permissions:Create"));
        LanguagePermission.AddChild(SmartOrderingPermissions.Language.Update, L("Permissions:Update"));
        LanguagePermission.AddChild(SmartOrderingPermissions.Language.Delete, L("Permissions:Delete"));


        var LocalizationTextPermission = smartOrderingGroup.AddPermission(SmartOrderingPermissions.LocalizationText.Default,
            L("Permissions:LocalizationText"));
        LocalizationTextPermission.AddChild(SmartOrderingPermissions.LocalizationText.Create, L("Permissions:Create"));
        LocalizationTextPermission.AddChild(SmartOrderingPermissions.LocalizationText.Update, L("Permissions:Update"));
        LocalizationTextPermission.AddChild(SmartOrderingPermissions.LocalizationText.Delete, L("Permissions:Delete"));


        var CashReconciliationPermission = smartOrderingGroup.AddPermission(SmartOrderingPermissions.CashReconciliation.Default,
            L("Permissions:CashReconciliation"));
        CashReconciliationPermission.AddChild(SmartOrderingPermissions.CashReconciliation.Create,
            L("Permissions:Create"));
        CashReconciliationPermission.AddChild(SmartOrderingPermissions.CashReconciliation.Update,
            L("Permissions:Update"));
        CashReconciliationPermission.AddChild(SmartOrderingPermissions.CashReconciliation.Delete,
            L("Permissions:Delete"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<SmartOrderingResource>(name);
    }
}