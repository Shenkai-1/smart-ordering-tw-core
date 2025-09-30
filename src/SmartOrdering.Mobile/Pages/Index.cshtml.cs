using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace SmartOrdering.Mobile.Pages;

// [Authorize]
public partial class IndexModel : MobilePageModel
{
    public IActionResult OnGetLuckyDrawPartial()
    {
        return Partial("_LuckyDrawModal");
    }

    public override void OnGet()
    {
        base.OnGet();
        
        if(!CurrentUser.IsAuthenticated)
        {
            Response.Redirect("/Login?ReturnUrl=/?tableId=" + TableId);
        }
    }
}