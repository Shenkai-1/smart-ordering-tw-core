using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;

namespace SmartOrdering.Data;

/* This is used if database provider does't define
 * ISmartOrderingDbSchemaMigrator implementation.
 */
public class NullSmartOrderingDbSchemaMigrator : ISmartOrderingDbSchemaMigrator, ITransientDependency
{
    public Task MigrateAsync()
    {
        return Task.CompletedTask;
    }
}