using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;
using Volo.Abp.AspNetCore.Mvc.Authentication;

namespace SmartOrdering.Controllers;

public class AccountController : ChallengeAccountController
{
    [HttpGet]
    public override async Task<ActionResult> LogoutAsync(string returnUrl = "", string returnUrlHash = "")
    {
        await HttpContext.SignOutAsync();

        if (HttpContext.User.Identity?.AuthenticationType == AuthenticationType)
        {
            return await RedirectSafelyAsync(returnUrl, returnUrlHash);
        }

        return SignOut(
            new AuthenticationProperties { RedirectUri = await GetRedirectUrlAsync(returnUrl, returnUrlHash) },
            ChallengeAuthenticationSchemas);
    }

    [HttpGet]
    public override async Task<IActionResult> FrontChannelLogoutAsync(string sid)
    {
        if (User.Identity != null && User.Identity.IsAuthenticated)
        {
            var currentSid = User.FindFirst("sid")?.Value ?? string.Empty;
            if (string.Equals(currentSid, sid, StringComparison.Ordinal))
            {
                await LogoutAsync();
            }
        }

        return NoContent();
    }
}