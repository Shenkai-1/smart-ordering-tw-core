using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SmartOrdering.EntityFrameworkCore;
using Volo.Abp.Domain.Repositories.EntityFrameworkCore;
using Volo.Abp.EntityFrameworkCore;

namespace SmartOrdering.Localization;

public class LanguageRepository : EfCoreRepository<SmartOrderingDbContext, Language>, ILanguageRepository
{
    public LanguageRepository(IDbContextProvider<SmartOrderingDbContext> dbContextProvider) : base(dbContextProvider)
    {
        // Add custom logic here
    }

    public async Task<Language?> FindByCultureNameAsync(string langCultureName)
    {
        return await (await GetDbSetAsync()).FirstOrDefaultAsync(x => x.CultureName == langCultureName);
    }

    public async Task<List<string>> GetCulturesListAsync()
    {
        return await (await GetDbSetAsync()).Select(x => x.CultureName).ToListAsync();
    }
}