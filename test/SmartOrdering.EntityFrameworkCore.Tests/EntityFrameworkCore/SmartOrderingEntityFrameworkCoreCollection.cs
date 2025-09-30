using Xunit;

namespace SmartOrdering.EntityFrameworkCore;

[CollectionDefinition(SmartOrderingTestConsts.CollectionDefinitionName)]
public class SmartOrderingEntityFrameworkCoreCollection : ICollectionFixture<SmartOrderingEntityFrameworkCoreFixture>
{
}