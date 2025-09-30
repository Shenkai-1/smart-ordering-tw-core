using SmartOrdering.Samples;
using Xunit;

namespace SmartOrdering.EntityFrameworkCore.Applications;

[Collection(SmartOrderingTestConsts.CollectionDefinitionName)]
public class EfCoreSampleAppServiceTests : SampleAppServiceTests<SmartOrderingEntityFrameworkCoreTestModule>
{
}