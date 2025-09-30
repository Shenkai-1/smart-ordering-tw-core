using System;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using SmartOrdering.Members;
using SmartOrdering.Wallets;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace SmartOrdering.Reports.Members;

/// <summary>
/// Report API for Member.
/// </summary>
public class MemberReportAppService: ApplicationService, IMemberReportAppService
{
    // TODO: Add dependencies here (ref to MemberAppService)
    private readonly IMemberRepository _memberRepository;

    public MemberReportAppService(IMemberRepository memberRepository)
    {
        _memberRepository = memberRepository;
    }

    /// <summary>
    /// Get member list report.
    /// </summary>
    /// <param name="input"></param>
    /// <returns></returns>
    public async Task<MemberReportResultDto> GetListAsync(GetMemberListReportDto input)
    {
        var walletRepository = LazyServiceProvider.LazyGetRequiredService<IWalletRepository>();

        var queryable = await _memberRepository.GetQueryableAsync();
        var walletQuery = await walletRepository.GetQueryableAsync();

        var _query = from member in queryable
            join wallet in walletQuery.DefaultIfEmpty() on member.Id equals wallet.MemberId into walletGroup
            from wallet in walletGroup.DefaultIfEmpty() // Ensures the left join behavior
            select new { member, wallet }; // TODO: or select new { entity, another_entity }

        // TODO: Remove the comment below and replace the entity property with the correct property to apply filtering.
        // Apply filtering
        var query = _query
                .WhereIf(!input.Filter.IsNullOrWhiteSpace(),
                    x => x.member.Code.Contains(input.Filter!)
                         || (x.member.Name != null && x.member.Name.Contains(input.Filter!))
                    // TODO: || x.second_another_entity.Name.Contains(input.Filter!)
                    // ...
                )
                .WhereIf(input.Status.HasValue, x => x.member.Status == input.Status)
                .WhereIf(input.HasPasscode.HasValue, x => x.member.PasscodeHash != null)
                .WhereIf(input.HasFaceData.HasValue, x => x.member.FaceData != null)
                .WhereIf(input.HasPhoto.HasValue, x => x.member.Image != null)
                .WhereIf(input.BelowWalletBalance.HasValue,
                    x => x.wallet == null || x.wallet.Balance < input.BelowWalletBalance)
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
        
        // Query statistics
        var totalMembers = await AsyncExecuter.CountAsync(_query);
        var totalActiveMembers = await AsyncExecuter.CountAsync(_query.Where(x => x.member.Status == Status.Active));
        var totalInactiveMembers = await AsyncExecuter.CountAsync(_query.Where(x => x.member.Status == Status.Inactive));
        var totalMembersWithFacialData = await AsyncExecuter.CountAsync(_query.Where(x => x.member.FaceData != null));
        var totalMembersWithImage = await AsyncExecuter.CountAsync(_query.Where(x => x.member.Image != null));
        var totalWalletBalance = await AsyncExecuter.SumAsync(_query.Select(x => x.wallet.Balance));
        var totalHasBalance = await AsyncExecuter.CountAsync(_query.Where(x => x.wallet.Balance > 0));

        var dtoList = items.Select(item =>
        {
            var entityDto = ObjectMapper.Map<Member, MemberReportDto>(item.member);
            entityDto.ConcurrencyStamp = item.member.ConcurrencyStamp;
            
            // Process Image
            entityDto.HasImage = item.member.Image != null;

            entityDto.WalletBalance = item.wallet?.Balance ?? 0;
            
            // TODO: Add more mapping here if needed!

            return entityDto;
        }).ToList();

        return new MemberReportResultDto(
            totalCount,
            dtoList
        )
        {
            TotalMembers = totalMembers,
            TotalActiveMembers = totalActiveMembers,
            TotalInactiveMembers = totalInactiveMembers,
            TotalMembersWithFacialData = totalMembersWithFacialData,
            TotalMembersWithImage = totalMembersWithImage,
            TotalWalletBalance = totalWalletBalance,
            TotalHasBalance = totalHasBalance
        };
    }
    
    #region Private methods

    private static string NormalizeSorting(string? sorting)
    {
        if (sorting.IsNullOrWhiteSpace())
        {
            return
                $"member.{nameof(Member.Id)}"; // TODO: Change Id to the default sorting property like Name, Code, ... 
        }

        if (sorting.StartsWith("walletBalance"))
        {
            // replace sorting with the correct property name
            sorting = sorting.Replace("walletBalance", "wallet.Balance");
            return sorting;
        }
        
        if(sorting.StartsWith("imageURL"))
        {
            // replace sorting with the correct property name
            sorting = sorting.Replace("imageURL", "member.Image");
            return sorting;
        }
        
        return $"member.{sorting}";
    }

    #endregion
}