using System.Threading.Tasks;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Uow;

namespace SmartOrdering.Members;

/* Creates initial data that is needed to properly run the application
 * and make client-to-server communication possible.
 */
public class DataSeedContributor : IDataSeedContributor, ITransientDependency
{
    private readonly IMemberRepository _memberRepository;

    public DataSeedContributor(IMemberRepository memberRepository)
    {
        _memberRepository = memberRepository;

        // _guidGenerator = guidGenerator;
    }

    [UnitOfWork]
    public virtual async Task SeedAsync(DataSeedContext context)
    {
        await CreateEntitiesAsync();
    }

    private async Task CreateEntitiesAsync()
    {
        foreach (var item in DemoMembers.Data)
        {
            var existing = await _memberRepository.AnyAsync(x =>
                x.Code == item.MemberCode
                || x.Phone == item.Phone);

            if (existing)
            {
                continue;
            }

            var member = new Member
            {
                Code = item.MemberCode,
                Name = item.Name,
                Gender = item.Gender == "男" ? Gender.Male : Gender.Female,
                Phone = item.Phone,
                Status = Status.Active
            };

            await _memberRepository.InsertAsync(member, autoSave: true);
        }
    }

    public class InputMemberDto
    {
        public string MemberCode { get; set; } = default!;
        public string Name { get; set; } = default!;
        public string Phone { get; set; } = default!;
        public string Gender { get; set; } = default!;
    }
}