using SmartOrdering.EntityFrameworkCore;
using Volo.Abp.Domain.Repositories.EntityFrameworkCore;
using Volo.Abp.EntityFrameworkCore;

namespace SmartOrdering.Localization;

public class LocalizationTextRepository : EfCoreRepository<SmartOrderingDbContext, LocalizationText>,
    ILocalizationTextRepository
{
    public LocalizationTextRepository(IDbContextProvider<SmartOrderingDbContext> dbContextProvider) : base(
        dbContextProvider)
    {
        // Add custom logic here
    }
}