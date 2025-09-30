using System.Threading.Tasks;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Uow;

namespace SmartOrdering.Tables;

/* Creates initial data that is needed to properly run the application
 * and make client-to-server communication possible.
 */
public class TableDataSeedContributor : IDataSeedContributor, ITransientDependency
{
    private readonly ITableRepository _tableRepository;

    public TableDataSeedContributor(ITableRepository tableRepository)
    {
        _tableRepository = tableRepository;
        // _guidGenerator = guidGenerator;
    }

    [UnitOfWork]
    public virtual async Task SeedAsync(DataSeedContext context)
    {
        await CreateBuiltInAsync();
    }

    private async Task CreateBuiltInAsync()
    {
        var existing = await _tableRepository.AnyAsync(x => x.Code == "DEMO");

        if (existing) return;

        var table = new Table
        {
            Code = "DEMO"
        };

        await _tableRepository.InsertAsync(table, autoSave: true);
    }
}