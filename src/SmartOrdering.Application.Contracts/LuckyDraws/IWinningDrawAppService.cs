using System;
using System.Threading.Tasks;
using SmartOrdering.Dtos;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Entities;

namespace SmartOrdering.LuckyDraws;

public interface IWinningDrawAppService :
    ICrudAppService<
        WinningDrawDto,
        Guid,
        GetWinningDrawListDto,
        CreateWinningDrawDto,
        UpdateWinningDrawDto
    >
{
    new Task<WinningDrawDto> CreateAsync(CreateWinningDrawDto input);
    new Task<WinningDrawDto> UpdateAsync(Guid id, UpdateWinningDrawDto input);
    new Task<PagedResultDto<WinningDrawDto>> GetListAsync(GetWinningDrawListDto input);
    new Task DeleteAsync(Guid id);
    new Task<WinningDrawDto> GetAsync(Guid id);

    // Add more methods here
}

public class UpdateWinningDrawDto : IHasConcurrencyStamp
{
    public Guid WinningItemId { get; set; }
    public string ConcurrencyStamp { get; set; } = default!;
}

public class CreateWinningDrawDto
{
    public Guid LuckyDrawId { get; set; }
    public Guid WinningItemId { get; set; }
    public Guid MemberId { get; set; }
}

public class GetWinningDrawListDto : PagedAndSortedResultRequestDto
{
    public Guid? LuckyDrawId { get; set; }
    public Guid? MemberId { get; set; }
}

public class WinningDrawDto : BaseEntityDto<Guid>
{
    public Guid? OrderId { get; set; }
    public string? OrderNumber { get; set; }
    public Guid LuckyDrawId { get; set; }      
    public Guid WinningItemId { get; set; }
    public string WinningItemName { get; set; } = default!;
    public Products.ProductDto WinningProduct { get; set; } = default!;
    // claim status
    public bool IsClaimed { get; set; }
}