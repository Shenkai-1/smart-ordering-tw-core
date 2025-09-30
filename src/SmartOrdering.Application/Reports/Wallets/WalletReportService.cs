using SmartOrdering.Members;
using SmartOrdering.Wallets;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace SmartOrdering.Reports.Wallets;
public class WalletReportService: ApplicationService
{
    private readonly IWalletRepository _walletRepository;
    public WalletReportService(IWalletRepository walletRepository)
    {
        _walletRepository = walletRepository;
    }
    public async Task<PagedResultDto<WalletReportDto>> GetMemberListAsync(GetWalletListReportDto input)
    {
        var memberRepository = LazyServiceProvider.LazyGetRequiredService<IMemberRepository>();

        var queryable = await _walletRepository.GetQueryableAsync();
        var memberQuery = await memberRepository.GetQueryableAsync();

        var query = from wallet in queryable
                    join member in memberQuery.DefaultIfEmpty() on wallet.MemberId equals member.Id into memberGroup
                    from member in memberGroup.DefaultIfEmpty() // Ensures the left join behavior
                    select new { member, wallet }; // TODO: or select new { entity, another_entity }

        // TODO: Remove the comment below and replace the entity property with the correct property to apply filtering.
        // Apply filtering
        query = query
                 .WhereIf(input.MemberId.HasValue, x => x.wallet.MemberId == input.MemberId)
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
            var entityDto = ObjectMapper.Map<Wallet, WalletReportDto>(item.wallet);
            entityDto.ConcurrencyStamp = item.member.ConcurrencyStamp;

            // TODO: Add more mapping here if needed!

            return entityDto;
        }).ToList();

        return new PagedResultDto<WalletReportDto>(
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
                $"wallet.{nameof(Wallet.Id)}"; // TODO: Change Id to the default sorting property like Name, Code, ... 
        }

        // if (sorting.Contains("Name"))
        // {
        //    return $"member.{sorting}";
        // }

        return $"wallet.{sorting}";
    }

    #endregion

}

