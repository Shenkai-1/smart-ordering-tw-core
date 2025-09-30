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
// public class MemberIdentityUserCreationJob : AsyncBackgroundJob<MemberUserCreationArgs>, ITransientDependency
// {
//     private readonly IServiceScopeFactory _serviceScopeFactory;
//     private readonly ILogger _logger;
//
//     public MemberIdentityUserCreationJob(
//         IServiceScopeFactory serviceScopeFactory,
//         ILogger<MemberIdentityUserCreationJob> logger)
//     {
//         _serviceScopeFactory = serviceScopeFactory;
//         _logger = logger;
//     }
//
//     [UnitOfWork]
//     public override async Task ExecuteAsync(MemberUserCreationArgs args)
//     {
//         var user = new IdentityUser(
//             args.Id,
//             args.UserName,
//             args.Email);
//
//         // Check if the email is existing
//         using var scope = _serviceScopeFactory.CreateScope();
//         var userManager = scope.ServiceProvider.GetRequiredService<IdentityUserManager>();
//         var existingUser = await userManager.FindByEmailAsync(args.Email);
//         if (existingUser != null)
//         {
//             throw new AbpException($"User with email:{args.Email} already exists.");
//         }
//
//         user.SetEmailConfirmed(args.IsEmailVerified);
//
//         if (!string.IsNullOrEmpty(args.Phone))
//         {
//             user.SetPhoneNumber(args.Phone, true);
//         }
//
//         // user.Password = args.Password;
//         user.Name = args.Name;
//         user.Surname = args.Surname;
//         user.SetIsActive(args.IsActive);
//
//         // using var scope = _serviceScopeFactory.CreateScope();
//         // var userManager = scope.ServiceProvider.GetRequiredService<IdentityUserManager>();
//
//         // This should run once to sync the admin userIds that seeded by IdentityModule and the Keycloak admin
//         if (args.UserName == "admin")
//         {
//             // var adminUser = await userManager.FindByNameAsync("admin");
//             // await userManager.DeleteAsync(adminUser);
//
//             throw new AbpException("Admin user cannot be created via this job.");
//         }
//
//         (await userManager.CreateAsync(user)).CheckErrors();
//
//         if (args.RoleNames != null)
//         {
//             (await userManager.SetRolesAsync(user, args.RoleNames)).CheckErrors();
//         }
//
//         try
//         {
//             // Update member with userId
//             var memberRepository = scope.ServiceProvider.GetRequiredService<IMemberRepository>();
//             var member = await memberRepository.GetAsync(x => x.Code == args.UserName && x.Id == args.Id);
//             member.UserId = user.Id;
//
//             if (!string.IsNullOrEmpty(args.Password))
//             {
//                 // get PasswordHasher
//                 var passwordHasher = scope.ServiceProvider
//                     .GetRequiredService<IPasswordHasher<IdentityUser>>();
//                 var passwordHash = passwordHasher.HashPassword(user, args.Password);
//                 member.PasscodeHash = passwordHash;
//             }
//
//             // Update member
//             await memberRepository.UpdateAsync(member);
//
//             _logger.LogInformation($"Member with Id:{args.Id} updated with UserId:{user.Id}");
//         }
//         catch (Exception ex)
//         {
//             _logger.LogError(ex, $"Error updating member with Id:{args.Id}");
//             // throw;
//         }
//
//         // await CurrentUnitOfWork.SaveChangesAsync();
//
//         _logger.LogInformation($"Handling UserLoggedInEvent... Created new user with Id:{args.Id}");
//     }
// }
//
// public class MemberUserCreationArgs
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
//     public string[] RoleNames { get; init; }
//
//     public MemberUserCreationArgs() // For deserialization
//     {
//     }
//
//     public MemberUserCreationArgs(Guid id, CreateMemberDto input)
//     {
//         Id = id;
//         Email = input.Email ?? input.Code + "@smartordering.local";
//         UserName = input.Code;
//         Name = input.Name ?? input.Code;
//         Surname = "";
//         Password = input.Passcode;
//         IsActive = true;
//         RoleNames = [SmartOrderingConsts.MemberUserRole];
//     }
// }

