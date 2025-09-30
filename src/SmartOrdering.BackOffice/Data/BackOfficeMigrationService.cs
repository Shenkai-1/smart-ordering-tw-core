using SmartOrdering.BackOffice.Data.DataSeed;
using Volo.Abp.DependencyInjection;

namespace SmartOrdering.BackOffice.Data;

public class BackOfficeMigrationService : ITransientDependency
{
    private readonly IServiceProvider serviceProvider;

    public BackOfficeMigrationService(IServiceProvider serviceProvider)
    {
        this.serviceProvider = serviceProvider;
    }

    public async Task MigrateAsync()
    {
        // Find all IBackOfficeDataSeedContributor in BackOffice assembly
        var dataSeedContributors = serviceProvider.GetServices<IBackOfficeDataSeedContributor>()
            .Where(x => x.GetType().Assembly == typeof(BackOfficeMigrationService).Assembly)
            .ToList();
        
        await DataSeedHelper.SeedAsync(dataSeedContributors);

        await Task.CompletedTask;
    }
}