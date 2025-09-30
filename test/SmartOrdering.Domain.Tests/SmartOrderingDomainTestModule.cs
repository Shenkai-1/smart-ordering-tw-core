using Volo.Abp.Modularity;

namespace SmartOrdering;

[DependsOn(
    typeof(SmartOrderingDomainModule),
    typeof(SmartOrderingTestBaseModule)
)]
public class SmartOrderingDomainTestModule : AbpModule
{
}