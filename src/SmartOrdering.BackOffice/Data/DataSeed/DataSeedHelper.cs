using Volo.Abp.Data;

namespace SmartOrdering.BackOffice.Data.DataSeed;

public class DataSeedHelper
{
    public static Task SeedAsync(List<IBackOfficeDataSeedContributor> dataSeedContributors)
    {
        // Seed all data
        foreach (var dataSeedContributor in dataSeedContributors)
        {
            Console.WriteLine("Seeding data: " + dataSeedContributor.GetType().FullName);
            dataSeedContributor.SeedAsync(new DataSeedContext());
        }
        
        return Task.CompletedTask;
    }
}