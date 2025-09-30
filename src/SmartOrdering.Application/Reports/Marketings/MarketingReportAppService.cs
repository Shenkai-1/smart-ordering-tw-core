using System;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using SmartOrdering.LuckyDraws;
using SmartOrdering.Members;
using SmartOrdering.Orders;
using SmartOrdering.Products;
using SmartOrdering.Promotions;
using SmartOrdering.Reports.Marketing;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace SmartOrdering.Reports.Marketings;

/// <summary>
/// The MarketingReportAppService used to define the application service for the MarketingReport.
/// </summary>
public class MarketingReportAppService : ApplicationService, IMarketingReportAppService
{
    protected IOrderRepository OrderRepository => LazyServiceProvider.LazyGetRequiredService<IOrderRepository>();
    protected IMemberRepository MemberRepository => LazyServiceProvider.LazyGetRequiredService<IMemberRepository>();

    protected IPromotionRepository PromotionRepository =>
        LazyServiceProvider.LazyGetRequiredService<IPromotionRepository>();

    protected ILuckyDrawRepository LuckyDrawRepository =>
        LazyServiceProvider.LazyGetRequiredService<ILuckyDrawRepository>();

    protected IProductRepository ProductRepository => LazyServiceProvider.LazyGetRequiredService<IProductRepository>();

    protected IWinningDrawRepository WinningDrawRepository =>
        LazyServiceProvider.LazyGetRequiredService<IWinningDrawRepository>();

    public MarketingReportAppService()
    {
    }

    /// <summary>
    /// Get member list report.
    /// </summary>
    /// <param name="input"></param>
    /// <returns></returns>
    public async Task<PagedResultDto<MarketingReportDto>> GetListAsync(GetMarketingListReportDto input)
    {
        switch (input.Type)
        {
            case PromotionType.Promotion:
                return await GetPromotionListAsync(input);
            case PromotionType.LuckyDraw:
                return await GetLuckyDrawListAsync(input);
            default:
                return new PagedResultDto<MarketingReportDto>();
        }
    }

    private async Task<PagedResultDto<MarketingReportDto>> GetLuckyDrawListAsync(GetMarketingListReportDto input)
    {
        var orderQueryable = await OrderRepository.GetQueryableAsync();
        var memberQueryable = await MemberRepository.GetQueryableAsync();
        var luckyDrawQueryable = await LuckyDrawRepository.GetQueryableAsync();
        var productQueryable = await ProductRepository.GetQueryableAsync();
        var winningDrawQueryable = await WinningDrawRepository.GetQueryableAsync();

        var query = from order in orderQueryable
            join member in memberQueryable on order.MemberId equals member.Id
            join promotion in luckyDrawQueryable on order.LuckyDrawId equals promotion.Id
            join winningDraw in winningDrawQueryable on order.Id equals winningDraw.OrderId
            join product in productQueryable on winningDraw.WinningItemId equals product.Id
            where order.LuckyDrawId != null
            select new { order, member, promotion, winningDraw, product };

        // Apply filters
        query = query
                .WhereIf(!input.Filter.IsNullOrWhiteSpace(),
                    x => x.promotion.Name.Contains(input.Filter!)
                         || (x.promotion.Name.Contains(input.Filter!))
                    // ...
                )
                .WhereIf(input.PromotionId.HasValue, x => x.promotion.Id == input.PromotionId)
                .WhereIf(input.StartDate.HasValue, x => x.promotion.StartDate >= input.StartDate!.Value)
                .WhereIf(input.EndDate.HasValue,
                    x => x.promotion.EndDate < input.EndDate!.Value.AddDays(1))
                .WhereIf(input.Status.HasValue, x => x.winningDraw.IsClaimed == (input.Status == ClaimStatus.Claimed))
            ;

        var queryPaging = query
                .OrderBy(NormalizeSorting(input.Sorting, input.Type))
                .Skip(input.SkipCount)
                .Take(input.MaxResultCount)
            ;

        // Execute the query and get a list
        var items = await AsyncExecuter.ToListAsync(queryPaging);

        // Get the total count
        var totalCount = await AsyncExecuter.CountAsync(query);

        var dtoList = items.Select(item =>
        {
            var entityDto = new MarketingReportDto
            {
                Name = item.promotion.Name,
                StartDate = item.promotion.StartDate,
                EndDate = item.promotion.EndDate,
                MemberId = item.member.Id,
                MemberName = item.member.Name,
                MemberCode = item.member.Code,
                PrizeId = item.product.Id,
                PrizeName = item.product.Name,
                Status = item.winningDraw.IsClaimed ? ClaimStatus.Claimed : ClaimStatus.NotClaimed,
                AwardDate = item.winningDraw.CreationTime,
                ClaimDate = item.winningDraw.ClaimTime ?? item.winningDraw.LastModificationTime
            };

            // TODO: Add more mapping here if needed!

            return entityDto;
        }).ToList();

        return new PagedResultDto<MarketingReportDto>(
            totalCount,
            dtoList
        );
    }

