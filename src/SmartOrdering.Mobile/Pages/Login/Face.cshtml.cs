using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Newtonsoft.Json;
using SmartOrdering.FaceRecognition;
using SmartOrdering.Mobile.MemberIdentity;

namespace SmartOrdering.Mobile.Pages.Login;

[AllowAnonymous]
public class FaceLoginModel : PageModel
{
    private readonly SignInManager<MemberIdentityUser> _signInManager;
    private readonly IFaceRecognitionAppService _faceRecognitionAppService;


    public FaceLoginModel(SignInManager<MemberIdentityUser> signInManager,
        IFaceRecognitionAppService faceRecognitionAppService)
    {
        _signInManager = signInManager;
        _faceRecognitionAppService = faceRecognitionAppService;
    }

    [BindProperty] public string? ErrorMessage { get; set; }

    public async Task<IActionResult> OnPostAsync()
    {
        var faceData = Request.Form["faceDescriptor"];

        if (string.IsNullOrWhiteSpace(faceData))
        {
            ErrorMessage = "Invalid face data.";
            return Page();
        }

        try
        {
            // parse faceData to FaceDescriptor
            var FaceData = JsonConvert.DeserializeObject<FaceDescriptor>(faceData!);

            var member = await _faceRecognitionAppService.RecognizeFaceByDescriptorAsync(FaceData!);

            var user = new MemberIdentityUser
            {
                Id = member.Id,
                UserName = member.Code,
                // Email = member.Code + "@smartordering.com", // TODO: Fake email
                PhoneNumber = member.Phone,
            };

            // Force sign in the user
            await _signInManager.SignInAsync(user, true);

            var returnUrl = Request.Query["ReturnUrl"];
            if (!string.IsNullOrWhiteSpace(returnUrl))
            {
                return Redirect(returnUrl);
            }

            // get tableId from session
            var tableId = HttpContext.Session.GetString("TableId");
            if (!string.IsNullOrWhiteSpace(tableId))
            {
                return RedirectToPage("/Index", new { tableId });
            }

            return RedirectToPage("/Index");
        }
        catch (Exception e)
        {
            Console.WriteLine(e);
            ErrorMessage = "Face recognition failed.";

            return Page();
        }

        // ErrorMessage = "Error occurred while recognizing face.";
        // return Page();
    }
}