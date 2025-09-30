using SmartOrdering.Samples;
using Xunit;

namespace SmartOrdering.EntityFrameworkCore.Domains;

[Collection(SmartOrderingTestConsts.CollectionDefinitionName)]
public class EfCoreSampleDomainTests : SampleDomainTests<SmartOrderingEntityFrameworkCoreTestModule>
{
}