// using System;
// using System.Linq;
// using System.Linq.Dynamic.Core;
// using System.Threading.Tasks;
// using SmartOrdering.Members;
// using SmartOrdering.Permissions;
// using SmartOrdering.Products;
// using Volo.Abp;
// using Volo.Abp.Application.Dtos;
// using Volo.Abp.Domain.Repositories;
//
// namespace SmartOrdering.LuckyDraws;
//
// [Authorize(SmartOrderingPermissions.LuckyDraw.Default)]
// public class WinningDrawAppService :
//     CrudAppService<WinningDraw, WinningDrawDto, Guid, GetWinningDrawListDto, CreateWinningDrawDto,
//         UpdateWinningDrawDto>,
//     IWinningDrawAppService
// {
//     public WinningDrawAppService(IRepository<WinningDraw, Guid> repository) : base(repository)
//     {
//         // Define permissions of CRUD operations
//         GetPolicyName = SmartOrderingPermissions.LuckyDraw.Default;
//         GetListPolicyName = SmartOrderingPermissions.LuckyDraw.Default;
//         CreatePolicyName = SmartOrderingPermissions.LuckyDraw.Create;
//         UpdatePolicyName = SmartOrderingPermissions.LuckyDraw.Update;
//         DeletePolicyName = SmartOrderingPermissions.LuckyDraw.Delete;
//     }
//     
//     [Authorize(SmartOrderingPermissions.LuckyDraw.Create)]
//     public override async Task<WinningDrawDto> CreateAsync(CreateWinningDrawDto input)
//     {
//         var entity = ObjectMapper.Map<CreateWinningDrawDto, WinningDraw>(input);
//
//         entity = await Repository.InsertAsync(entity, autoSave: true);
//
//         return ObjectMapper.Map<WinningDraw, WinningDrawDto>(entity);
//     }
//     
//     [Authorize(SmartOrderingPermissions.LuckyDraw.Update)]
//     public override Task<WinningDrawDto> UpdateAsync(Guid id, UpdateWinningDrawDto input)
//     {
//         throw new UserFriendlyException("Update is not allowed for WinningDraw entity.");
//         
//         // var entity = await Repository.GetAsync(id);
//         //
//         // entity.WinningItemId = input.WinningItemId;
//         // entity.ConcurrencyStamp = input.ConcurrencyStamp;
//         //
//         // entity = await Repository.UpdateAsync(entity, autoSave: true);
//         //
//         // return ObjectMapper.Map<WinningDraw, WinningDrawDto>(entity);
//     }
//     
//     [Authorize(SmartOrderingPermissions.LuckyDraw.Delete)]
//     public override Task DeleteAsync(Guid id)
//     {
//         throw new UserFriendlyException("Delete is not allowed for WinningDraw entity.");
//         
//         // return base.DeleteAsync(id);
//     }
//     
//     [Authorize(SmartOrderingPermissions.LuckyDraw.Default)]
//     public override async Task<PagedResultDto<WinningDrawDto>> GetListAsync(GetWinningDrawListDto input)
//     {
//         var memberRepository = LazyServiceProvider.LazyGetRequiredService<IMemberRepository>();
//         var productRepository = LazyServiceProvider.LazyGetRequiredService<IProductRepository>();
//         
//         var query = from winningDraw in await Repository.GetQueryableAsync()
//             join member in await memberRepository.GetQueryableAsync() on winningDraw.MemberId equals member.Id
//             join product in await productRepository.GetQueryableAsync() on winningDraw.WinningItemId equals product.Id
//             select new
//             {
//                 winningDraw,
//                 member,
//                 product
//             };
//         
//         query = query
//             .WhereIf(input.LuckyDrawId.HasValue, x => x.winningDraw.LuckyDrawId == input.LuckyDrawId)
//             .WhereIf(input.MemberId.HasValue, x => x.winningDraw.MemberId == input.MemberId);
//         
//         var filtered = query
//             .OrderBy(NormalizeSorting(input.Sorting))
//             .Skip(input.SkipCount)
//             .Take(input.MaxResultCount);
//         
//         var winningDraws = await AsyncExecuter.ToListAsync(filtered);
//         var totalCount = await Repository.GetCountAsync();
//         
//         return new PagedResultDto<WinningDrawDto>(
//             totalCount,
//             winningDraws.Select(x =>
//             {
//                 var dto = ObjectMapper.Map<WinningDraw, WinningDrawDto>(x.winningDraw);
//                 dto.MemberName = x.member?.Name ?? "???";
//                 dto.WinningItemName = x.product.Name;
//                 return dto;
//             }).ToList()
//         );
//     }
//     
//     private static string NormalizeSorting(string? sorting)
//     {
//         if (sorting.IsNullOrWhiteSpace())
//         {
//             return
//                 $"winningDraw.{nameof(LuckyDraw.Id)}"; // TODO: Change Id to the default sorting property like Name, Code, ... 
//         }
//
//         // memberName or member.Name
//         if (sorting.Contains("memberName", StringComparison.OrdinalIgnoreCase))
//         {
//             return $"member.{nameof(Member.Name)}";
//         }
//         
//         // productName or product.Name
//         if (sorting.Contains("productName", StringComparison.OrdinalIgnoreCase))
//         {
//             return $"product.{nameof(Product.Name)}";
//         }
//         
//         if (sorting.StartsWith("product.", StringComparison.OrdinalIgnoreCase))
//         {
//             return $"{sorting}";
//         }
//         
//         if(sorting.StartsWith("member.", StringComparison.OrdinalIgnoreCase))
//         {
//             return $"{sorting}";
//         }
//
//         return $"luckydraw.{sorting}";
//     }
// }