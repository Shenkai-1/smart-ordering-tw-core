using System.Collections.Generic;
using System.Threading.Tasks;
using SmartOrdering.Members;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace SmartOrdering.Reports.Members;

/// <summary>
/// Interface for MemberReportAppService.
/// </summary>
public interface IMemberReportAppService : IApplicationService
{
    // For example: ReportX
    Task<MemberReportResultDto> GetListAsync(GetMemberListReportDto input);
}

/// <summary>                                                                                                            ›
/// input dto for GetMemberListAsync method in MemberReportAppService.
/// </summary>
public class GetMemberListReportDto  : GetMemberListDto
{
    // TODO: Add more properties here if needed
}

/// <summary>
/// MemberReportDto used to define the data transfer object for the MemberReport. Inherits from MemberDto.
/// </summary>
public class MemberReportDto : MemberDto
{
    // example
    public bool HasImage { get; set; }
    // TODO: Add more properties here if needed
    
    // Hide insensitive data like passcode hash, face data, etc.
    public new string? PasscodeHash { get; set; }
    // public new string? FaceData { get; set; }
    
}

public class MemberReportResultDto : PagedResultDto<MemberReportDto>
{
    public int TotalMembers { get; set; }
    public int TotalMembersWithImage { get; set; }
    public int TotalActiveMembers { get; set; }
    public int TotalInactiveMembers { get; set; }
    public int TotalMembersWithFacialData { get; set; }
    public int TotalWalletBalance { get; set; }
    public int TotalHasBalance { get; set; }
    
    public MemberReportResultDto(int totalCount, IReadOnlyList<MemberReportDto> items) : base(totalCount, items)
    {
    }
}