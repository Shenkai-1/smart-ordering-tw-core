using System;
using System.ComponentModel.DataAnnotations;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using SmartOrdering.Mobile.MemberIdentity;

namespace SmartOrdering.Mobile.Pages.Register;

public class Index : PageModel
{
    private readonly UserManager<MemberIdentityUser> _userManager;
    private readonly SignInManager<MemberIdentityUser> _signInManager;


    [BindProperty] [Required] public string Name { get; set; }

    [BindProperty] [Required] public string Passcode { get; set; }

    [BindProperty] [Required] [Phone] public string Phone { get; set; }

    [BindProperty] [EmailAddress] public string? Email { get; set; }

    [BindProperty] public Gender Gender { get; set; }

    public string ErrorMessage { get; set; }

    public Index(
        UserManager<MemberIdentityUser> userManager,
        SignInManager<MemberIdentityUser> signInManager)
    {
        _userManager = userManager;
        _signInManager = signInManager;
    }

    public async Task<IActionResult> OnPostAsync()
    {
        try
        {
            // check if the user already exists
            var userExists = await _userManager.FindByNameAsync(Phone);
            
            if (userExists != null)
            {
                ErrorMessage = "User already exists.";
                return Page();
            }
            
            
            var user = new MemberIdentityUser
            {
                Name = this.Name,
                UserName = this.Phone,
                PhoneNumber = this.Phone,
                Email = this.Email,
                NormalizedUserName = this.Phone.ToUpperInvariant(),
                Gender = this.Gender,
                Passcode = this.Passcode
            };

            var result = await _userManager.CreateAsync(user, Passcode);
            if (result.Succeeded)
            {
                Console.WriteLine("User created a new account with password.");

                await _signInManager.SignInAsync(user, isPersistent: false);

                // Get return URL from query string
                var returnUrl = Request.Query["ReturnUrl"];
                if (!string.IsNullOrWhiteSpace(returnUrl))
                {
                    return Redirect(returnUrl!);
                }

                // Get TableId from session or query string
                var tableId = HttpContext.Session.GetString("TableId");
                if (tableId == null)
                {
                    // try to get from query string
                    tableId = Request.Query["tableId"];
                }


                return RedirectToPage("/Index", new { tableId });
            }
            else
            {
                ErrorMessage = "Error creating user.";
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine(ex.Message);

            ErrorMessage = "Error creating user.";
        }

        return Page();
    }
}