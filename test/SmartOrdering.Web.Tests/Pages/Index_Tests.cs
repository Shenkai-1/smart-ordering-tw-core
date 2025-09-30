using System.Threading.Tasks;
using Shouldly;
using Xunit;

namespace SmartOrdering.Pages;

[Collection(SmartOrderingTestConsts.CollectionDefinitionName)]
public class Index_Tests : SmartOrderingWebTestBase
{
    [Fact]
    public async Task Welcome_Page()
    {
        var response = await GetResponseAsStringAsync("/");
        response.ShouldNotBeNull();
    }
}