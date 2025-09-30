// using System;
// using System.IO;
// using System.Linq;
// using System.Security.Claims;
// using System.Text;
// using System.Text.Json;
// using System.Threading.Tasks;
// using IdentityServer4.Models;
// using IdentityServer4.Validation;
// using Microsoft.AspNetCore.Identity;
// using SmartOrdering.FaceRecognition;
// using SmartOrdering.Members;
// using Volo.Abp.Identity;
// using IdentityUser = Volo.Abp.Identity.IdentityUser;
//
// namespace SmartOrdering.IdentityServer;
//
// public class FaceIdGrantValidator : IExtensionGrantValidator
// {
//     public string GrantType => "face_id"; // Custom grant type name
//
//     private readonly IdentityUserManager _userManager;
//     private readonly FaceRecognitionManager _faceRecognitionManager;
//     
//     // Inject MemberRepository to get member data
//     private readonly IMemberRepository _memberRepository;
//
//     public FaceIdGrantValidator(
//         IdentityUserManager userManager, 
//         IPasswordHasher<IdentityUser> passwordHasher, 
//         IMemberRepository memberRepository, 
//         FaceRecognitionManager faceRecognitionManager)
//     {
//         _userManager = userManager;
//         _memberRepository = memberRepository;
//         _faceRecognitionManager = faceRecognitionManager;
//     }
//
//     public async Task ValidateAsync(ExtensionGrantValidationContext context)
//     {
//         var faceIdBase64 = context.Request.Raw.Get("face_id");
//         
//         // faceIdBase64 is FaceDescriptor (json) in base64
//
//         if (string.IsNullOrEmpty(faceIdBase64))
//         {
//             context.Result = new GrantValidationResult(TokenRequestErrors.InvalidGrant, "Missing Face ID");
//             return;
//         }
//
//         // Convert base64 to json string
//         var faceIdJson = Encoding.UTF8.GetString(Convert.FromBase64String(faceIdBase64));
//         
//         // trim and remove any whitespace
//         faceIdJson = faceIdJson.Trim();
//         
//         // Deserialize json string to FaceDescriptor
//         var faceDescriptor = FaceDescriptor.FromJson(faceIdJson);
//         
//         // Get face id from stream
//         var memberId = await _faceRecognitionManager.RecognizeFaceAsync(faceDescriptor.ToFloatArray());
//         
//         if(memberId == null)
//         {
//             context.Result = new GrantValidationResult(TokenRequestErrors.InvalidGrant, "Invalid Face ID. Face not found.");
//             return;
//         }
//         
//         // get member by id
//         var member = await _memberRepository.GetAsync(x=>x.Id == memberId.Value);
//         
//         if (member == null || member.UserId == null)
//         {
//             context.Result = new GrantValidationResult(TokenRequestErrors.InvalidGrant, "Invalid Face ID. Member not found.");
//             return;
//         }
//         
//         // get user by member id
//         var user = await _userManager.FindByIdAsync(member.UserId.ToString());
//         
//         if (user != null)
//         {
//             context.Result = new GrantValidationResult(
//                 subject: user.Id.ToString(),
//                 authenticationMethod: "face_id",
//                 claims: new[]
//                 {
//                     new Claim("name", user.Name),
//                     new Claim("email", user.Email),
//                     new Claim("role", "Member")
//                 });
//         }
//         else
//         {
//             context.Result = new GrantValidationResult(TokenRequestErrors.InvalidGrant, "Invalid credentials");
//         }
//     }
// }

