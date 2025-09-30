// using System;
// using System.Linq;
// using System.Security.Claims;
// using System.Text.Json;
// using System.Threading.Tasks;
// using IdentityServer4.Models;
// using IdentityServer4.Validation;
// using Microsoft.AspNetCore.Identity;
// using SmartOrdering.Members;
// using Volo.Abp.Domain.Entities;
// using Volo.Abp.Identity;
// using IdentityUser = Volo.Abp.Identity.IdentityUser;
//
// namespace SmartOrdering.IdentityServer;
//
// public class PasscodeGrantValidator : IExtensionGrantValidator
// {
//     public string GrantType => "passcode"; // Custom grant type name
//
//     private readonly IdentityUserManager _userManager;
//     private readonly IPasswordHasher<Volo.Abp.Identity.IdentityUser> _passwordHasher;
//     
//     private readonly IMemberRepository _memberRepository;
//
//     public PasscodeGrantValidator(
//         IdentityUserManager userManager, 
//         IPasswordHasher<IdentityUser> passwordHasher, IMemberRepository memberRepository)
//     {
//         _userManager = userManager;
//         _passwordHasher = passwordHasher;
//         _memberRepository = memberRepository;
//     }
//
//     public async Task ValidateAsync(ExtensionGrantValidationContext context)
//     {
//         var memberCode = context.Request.Raw.Get("code");
//         var passcode = context.Request.Raw.Get("passcode") ?? context.Request.Raw.Get("pin");
//
//         if (string.IsNullOrEmpty(passcode) || string.IsNullOrEmpty(memberCode))
//         {
//             context.Result = new GrantValidationResult(TokenRequestErrors.InvalidGrant, "Invalid parameters");
//             return;
//         }
//
//         // TODO: Implement face id validation logic here
//         // var user = await _userManager.FindByFaceIdAsync(faceId);
//
//         // For demo purpose, we will use passcode as face id
//         // var user = await _userManager.FindByNameAsync("admin");
//         
//         // Get member data by member code
//         Member? member = default;
//         try{
//             member = await _memberRepository.GetAsync(x => x.Code == memberCode);
//         }
//         catch(Exception ex) when (ex is EntityNotFoundException || ex is InvalidOperationException)
//         {
//             context.Result = new GrantValidationResult(TokenRequestErrors.InvalidGrant, "Invalid member");
//             return;
//         }
//         
//         // get user by member.UserId
//         if(member.UserId == null || member.UserId == Guid.Empty || member.PasscodeHash == null)
//         {
//             context.Result = new GrantValidationResult(TokenRequestErrors.InvalidGrant, "Invalid member");
//             return;
//         }
//         
//         // Find user by member.UserId
//         var user = await _userManager.FindByIdAsync(member.UserId.ToString()!);
//         
//         if (user != null)
//         {               
//             // Validate passcode
//             if (_passwordHasher.VerifyHashedPassword(user, member.PasscodeHash, passcode) == 
//                 PasswordVerificationResult.Failed)
//             {
//                 context.Result = new GrantValidationResult(TokenRequestErrors.InvalidGrant, "Invalid passcode");
//                 return;
//             }
//             
//             context.Result = new GrantValidationResult(
//                 subject: user.Id.ToString(),
//                 authenticationMethod: "passcode",
//                 claims: new[]
//                 {
//                     new Claim("name", user.Name),
//                     new Claim("email", user.Email),
//                     new Claim("role", JsonSerializer.Serialize(user.Roles)), 
//                 });
//         }
//         else
//         {
//             context.Result = new GrantValidationResult(TokenRequestErrors.InvalidGrant, "Invalid credentials");
//         }
//     }
// }

