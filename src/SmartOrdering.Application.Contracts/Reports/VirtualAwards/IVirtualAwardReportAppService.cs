using System;
using System.Threading.Tasks;
using SmartOrdering.Members;
using SmartOrdering.VirtualAwards;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace SmartOrdering.Reports.VirtualAwards;
public interface IVirtualAwardReportAppService: IApplicationService
{
    Task<PagedResultDto<VirtualAwardReportDto>> GetListAsync(GetVirtualAwardListReportDto input);
}
public class GetVirtualAwardListReportDto : GetVirtualAwardListDto
{
    // TODO: Add more properties here if needed
    public Guid? VirtualAwardId { get; set; }
}

public class VirtualAwardReportDto
{
    public Guid VirtualAwardId { get; set; }
    // Name of the Virtual Award
    public string Name { get; set; } = default!;
    // Start Date of the Virtual Award
    public DateTime StartDate { get; set; }
    // End Date of the Virtual Award
    public DateTime EndDate { get; set; }
    public Guid? MemberId { get; set; } = default!;
    public string? MemberCode { get; set; } = default!;
    public string SerialNumber { get; set; } = default!;
    public Guid SerialNumberId { get; set; } = default!;
    // Creation Date of the Order
    public DateTime Date { get; set; }
}