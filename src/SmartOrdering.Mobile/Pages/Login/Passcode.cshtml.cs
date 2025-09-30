using System;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using SmartOrdering.Mobile.MemberIdentity;

namespace SmartOrdering.Mobile.Pages.Login;

public class PasscodeLoginModel : PageModel
{
    private readonly SignInManager<MemberIdentityUser> _signInManager;

    [BindProperty] public string Username { get; set; }

    [BindProperty] public string Password { get; set; }

    public string ErrorMessage { get; set; }

    public PasscodeLoginModel(SignInManager<MemberIdentityUser> signInManager)
    {
        _signInManager = signInManager;
    }

    public async Task<IActionResult> OnPostAsync()
    {
        var result = await _signInManager.PasswordSignInAsync(Username, Password, true, false);
        if (result.Succeeded)
        {
            var returnUrl = Request.Query["ReturnUrl"];
            if (!string.IsNullOrWhiteSpace(returnUrl) && Url.IsLocalUrl(returnUrl) && returnUrl != "/")
            {
                return Redirect(returnUrl!);
            }

            // Find TableId from the session
            if (HttpContext.Session.TryGetValue("TableId", out var tableIdBytes))
            {
                var tableIdString = Encoding.UTF8.GetString(tableIdBytes);
                if (Guid.TryParse(tableIdString, out var tableId))
                {
                    return RedirectToPage("/Index", new { tableId });
                }
            }
            
            return RedirectToPage("/Index");
        }

        ErrorMessage = "Invalid username or password.";
        return Page();
    }
}