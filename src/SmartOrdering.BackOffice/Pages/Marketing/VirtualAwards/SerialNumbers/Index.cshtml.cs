using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.Permissions;
using SmartOrdering.VirtualAwards;

namespace SmartOrdering.BackOffice.Pages.Marketing.VirtualAwards.SerialNumbers;

/// <summary>
/// PageModel class for the Index page.
/// </summary>
[Authorize(SmartOrderingPermissions.SerialNumber.Default)]
public class IndexModel : BackOfficePageModel
{
    // Injected services
    private readonly IVirtualAwardAppService _virtualAwardAppService;

    public IndexModel(IVirtualAwardAppService virtualAwardAppService)
    {
        _virtualAwardAppService = virtualAwardAppService;
    }

    // VirtualAwardId
    [BindProperty]
    public Guid VirtualAwardId { get; set; }
    
    public string VirtualAwardName { get; set; } = default!;
    
    public async Task OnGetAsync()
    {
        // Get route data id
        var routeId = RouteData.Values["id"];
        
        Guid.TryParse(routeId?.ToString(), out var virtualAwardId);
        
        VirtualAwardId = virtualAwardId;
        
        if(VirtualAwardId != Guid.Empty)
        {
            try
            {
                var virtualAward = await _virtualAwardAppService.GetAsync(VirtualAwardId);
                VirtualAwardName = virtualAward.Name;
            }
            catch
            {
                VirtualAwardName = L["All"];
            }
        }
    }

    public void OnPost()
    {
        // code here
    }
}