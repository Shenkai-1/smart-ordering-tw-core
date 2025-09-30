// using System;
// using System.Threading.Tasks;
// using Microsoft.AspNetCore.Identity;
// using Microsoft.Extensions.DependencyInjection;
// using Microsoft.Extensions.Logging;
// using SmartOrdering.Members;
// using Volo.Abp;
// using Volo.Abp.BackgroundJobs;
// using Volo.Abp.DependencyInjection;
// using Volo.Abp.Identity;
// using Volo.Abp.Uow;
// using IdentityUser = Volo.Abp.Identity.IdentityUser;
//
// namespace SmartOrdering.BackgroundJobs.Users;
//
// /// <summary>
// /// This job is used to create a new user in the system.
// /// </summary>
// public class MemberIdentityUserUpdatingJob : AsyncBackgroundJob<MemberUserUpdatingArgs>, ITransientDependency
// {
//     private readonly IServiceScopeFactory _serviceScopeFactory;
//     private readonly ILogger _logger;
//
//     public MemberIdentityUserUpdatingJob(
//         IServiceScopeFactory serviceScopeFactory,
//         ILogger<MemberIdentityUserUpdatingJob> logger)
//     {
//         _serviceScopeFactory = serviceScopeFactory;
//         _logger = logger;
//     }
//
//     [UnitOfWork]
//     public override async Task ExecuteAsync(MemberUserUpdatingArgs args)
//     {
//         using var scope = _serviceScopeFactory.CreateScope();
//         var userManager = scope.ServiceProvider.GetRequiredService<IdentityUserManager>();
//
//         // get the user by id
//         var user = await userManager.FindByIdAsync(args.Id.ToString());
//
//         if (user == null)
//         {
//             throw new AbpException($"User with Id:{args.Id} not found.");
//         }
//
//         user.SetEmailConfirmed(args.IsEmailVerified);
//
//         // if the phone is different, update it
//         if (!string.IsNullOrEmpty(args.Phone) && args.Phone != user.PhoneNumber)
//         {
//             user.SetPhoneNumber(args.Phone, true);
//         }
//
//         // if the email is different, update it
//         if (args.Email != user.Email)
//         {
//             var existingUser = await userManager.FindByEmailAsync(args.Email);
//             if (existingUser != null)
//             {
//                 throw new AbpException($"User with email:{args.Email} already exists.");
//             }
//
//             await userManager.SetEmailAsync(user, args.Email);
//         }
//
//         // if the username is different, update it
//         if (args.IsActive != user.IsActive)
//         {
//             user.SetIsActive(args.IsActive);
//         }
//
//         // user.Password = args.Password;
//         user.Name = args.Name;
//         user.Surname = args.Surname;
//
//         // This should run once to sync the admin userIds that seeded by IdentityModule and the Keycloak admin
//         if (args.UserName == "admin")
//         {
//             // var adminUser = await userManager.FindByNameAsync("admin");
//             // await userManager.DeleteAsync(adminUser);
//
//             throw new AbpException("Admin user cannot be updated via this job.");
//         }
//
//         // Update the user to the database
//         (await userManager.UpdateAsync(user)).CheckErrors();
//
//         if (!string.IsNullOrEmpty(args.Password))
//         {
//             try
//             {
//                 var memberRepository = scope.ServiceProvider.GetRequiredService<IMemberRepository>();
//                 var member = await memberRepository.GetAsync(x =>
//                     x.UserId == user.Id
//                     && x.Code == args.UserName
//                     && x.Id == args.Id);
//
//                 // get PasswordHasher
//                 var passwordHasher = scope.ServiceProvider
//                     .GetRequiredService<IPasswordHasher<IdentityUser>>();
//                 var passwordHash = passwordHasher.HashPassword(user, args.Password);
//                 member.PasscodeHash = passwordHash;
//
//                 // Update member
//                 await memberRepository.UpdateAsync(member);
//
//                 _logger.LogInformation($"Member with Id:{args.Id} updated with UserId:{user.Id}");
//             }
//             catch (Exception ex)
//             {
//                 _logger.LogError(ex, $"Error updating member with Id:{args.Id} and UserId:{user.Id}");
//             }
//         }
//
//
//         // await CurrentUnitOfWork.SaveChangesAsync();
//
//         _logger.LogInformation($"Handling UserLoggedInEvent... update new user with Id:{args.Id}");
//     }
// }
//
// public class MemberUserUpdatingArgs
// {
//     public Guid Id { get; set; }
//     public string Email { get; set; }
//     public string? Phone { get; set; }
//     public string UserName { get; set; }
//     public bool IsEmailVerified { get; set; }
//     public string Name { get; init; }
//     public string? Surname { get; init; }
//     public string? Password { get; init; }
//     public bool IsActive { get; init; }
//     // public string[] RoleNames { get; init; }
//
//     public MemberUserUpdatingArgs() // For deserialization
//     {
//     }
//
//     public MemberUserUpdatingArgs(Guid id, UpdateMemberDto input)
//     {
//         Id = id;
//         Email = input.Email ?? input.Code + "@smartordering.local";
//         UserName = input.Code;
//         Name = input.Name ?? input.Code;
//         Surname = "";
//         Password = input.Passcode;
//         IsActive = true;
//         // RoleNames = [SmartOrderingConsts.MemberUserRole];
//     }
// }

