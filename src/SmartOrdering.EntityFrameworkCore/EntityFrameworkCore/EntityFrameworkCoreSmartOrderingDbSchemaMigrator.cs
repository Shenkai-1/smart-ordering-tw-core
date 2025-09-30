using System;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using SmartOrdering.Data;
using Volo.Abp.DependencyInjection;

namespace SmartOrdering.EntityFrameworkCore;

public class EntityFrameworkCoreSmartOrderingDbSchemaMigrator
    : ISmartOrderingDbSchemaMigrator, ITransientDependency
{
    private readonly IServiceProvider _serviceProvider;

    public EntityFrameworkCoreSmartOrderingDbSchemaMigrator(IServiceProvider serviceProvider)
    {
        _serviceProvider = serviceProvider;
    }

    public async Task MigrateAsync()
    {
        /* We intentionally resolving the SmartOrderingDbContext
         * from IServiceProvider (instead of directly injecting it)
         * to properly get the connection string of the current tenant in the
         * current scope.
         */

        await _serviceProvider
            .GetRequiredService<SmartOrderingDbContext>()
            .Database
            .MigrateAsync();
    }
}