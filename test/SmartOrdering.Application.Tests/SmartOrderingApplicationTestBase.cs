using Volo.Abp.Modularity;

namespace SmartOrdering;

public abstract class SmartOrderingApplicationTestBase<TStartupModule> : SmartOrderingTestBase<TStartupModule>
    where TStartupModule : IAbpModule
{
}