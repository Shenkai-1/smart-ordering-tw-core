using System;
using System.Threading.Tasks;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Uow;

namespace SmartOrdering.VirtualAwards;

/* Creates initial data that is needed to properly run the application
 * and make client-to-server communication possible.
 */
public class DataSeedContributor : IDataSeedContributor, ITransientDependency
{
    private readonly IVirtualAwardRepository _repository;
    private readonly ISerialNumberRepository _serialNumberRepository;

    public DataSeedContributor(IVirtualAwardRepository repository, ISerialNumberRepository serialNumberRepository)
    {
        _repository = repository;
        _serialNumberRepository = serialNumberRepository;
        // _guidGenerator = guidGenerator;
    }

    [UnitOfWork]
    public virtual async Task SeedAsync(DataSeedContext context)
    {
        await CreateBuiltInAsync();
    }

    private async Task CreateBuiltInAsync()
    {
        var existing = await _repository.AnyAsync(x =>
            x.Name == "DEMO"
        );

        if (existing) return;

        string RandomNumber(int length)
        {
            var random = new Random();
            var result = string.Empty;
            for (var i = 0; i < length; i++)
            {
                result += random.Next(0, 9).ToString();
            }

            return result;
        }

        var entity = new VirtualAward
        {
            Name = "Demo",
            MinimumPurchaseAmount = 0,
            StartDate = DateTime.Today.AddDays(-30),
            EndDate = DateTime.Today.AddDays(365),
            Status = Status.Active
        };

        var result = await _repository.InsertAsync(entity, autoSave: true);

        for (int i = 0; i < 100; i++)
        {
            var serialNumber = new SerialNumber
            {
                VirtualAwardId = result.Id,
                Number = "SN" + RandomNumber(10),
                Status = ClaimStatus.NotClaimed,
            };

            await _serialNumberRepository.InsertAsync(serialNumber, autoSave: true);
        }
    }
}