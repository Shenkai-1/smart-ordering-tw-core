using System;
using SmartOrdering.EntityFrameworkCore;
using Volo.Abp.Domain.Repositories.EntityFrameworkCore;
using Volo.Abp.EntityFrameworkCore;

namespace SmartOrdering.LuckyDraws;

public partial class WinningDrawRepository : EfCoreRepository<SmartOrderingDbContext, WinningDraw, Guid>,
    IWinningDrawRepository
{
    public WinningDrawRepository(IDbContextProvider<SmartOrderingDbContext> dbContextProvider) : base(dbContextProvider)
    {
        // Add custom logic here
    }
}