using SmartOrdering.Members;
using SmartOrdering.Orders;
using SmartOrdering.Wallets;
using System;
using System.Collections.Generic;
using System.Linq.Dynamic.Core;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace SmartOrdering.Reports.Sales;

public class SaleReportAppService:ApplicationService,ISaleReportAppService
{
    private readonly IOrderRepository _orderRepository;

    public SaleReportAppService(IOrderRepository orderRepository)
    {
        _orderRepository = orderRepository;
    }
    public async Task<PagedResultDto<SaleReportDto>> GetSaleListAsync(GetSaleListReportDto input)
    {

        var queryable = await _orderRepository.GetQueryableAsync();

        var query = from order in queryable
                    select new { order  }; // TODO: or select new { entity, another_entity }

        // TODO: Remove the comment below and replace the entity property with the correct property to apply filtering.
        // Apply filtering
        query = query
           .WhereIf(input.StartDate.HasValue && input.EndDate.HasValue,
               x => x.order.CreationTime >= input.StartDate && x.order.CreationTime <= input.EndDate)
           .WhereIf(input.StartDate.HasValue && !input.EndDate.HasValue,
               x => x.order.CreationTime >= input.StartDate)
           .WhereIf(!input.StartDate.HasValue && input.EndDate.HasValue,
               x => x.order.CreationTime <= input.EndDate);
        // TODO: Add more filters here if needed!
        ;

        var queryPaging = query
                .OrderBy(NormalizeSorting(input.Sorting))
                .Skip(input.SkipCount)
                .Take(input.MaxResultCount)
            ;

        // Execute the query and get a list
        var items = await AsyncExecuter.ToListAsync(queryPaging);

        // Get the total count
        var totalCount = await AsyncExecuter.CountAsync(query);

        var dtoList = items.Select(item =>
        {
            var entityDto = ObjectMapper.Map<Order, SaleReportDto>(item.order);
            entityDto.ConcurrencyStamp = item.order.ConcurrencyStamp;
            // TODO: Add more mapping here if needed!

            return entityDto;
        }).ToList();

        return new PagedResultDto<SaleReportDto>(
            totalCount,
            dtoList
        );
    }

    #region Private methods

    private static string NormalizeSorting(string? sorting)
    {
        if (sorting.IsNullOrWhiteSpace())
        {
            return
                $"order.{nameof(Order.Id)}"; // TODO: Change Id to the default sorting property like Name, Code, ... 
        }

        // if (sorting.Contains("Name"))
        // {
        //    return $"member.{sorting}";
        // }

        return $"order.{sorting}";
    }

    #endregion
}
