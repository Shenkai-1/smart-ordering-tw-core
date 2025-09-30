using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc.ViewComponents;
using Volo.Abp.AspNetCore.Mvc;

namespace SmartOrdering.Mobile.Components.ProductList;

public class ProductListViewComponent : AbpViewComponent
{
    // protected ICategoryAppService CategoryAppService;
    // private readonly IConfiguration _configuration;

    public ProductListViewComponent(
        // ICategoryAppService categoryAppService, 
        // IConfiguration configuration
    )
    {
        // CategoryAppService = categoryAppService;
        // _configuration = configuration;
    }

    public virtual Task<ViewViewComponentResult> InvokeAsync()
    {
        return Task.FromResult(View("/Components/ProductList/Default.cshtml"));
    }
}