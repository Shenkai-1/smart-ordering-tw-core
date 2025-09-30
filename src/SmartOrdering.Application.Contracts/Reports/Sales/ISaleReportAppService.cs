using SmartOrdering.Orders;
using System;
using System.Collections.Generic;
using System.Text;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace SmartOrdering.Reports.Sales;
public interface ISaleReportAppService : IApplicationService
{
    Task<PagedResultDto<SaleReportDto>> GetSaleListAsync(GetSaleListReportDto input);

}

public class GetSaleListReportDto : GetOrderListDto
{
    // TODO: Add more properties here if needed
}

/// <summary>
/// MemberReportDto used to define the data transfer object for the MemberReport. Inherits from MemberDto.
/// </summary>
public class SaleReportDto : OrderDto
{
    // example
  
    // TODO: Add more properties here if needed

}