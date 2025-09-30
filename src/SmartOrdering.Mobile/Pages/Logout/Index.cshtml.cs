using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.RazorPages;
using SmartOrdering.Mobile.MemberIdentity;

namespace SmartOrdering.Mobile.Pages.Logout;

public class IndexModel : PageModel
{
    private readonly SignInManager<MemberIdentityUser> _signInManager;

    public IndexModel(SignInManager<MemberIdentityUser> signInManager)
    {
        _signInManager = signInManager;
    }

    public async Task OnGetAsync()
    {
        await DoLogoutAsync();

        // Get TableId from session or query string
        var tableId = Guid.Empty;
        if (Request.Query.ContainsKey("tableId"))
        {
            var tableIdQuery = Request.Query["tableId"];
            if (Guid.TryParse(tableIdQuery, out tableId))
            {
                HttpContext.Session.SetString("TableId", tableId.ToString());
            }
        }

        var returnUrl = "/?tableId=" + tableId;

        // Redirect to the login page with the return URL encoded
        Response.Redirect("/Login?returnUrl=" + Uri.EscapeDataString(returnUrl));
    }

    public Task OnPostAsync()
    {
        return DoLogoutAsync();
    }

    private Task DoLogoutAsync()
    {
        return _signInManager.SignOutAsync();
    }
}