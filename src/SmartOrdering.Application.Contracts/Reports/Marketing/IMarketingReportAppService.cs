using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;

namespace SmartOrdering.Reports.Marketing;

/// <summary>
/// IMarketingReportAppService used to define the interface for the MarketingReportAppService.
/// </summary>
public interface IMarketingReportAppService
{
    Task<PagedResultDto<MarketingReportDto>> GetListAsync(GetMarketingListReportDto input);
}

/// <summary>
/// GetMarketingListReportDto used to define the data transfer object for the GetMarketingListReport.
/// </summary>
public class GetMarketingListReportDto : PagedAndSortedResultRequestDto
{
    public PromotionType Type { get; set; }
    public Guid? PromotionId { get; set; }
    public string? Filter { get; set; }
    public ClaimStatus? Status { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
}

/// <summary>
/// PromotionType used to define the type of promotion or lucky draw.
/// </summary>
public enum PromotionType
{
    Promotion = 1,
    LuckyDraw = 2
}

/// <summary>
/// MarketingReportDto used to define the data transfer object for the MarketingReport.
/// </summary>
public class MarketingReportDto
{
    public string Name { get; set; } = default!;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }

    // Member who won the prize
    public Guid? MemberId { get; set; }
    public string? MemberName { get; set; } = default!;
    public string MemberCode { get; set; } = default!;

    // Prize is product (Free item or Winning Draw item)
    // aka Product Id
    public Guid PrizeId { get; set; }

    // aka Product Name
    public string PrizeName { get; set; } = default!;

    public ClaimStatus Status { get; set; }

    public DateTime AwardDate { get; set; }
    public DateTime? ClaimDate { get; set; }
}