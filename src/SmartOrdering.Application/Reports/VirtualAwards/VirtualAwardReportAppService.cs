using SmartOrdering.VirtualAwards;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Volo.Abp.Application.Services;
using Volo.Abp.Application.Dtos;
using System.Linq.Dynamic.Core;
using SmartOrdering.Members;
using SmartOrdering.Orders;

namespace SmartOrdering.Reports.VirtualAwards;
public class VirtualAwardReportAppService:ApplicationService,IVirtualAwardReportAppService
{
    private readonly IVirtualAwardRepository _virtualAwardRepository;
    public VirtualAwardReportAppService(IVirtualAwardRepository virtualAwardRepository)
    {
        _virtualAwardRepository = virtualAwardRepository;
    }
    public async Task<PagedResultDto<VirtualAwardReportDto>> GetListAsync(GetVirtualAwardListReportDto input)
    {
        var orderRepository = LazyServiceProvider.LazyGetRequiredService<IOrderRepository>();
        var serialRepository = LazyServiceProvider.LazyGetRequiredService<ISerialNumberRepository>();
        var memberRepository = LazyServiceProvider.LazyGetRequiredService<IMemberRepository>();
        
        var queryable = await _virtualAwardRepository.GetQueryableAsync();
        var serialQuery = await serialRepository.GetQueryableAsync();
        var orderQuery = await orderRepository.GetQueryableAsync();
        var memberQuery = await memberRepository.GetQueryableAsync();
        
        
        // var query = from virtualaward in queryable
        //             join serial in serialQuery.DefaultIfEmpty() on virtualaward.Id equals serial.VirtualAwardId into serialGroup
        //             from serial in serialGroup.DefaultIfEmpty()
        //             select new { virtualaward, serial };
        
        
        var query = from order in orderQuery
                    join member in memberQuery on order.MemberId equals member.Id
                    join virtualaward in queryable on order.VirtualAwardId equals virtualaward.Id
                    join serial in serialQuery on order.SerialNumberId equals serial.Id
                    where order.VirtualAwardId != null
                    select new { virtualaward, serial, order , member};


        query = query
                .WhereIf(!input.Filter.IsNullOrWhiteSpace(),
                    x => x.virtualaward.Name.Contains(input.Filter!)
                         || (x.virtualaward.Name.Contains(input.Filter!))
                    // ...
                )
                .WhereIf(input.VirtualAwardId.HasValue, x => x.virtualaward.Id == input.VirtualAwardId)
                .WhereIf(input.StartDate.HasValue, x => x.virtualaward.StartDate >= input.StartDate!.Value)
                .WhereIf(input.EndDate.HasValue, x => x.virtualaward.EndDate <= input.EndDate!.Value.AddDays(1).AddSeconds(-1))

                // TODO: Add more filters here if needed!
                .Distinct() // Ensure distinct results!
            ;

        var queryPaging = query
              .OrderBy(NormalizeSorting(input.Sorting))
              .Skip(input.SkipCount)
              .Take(input.MaxResultCount)
          ;

        var items = await AsyncExecuter.ToListAsync(queryPaging);
        var totalCount = await AsyncExecuter.CountAsync(query);
        var dtoList = items.Select(item =>
        {
            // var entityDto = ObjectMapper.Map<VirtualAward, VirtualAwardReportDto>(item.virtualaward);
            
            var entityDto = new VirtualAwardReportDto
            {
                VirtualAwardId = item.virtualaward.Id,
                Name = item.virtualaward.Name,
                StartDate = item.virtualaward.StartDate,
                EndDate = item.virtualaward.EndDate,
                MemberId = item.order.MemberId,
                MemberCode = item.member.Code,
                SerialNumber = item.serial.Number,
                SerialNumberId = item.serial.Id,
                Date = item.order.CreationTime
            };

            // Process Image
           

            // TODO: Add more mapping here if needed!

            return entityDto;
        }).ToList();
        return new PagedResultDto<VirtualAwardReportDto>(
            totalCount,
            dtoList
            
        );
    }

    #region Private methods

    private static string NormalizeSorting(string? sorting)
    {
        var validProperties = typeof(VirtualAward).GetProperties()
        .Select(p => p.Name)
        .ToHashSet(StringComparer.OrdinalIgnoreCase);

        if (sorting.IsNullOrWhiteSpace() || !validProperties.Contains(sorting))
        {
            return $"virtualAward.{nameof(VirtualAward.Name)}"; // Mặc định là Name
        }

        return $"virtualAward.{sorting}";
    }

    #endregion

}

