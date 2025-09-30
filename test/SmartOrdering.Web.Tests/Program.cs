using Microsoft.AspNetCore.Builder;
using SmartOrdering;
using Volo.Abp.AspNetCore.TestBase;

var builder = WebApplication.CreateBuilder();
builder.Environment.ContentRootPath = GetWebProjectContentRootPathHelper.Get("SmartOrdering.Web.csproj");
await builder.RunAbpModuleAsync<SmartOrderingWebTestModule>(applicationName: "SmartOrdering.Web");

public partial class Program
{
}