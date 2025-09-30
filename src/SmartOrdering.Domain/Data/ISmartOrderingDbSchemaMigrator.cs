using System.Threading.Tasks;

namespace SmartOrdering.Data;

public interface ISmartOrderingDbSchemaMigrator
{
    Task MigrateAsync();
}