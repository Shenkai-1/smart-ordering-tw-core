using Microsoft.EntityFrameworkCore;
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
using Volo.Abp.AuditLogging.EntityFrameworkCore;
using Volo.Abp.BackgroundJobs.EntityFrameworkCore;
using Volo.Abp.BlobStoring.Database.EntityFrameworkCore;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.EntityFrameworkCore;
using Volo.Abp.FeatureManagement.EntityFrameworkCore;
using Volo.Abp.Identity;
using Volo.Abp.Identity.EntityFrameworkCore;
using Volo.Abp.IdentityServer.EntityFrameworkCore;
using Volo.Abp.PermissionManagement.EntityFrameworkCore;
using Volo.Abp.SettingManagement.EntityFrameworkCore;

namespace SmartOrdering.EntityFrameworkCore;

[ReplaceDbContext(typeof(IIdentityDbContext))]
[ConnectionStringName("Default")]
public class SmartOrderingDbContext :
    AbpDbContext<SmartOrderingDbContext>,
    IIdentityDbContext
{
    public DbSet<CashReconciliation> CashReconciliations { get; set; }
    public DbSet<Payment> Payments { get; set; }
    public DbSet<OrderItem> OrderItems { get; set; }
    public DbSet<Order> Orders { get; set; }
    public DbSet<WalletTopup> WalletTopups { get; set; }
    public DbSet<Wallet> Wallets { get; set; }
    public DbSet<Member> Members { get; set; }
    public DbSet<LuckyDraw> LuckyDraws { get; set; }
    public DbSet<SerialNumber> SerialNumbers { get; set; }
    public DbSet<VirtualAward> VirtualAwards { get; set; }
    public DbSet<Receipt> Receipts { get; set; }
    public DbSet<Promotion> Promotions { get; set; }
    public DbSet<Table> Tables { get; set; }
    public DbSet<ProductMaterial> ProductMaterials { get; set; }
    public DbSet<Material> Materials { get; set; }
    public DbSet<Product> Products { get; set; }
    public DbSet<Category> Categories { get; set; }

    #region Languages

    public DbSet<Language> Languages { get; set; }
    public DbSet<LocalizationText> LocalizationTexts { get; set; }

    #endregion


    /* Add DbSet properties for your Aggregate Roots / Entities here. */

    #region Entities from the modules

    /* Notice: We only implemented IIdentityProDbContext and ISaasDbContext
     * and replaced them for this DbContext. This allows you to perform JOIN
     * queries for the entities of these modules over the repositories easily. You
     * typically don't need that for other modules. But, if you need, you can
     * implement the DbContext interface of the needed module and use ReplaceDbContext
     * attribute just like IIdentityProDbContext and ISaasDbContext.
     *
     * More info: Replacing a DbContext of a module ensures that the related module
     * uses this DbContext on runtime. Otherwise, it will use its own DbContext class.
     */

    // Identity
    public DbSet<IdentityUser> Users { get; set; }
    public DbSet<IdentityRole> Roles { get; set; }
    public DbSet<IdentityClaimType> ClaimTypes { get; set; }
    public DbSet<OrganizationUnit> OrganizationUnits { get; set; }
    public DbSet<IdentitySecurityLog> SecurityLogs { get; set; }
    public DbSet<IdentityLinkUser> LinkUsers { get; set; }
    public DbSet<IdentityUserDelegation> UserDelegations { get; set; }
    public DbSet<IdentitySession> Sessions { get; set; }

    #endregion

    public SmartOrderingDbContext(DbContextOptions<SmartOrderingDbContext> options)
        : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // Change All module schemas to System
        AbpCommonDbProperties.DbTablePrefix = "System";
        // AbpOpenIddictDbProperties.DbTablePrefix = "System";

        /* Include modules to your migration db context */

        builder.ConfigurePermissionManagement();
        builder.ConfigureSettingManagement();
        builder.ConfigureBackgroundJobs();
        builder.ConfigureAuditLogging();
        builder.ConfigureFeatureManagement();
        builder.ConfigureIdentity();
        builder.ConfigureIdentityServer();
        builder.ConfigureBlobStoring();

        /* Configure your own tables/entities inside here */

        //builder.Entity<YourEntity>(b =>
        //{
        //    b.ToTable(SmartOrderingConsts.DbTablePrefix + "YourEntities", SmartOrderingConsts.DbSchema);
        //    b.ConfigureByConvention(); //auto configure for the base class props
        //    //...
        //});         

        builder.ConfigureCategory();
        builder.ConfigureProduct();
        builder.ConfigureMaterial();
        builder.ConfigureProductMaterial();
        builder.ConfigureTable();
        builder.ConfigurePromotion();
        builder.ConfigureReceipt();
        builder.ConfigureVirtualAward();
        builder.ConfigureSerialNumber();
        builder.ConfigureLuckyDraw();
        builder.ConfigureMember();
        builder.ConfigureWallet();
        builder.ConfigureWalletTopup();
        builder.ConfigureLanguage();
        builder.ConfigureOrder();
        builder.ConfigureOrderItem();
        builder.ConfigurePayment();
        builder.ConfigureLocalizationText();
        builder.ConfigureCashReconciliation();
    }
}