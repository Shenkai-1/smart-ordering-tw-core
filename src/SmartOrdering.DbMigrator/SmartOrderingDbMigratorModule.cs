using SmartOrdering.EntityFrameworkCore;
using Volo.Abp.Autofac;
using Volo.Abp.Modularity;

namespace SmartOrdering.DbMigrator;

[DependsOn(
    typeof(AbpAutofacModule),
    typeof(SmartOrderingEntityFrameworkCoreModule),
    typeof(SmartOrderingApplicationContractsModule)
)]
public class SmartOrderingDbMigratorModule : AbpModule
{
}