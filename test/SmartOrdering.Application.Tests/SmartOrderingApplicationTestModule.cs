using Volo.Abp.Modularity;

namespace SmartOrdering;

[DependsOn(
    typeof(SmartOrderingApplicationModule),
    typeof(SmartOrderingDomainTestModule)
)]
public class SmartOrderingApplicationTestModule : AbpModule
{
}