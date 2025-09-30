using AutoMapper;
using SmartOrdering.CashReconciliations;
using SmartOrdering.Categories;
using SmartOrdering.Localization;
using SmartOrdering.LuckyDraws;
using SmartOrdering.Materials;
using SmartOrdering.Members;
using SmartOrdering.OrderItems;
using SmartOrdering.Orders;
using SmartOrdering.Payments;
using SmartOrdering.Products;
using SmartOrdering.Promotions;
using SmartOrdering.Receipts;
using SmartOrdering.Tables;
using SmartOrdering.VirtualAwards;
using SmartOrdering.Wallets;
using MemberDto = SmartOrdering.Members.MemberDto;
using OrderItemDto = SmartOrdering.OrderItems.OrderItemDto;
using PaymentDto = SmartOrdering.Payments.PaymentDto;
using TableDto = SmartOrdering.Tables.TableDto;

namespace SmartOrdering;

public class SmartOrderingApplicationAutoMapperProfile : Profile
{
    public SmartOrderingApplicationAutoMapperProfile()
    {
        /* You can configure your AutoMapper mapping configuration here.
         * Alternatively, you can split your mapping configurations
         * into multiple profile classes for better organization. */

        // Config automapper for entity Category
        CreateMap<Category, CategoryDto>();
        CreateMap<CreateCategoryDto, Category>();
        CreateMap<UpdateCategoryDto, Category>();
        CreateMap<Category, CategoryLookupDto>();

        // Config automapper for entity Product
        CreateMap<Product, ProductDto>();
        CreateMap<CreateProductDto, Product>();
        CreateMap<UpdateProductDto, Product>();
        CreateMap<Product, ProductLookupDto>();
        CreateMap<Product, OrderProductDto>(); // Added mapping for Product to OrderProductDto

        // Config automapper for entity Material
        CreateMap<Material, MaterialDto>();
        CreateMap<CreateMaterialDto, Material>();
        CreateMap<UpdateMaterialDto, Material>();
        CreateMap<Material, MaterialLookupDto>();

        // Config automapper for entity ProductMaterial
        CreateMap<ProductMaterial, ProductMaterialDto>();
        CreateMap<CreateProductMaterialDto, ProductMaterial>();
        CreateMap<UpdateProductMaterialDto, ProductMaterial>();
        CreateMap<ProductMaterial, ProductMaterialLookupDto>();

        // Config automapper for entity Table
        CreateMap<Table, TableDto>();
        CreateMap<CreateTableDto, Table>();
        CreateMap<UpdateTableDto, Table>();
        CreateMap<Table, TableLookupDto>();
        CreateMap<Table, OrderTableDto>(); // Added mapping for Table to Orders.TableDto

        // Config automapper for entity Promotion
        CreateMap<Promotion, PromotionDto>();
        CreateMap<CreatePromotionDto, Promotion>();
        CreateMap<UpdatePromotionDto, Promotion>();
        CreateMap<Promotion, PromotionLookupDto>();
        // CreateMap<Promotion, Orders.PromotionDto>();

        // Config automapper for entity Receipt
        CreateMap<Receipt, ReceiptDto>();
        CreateMap<CreateReceiptDto, Receipt>();
        CreateMap<UpdateReceiptDto, Receipt>();
        CreateMap<Receipt, ReceiptLookupDto>();

        // Config automapper for entity VirtualAward
        CreateMap<VirtualAward, VirtualAwardDto>();
        CreateMap<CreateVirtualAwardDto, VirtualAward>();
        CreateMap<UpdateVirtualAwardDto, VirtualAward>();
        CreateMap<VirtualAward, VirtualAwardLookupDto>();
        // CreateMap<VirtualAward, Orders.VirtualAwardDto>();

        // Config automapper for entity SerialNumber
        CreateMap<SerialNumber, SerialNumberDto>();
        CreateMap<CreateSerialNumberDto, SerialNumber>();
        CreateMap<UpdateSerialNumberDto, SerialNumber>();
        CreateMap<SerialNumber, SerialNumberLookupDto>();

        // Config automapper for entity LuckyDraw
        CreateMap<LuckyDraw, LuckyDrawDto>();
        CreateMap<CreateLuckyDrawDto, LuckyDraw>();
        CreateMap<UpdateLuckyDrawDto, LuckyDraw>();
        CreateMap<LuckyDraw, LuckyDrawLookupDto>();

        // Config automapper for entity Member
        CreateMap<Member, MemberDto>();
        CreateMap<CreateMemberDto, Member>();
        CreateMap<UpdateMemberDto, Member>();
        CreateMap<Member, MemberLookupDto>();
        CreateMap<Member, OrderMemberDto>(); // Added mapping for Member to Orders.MemberDto
        CreateMap<Member, WalletMemberDto>(); // Added mapping for Member to WalletMemberDto

        // Config automapper for entity Wallet
        CreateMap<Wallet, WalletDto>();
        CreateMap<CreateWalletDto, Wallet>();
        CreateMap<UpdateWalletDto, Wallet>();
        CreateMap<Wallet, WalletLookupDto>();

        // Config automapper for entity WalletTopup
        CreateMap<WalletTopup, WalletTopupDto>();
        CreateMap<CreateWalletTopupDto, WalletTopup>();
        CreateMap<UpdateWalletTopupDto, WalletTopup>();
        CreateMap<WalletTopup, WalletTopupLookupDto>();

        // Config automapper for entity Order
        CreateMap<Order, OrderDto>();
        CreateMap<CreateOrderDto, Order>();
        CreateMap<UpdateOrderDto, Order>();
        CreateMap<Order, OrderLookupDto>();
        CreateMap<Order, OrderResultDto>();
        CreateMap<CreateOrderV2Dto, Order>();

        // Config automapper for entity OrderItem
        CreateMap<OrderItem, OrderItemDto>();
        CreateMap<CreateOrderItemDto, OrderItem>();
        CreateMap<UpdateOrderItemDto, OrderItem>();
        CreateMap<OrderItem, OrderItemLookupDto>();
        CreateMap<OrderItem, Orders.OrderItemDto>();

        // Config automapper for entity Payment
        CreateMap<Payment, PaymentDto>();
        CreateMap<CreatePaymentDto, Payment>();
        CreateMap<UpdatePaymentDto, Payment>();
        CreateMap<Payment, PaymentLookupDto>();

        // Config automapper for entity Language
        CreateMap<Language, LanguageDto>();
        CreateMap<CreateLanguageDto, Language>();
        CreateMap<UpdateLanguageDto, Language>();
        CreateMap<Language, LanguageLookupDto>();
        // TODO: Add more mappings here if needed


        // Config automapper for entity LocalizationText
        CreateMap<LocalizationText, LocalizationTextDto>();
        CreateMap<CreateLocalizationTextDto, LocalizationText>();
        CreateMap<UpdateLocalizationTextDto, LocalizationText>();
        CreateMap<LocalizationText, LocalizationTextLookupDto>();
        // TODO: Add more mappings here if needed

        // Config automapper for entity CashReconciliation
        CreateMap<CashReconciliation, CashReconciliationDto>();
        CreateMap<CreateCashReconciliationDto, CashReconciliation>();
        CreateMap<UpdateCashReconciliationDto, CashReconciliation>();
        CreateMap<CashReconciliation, CashReconciliationLookupDto>();
        // TODO: Add more mappings here if needed
        
        // Config automapper for entity WinningDraw
        CreateMap<WinningDraw, WinningDrawDto>();
        CreateMap<CreateWinningDrawDto, WinningDraw>();
        CreateMap<UpdateWinningDrawDto, WinningDraw>();
        // CreateMap<WinningDraw, WinningDrawLookupDto>();
        
        // Config automapper for entity WinningItem
        CreateMap<WinningItem, WinningItemDto>();
        CreateMap<UpdateOrCreateWinningItemDto, WinningItem>();
        
        // Config automapper for Report dto
        CreateMap<Member, Reports.Members.MemberReportDto>();
        CreateMap<VirtualAward, Reports.VirtualAwards.VirtualAwardReportDto>();
        CreateMap<Wallet, Reports.Wallets.WalletReportDto>();
        CreateMap<Order, Reports.Sales.SaleReportDto>();
        CreateMap<Promotion, Reports.Marketing.MarketingReportDto>();
        // ...
    }
}