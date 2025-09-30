using Volo.Abp.Modularity;

namespace SmartOrdering;

/* Inherit from this class for your domain layer tests. */
public abstract class SmartOrderingDomainTestBase<TStartupModule> : SmartOrderingTestBase<TStartupModule>
    where TStartupModule : IAbpModule
{
}