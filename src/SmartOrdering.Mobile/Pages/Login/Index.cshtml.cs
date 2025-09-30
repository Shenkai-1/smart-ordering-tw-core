using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.RazorPages;
using SmartOrdering.Mobile.MemberIdentity;

namespace SmartOrdering.Mobile.Pages.Login;

[AllowAnonymous]
public class IndexModel : PageModel
{
    private readonly SignInManager<MemberIdentityUser> _signInManager;

    public IndexModel(SignInManager<MemberIdentityUser> signInManager)
    {
        _signInManager = signInManager;
    }

    public async Task OnGetAsync()
    {
        if (Request.Query.ContainsKey("tableId"))
        {
            var tableIdQuery = Request.Query["tableId"];
            if (Guid.TryParse(tableIdQuery, out var tableId))
            {
                // TableId = tableId;

                // Save the table id to the session
                HttpContext.Session.SetString("TableId", tableId.ToString());
            }
        }
    }
}