    private async Task<PagedResultDto<MarketingReportDto>> GetPromotionListAsync(GetMarketingListReportDto input)
    {
        var orderQueryable = await OrderRepository.GetQueryableAsync();
        var memberQueryable = await MemberRepository.GetQueryableAsync();
        var promotionQueryable = await PromotionRepository.GetQueryableAsync();
        var productQueryable = await ProductRepository.GetQueryableAsync();

        var query = from order in orderQueryable
            join member in memberQueryable on order.MemberId equals member.Id
            join promotion in promotionQueryable on order.PromotionId equals promotion.Id
            join product in productQueryable on order.PromotionProductId equals product.Id
            where order.PromotionId != null
            select new { order, member, promotion, product };

        // Apply filters
        query = query
                .WhereIf(!input.Filter.IsNullOrWhiteSpace(),
                    x => x.promotion.Name.Contains(input.Filter!)
                         || (x.promotion.Name.Contains(input.Filter!))
                    // ...
                )
                .WhereIf(input.PromotionId.HasValue, x => x.promotion.Id == input.PromotionId)
                .WhereIf(input.StartDate.HasValue, x => x.promotion.StartDate >= input.StartDate!.Value)
                .WhereIf(input.EndDate.HasValue,
                    x => x.promotion.EndDate < input.EndDate!.Value.AddDays(1))
                .WhereIf(input.Status.HasValue,
                    x => x.order.IsPromotionClaimed == (input.Status == ClaimStatus.Claimed))
            ;

        var queryPaging = query
                .OrderBy(NormalizeSorting(input.Sorting, input.Type))
                .Skip(input.SkipCount)
                .Take(input.MaxResultCount)
            ;

        // Execute the query and get a list
        var items = await AsyncExecuter.ToListAsync(queryPaging);

        // Get the total count
        var totalCount = await AsyncExecuter.CountAsync(query);

        var dtoList = items.Select(item =>
        {
            var entityDto = new MarketingReportDto
            {
                Name = item.promotion.Name,
                StartDate = item.promotion.StartDate,
                EndDate = item.promotion.EndDate,
                MemberId = item.member.Id,
                MemberName = item.member.Name,
                MemberCode = item.member.Code,
                PrizeId = item.product.Id,
                PrizeName = item.product.Name,
                Status = item.order.IsPromotionClaimed ? ClaimStatus.Claimed : ClaimStatus.NotClaimed,
                AwardDate = item.order.CreationTime,
                ClaimDate = item.order.PromotionClaimTime ?? item.order.LastModificationTime
            };

            return entityDto;
        }).ToList();

        return new PagedResultDto<MarketingReportDto>(
            totalCount,
            dtoList
        );
    }

    #region Private methods

    private static string NormalizeSorting(string? sorting, PromotionType type)
    {
        if (sorting.IsNullOrWhiteSpace())
        {
            return
                $"promotion.Name"; // TODO: Change Id to the default sorting property like Name, Code, ... 
        }

        if (sorting.Contains("period", StringComparison.OrdinalIgnoreCase))
        {
            return sorting.Replace("period", "promotion.StartDate");
        }

        // if memberCode or memberName or memberId
        if (sorting.Contains("memberCode", StringComparison.OrdinalIgnoreCase))
        {
            sorting = sorting.Replace("memberCode", "member.Code");

            return $"{sorting}";
        }

        if (sorting.Contains("memberName", StringComparison.OrdinalIgnoreCase))
        {
            return sorting.Replace("memberName", "member.Name");
        }

        if (sorting.Contains("memberId", StringComparison.OrdinalIgnoreCase))
        {
            return sorting.Replace("memberId", "member.Id");
        }

        // if productName or productId / prizeName or prizeId
        if (sorting.Contains("prizeName", StringComparison.OrdinalIgnoreCase))
        {
            return sorting.Replace("prizeName", "product.Name");
        }

        if (sorting.Contains("prizeId", StringComparison.OrdinalIgnoreCase))
        {
            return sorting.Replace("prizeId", "product.Id");
        }

        // Status
        if (sorting.Contains("status", StringComparison.OrdinalIgnoreCase))
        {
            if (type == PromotionType.Promotion)
            {
                return sorting.Replace("status", "order.IsPromotionClaimed");
            }
            else
            {
                return sorting.Replace("status", "winningDraw.IsClaimed");
            }
        }

        // Award Date
        if (sorting.Contains("awardDate", StringComparison.OrdinalIgnoreCase))
        {
            if (type == PromotionType.Promotion)
            {
                return sorting.Replace("awardDate", "order.CreationTime");
            }
            else
            {
                return sorting.Replace("awardDate", "winningDraw.CreationTime");
            }
        }

        // Claim Date
        if (sorting.Contains("claimDate", StringComparison.OrdinalIgnoreCase))
        {
            if (type == PromotionType.Promotion)
            {
                return sorting.Replace("claimDate", "order.PromotionClaimTime");
            }
            else
            {
                return sorting.Replace("claimDate", "winningDraw.ClaimTime");
            }
        }

        return $"promotion.{sorting}";
    }

    #endregion
}