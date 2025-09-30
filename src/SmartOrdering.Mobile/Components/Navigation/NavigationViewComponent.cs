using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc.ViewComponents;
using Microsoft.Extensions.Configuration;
using Volo.Abp.AspNetCore.Mvc;

namespace SmartOrdering.Mobile.Components.Navigation;

public class NavigationViewComponent : AbpViewComponent
{
    private readonly IConfiguration _configuration;

    public NavigationViewComponent(
        IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public virtual async Task<ViewViewComponentResult> InvokeAsync()
    {
        var remoteServiceBaseUrl = _configuration["RemoteServices:Default:BaseUrl"]?.RemovePostFix("/");


        return View("/Components/Navigation/Default.cshtml");
    }
}