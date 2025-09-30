using System.IO;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

namespace SmartOrdering.EntityFrameworkCore;

/* This class is needed for EF Core console commands
 * (like Add-Migration and Update-Database commands) */
public class SmartOrderingDbContextFactory : IDesignTimeDbContextFactory<SmartOrderingDbContext>
{
    public SmartOrderingDbContext CreateDbContext(string[] args)
    {
        var configuration = BuildConfiguration();

        SmartOrderingEfCoreEntityExtensionMappings.Configure();

        var builder = new DbContextOptionsBuilder<SmartOrderingDbContext>()
            .UseSqlServer(configuration.GetConnectionString("Default"));

        return new SmartOrderingDbContext(builder.Options);
    }

    private static IConfigurationRoot BuildConfiguration()
    {
        var builder = new ConfigurationBuilder()
            .SetBasePath(Path.Combine(Directory.GetCurrentDirectory(), "../SmartOrdering.DbMigrator/"))
            .AddJsonFile("appsettings.json", optional: false);

        return builder.Build();
    }
}