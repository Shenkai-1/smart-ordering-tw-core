using System;
using System.Threading.Tasks;
using SmartOrdering.Products;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Uow;

namespace SmartOrdering.Promotions;

/* Creates initial data that is needed to properly run the application
 * and make client-to-server communication possible.
 */
public class DataSeedContributor : IDataSeedContributor, ITransientDependency
{
    private readonly IPromotionRepository _repository;
    private readonly IProductRepository _productRepository;

    public DataSeedContributor(IPromotionRepository repository, IProductRepository productRepository)
    {
        _repository = repository;
        _productRepository = productRepository;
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

        // get random product
        var product = await _productRepository.FirstOrDefaultAsync(x => x.Status == Status.Active);

        if (product == null) return;

        var entity = new Promotion
        {
            Name = "Demo",
            FreeProductId = product.Id,
            StartDate = DateTime.Today.AddDays(-30),
            EndDate = DateTime.Today.AddDays(365),
            Status = Status.Active
        };

        await _repository.InsertAsync(entity, autoSave: true);
    }
}