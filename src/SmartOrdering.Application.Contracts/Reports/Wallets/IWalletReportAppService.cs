using SmartOrdering.Wallets;
using System;
using System.Collections.Generic;
using System.Text;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace SmartOrdering.Reports.Wallets;

public interface IWalletReportAppService : IApplicationService
{
   Task<PagedResultDto<WalletReportDto>> GetWalletReportListAsync(GetWalletListReportDto input);
}

public class GetWalletListReportDto : GetWalletListDto
{
    // TODO: Add more properties here if needed
}

/// <summary>
/// MemberReportDto used to define the data transfer object for the MemberReport. Inherits from MemberDto.
/// </summary>
public class WalletReportDto : WalletDto
{
    // example
  
    // TODO: Add more properties here if needed

}