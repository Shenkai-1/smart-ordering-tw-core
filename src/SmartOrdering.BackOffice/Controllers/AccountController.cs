using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;
using Volo.Abp.AspNetCore.Mvc.Authentication;

namespace SmartOrdering.BackOffice.Controllers;

public class AccountController : ChallengeAccountController
{
    [HttpGet]
    public override async Task<ActionResult> LogoutAsync(string returnUrl = "", string returnUrlHash = "")
    {
        if (returnUrl.IsNullOrWhiteSpace())
        {
            // build current host url like https://localhost:44300/
            returnUrl = $"{Request.Scheme}://{Request.Host}/";
            
            // what is returnUrlHash?
            returnUrlHash = "";
        }
        
        await HttpContext.SignOutAsync();

        if (HttpContext.User.Identity?.AuthenticationType == AuthenticationType)
        {
            return await RedirectSafelyAsync(returnUrl, returnUrlHash);
        }

        return SignOut(new AuthenticationProperties { RedirectUri = await GetRedirectUrlAsync(returnUrl, returnUrlHash) }, ChallengeAuthenticationSchemas);
    }
}