using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.FaceRecognition;
using SmartOrdering.Members;
using SmartOrdering.Mobile.MemberIdentity;

namespace SmartOrdering.Mobile.Controllers;

[Authorize]
[ApiController]
[Route("api/identity")]
public class IdentityController : MobileController
{
    protected IFaceRecognitionAppService FaceRecognitionAppService =>
        LazyServiceProvider.LazyGetRequiredService<IFaceRecognitionAppService>();

    protected SignInManager<MemberIdentityUser> SignInManager =>
        LazyServiceProvider.LazyGetRequiredService<SignInManager<MemberIdentityUser>>();

    protected UserManager<MemberIdentityUser> UserManager =>
        LazyServiceProvider.LazyGetRequiredService<UserManager<MemberIdentityUser>>();

    protected IMemberAppService MemberAppService => LazyServiceProvider.LazyGetRequiredService<IMemberAppService>();

    // Verify with member code and passcode
    [HttpPost]
    [Route("verify/passcode")]
    public async Task<bool> VerifyByPasscodeAsync(string passcode)
    {
        if (string.IsNullOrEmpty(CurrentUser.UserName))
        {
            return false;
        }

        // get current member code
        var user = await UserManager.FindByNameAsync(CurrentUser.UserName);

        if (user == null)
        {
            return false;
        }

        var result = await SignInManager.CheckPasswordSignInAsync(user, passcode, false);

        return result.Succeeded;
    }

    // Verify face with member code and descriptor
    [HttpPost]
    [Route("verify/descriptor")]
    public async Task<bool> VerifyByFaceDescriptorAsync(FaceDescriptor descriptor)
    {
        if (string.IsNullOrEmpty(CurrentUser.UserName))
        {
            return false;
        }

        // get current member code
        var memberCode = CurrentUser.UserName;

        var regcognizedMember = await FaceRecognitionAppService.RecognizeFaceByDescriptorAsync(descriptor);

        return regcognizedMember.Code.Equals(memberCode, StringComparison.OrdinalIgnoreCase);
    }

    // Verify face with member code and image
    [HttpPost]
    [Route("verify/image")]
    public async Task<bool> VerifyByFaceImageAsync(IFormFile image)
    {
        if (string.IsNullOrEmpty(CurrentUser.UserName))
        {
            return false;
        }

        // get current member code
        var memberCode = CurrentUser.UserName;

        var regcognizedMember = await FaceRecognitionAppService.RecognizeFaceAsync(image);

        return regcognizedMember.Code.Equals(memberCode, StringComparison.OrdinalIgnoreCase);
    }

    // Get if the member is activate face recognition.
    [HttpGet]
    [Route("activate-face")]
    public async Task<bool> GetActivateFaceIdAsync()
    {
        if (!CurrentUser.Id.HasValue && string.IsNullOrEmpty(CurrentUser.UserName))
        {
            return false;
        }

        return await MemberAppService.GetActivateFaceIdAsync(CurrentUser.Id!.Value);
    }

    // Register new member
    [AllowAnonymous]
    [HttpPost]
    [Route("register")]
    public async Task<IActionResult> RegisterAsync(RegisterMemberDto input)
    {
        var userExists = await UserManager.FindByNameAsync(input.Phone);

        if (userExists != null)
        {
            return BadRequest("User already exists.");
        }

        var user = new MemberIdentityUser
        {
            Name = input.Name,
            UserName = input.Phone,
            PhoneNumber = input.Phone,
            Email = input.Email,
            NormalizedUserName = input.Phone.ToUpperInvariant(),
            Gender = input.Gender,
            Passcode = input.Passcode
        };

        var result = await UserManager.CreateAsync(user, input.Passcode);
        
        if (result.Succeeded)
        {
            Console.WriteLine("User created a new account with password.");

            await SignInManager.SignInAsync(user, isPersistent: false);

            return Ok(new MemberIdentityUser
            {
                Id = user.Id,
                UserName = user.UserName,
                Name = user.Name,
            });
        }
        
        return BadRequest(result.Errors);
    }
}

public class RegisterMemberDto
{
    public string Name { get; set; } = default!;
    public string Passcode { get; set; } = default!;
    public string Phone { get; set; } = default!;
    public string? Email { get; set; }
    public Gender Gender { get; set; } = default!;
}