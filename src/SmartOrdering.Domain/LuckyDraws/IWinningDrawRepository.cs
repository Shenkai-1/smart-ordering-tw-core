using System;
using Volo.Abp.Domain.Repositories;

namespace SmartOrdering.LuckyDraws;

public partial interface IWinningDrawRepository : IRepository<WinningDraw, Guid>
{
}