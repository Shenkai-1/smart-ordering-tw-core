using Volo.Abp.Data;

namespace SmartOrdering.BackOffice.Data.DataSeed;

public interface IBackOfficeDataSeedContributor
{
    Task SeedAsync(DataSeedContext context);
}