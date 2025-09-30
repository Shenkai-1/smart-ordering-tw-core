// using System;
// using System.Threading.Tasks;
// using Microsoft.AspNetCore.Identity;
// using Microsoft.Extensions.DependencyInjection;
// using Microsoft.Extensions.Logging;
// using Volo.Abp.BackgroundJobs;
// using Volo.Abp.DependencyInjection;
// using Volo.Abp.Identity;
// using Volo.Abp.Uow;
//
// namespace SmartOrdering.BackgroundJobs.Users;
//
// /// <summary>
// /// This job is used to create a new user in the system.
// /// </summary>
// public class MemberIdentityUserDeletionJob : AsyncBackgroundJob<MemberUserDeletionArgs>, ITransientDependency
// {
//     private readonly IServiceScopeFactory _serviceScopeFactory;
//     private readonly ILogger _logger;
//
//     public MemberIdentityUserDeletionJob(
//         IServiceScopeFactory serviceScopeFactory,
//         ILogger<MemberIdentityUserDeletionJob> logger)
//     {
//         _serviceScopeFactory = serviceScopeFactory;
//         _logger = logger;
//     }
//
//     [UnitOfWork]
//     public override async Task ExecuteAsync(MemberUserDeletionArgs args)
//     {
//         using var scope = _serviceScopeFactory.CreateScope();
//         var userManager = scope.ServiceProvider.GetRequiredService<IdentityUserManager>();
//
//         // get the user by id
//         var user = await userManager.FindByIdAsync(args.Id.ToString());
//
//         if (user == null)
//         {
//             // throw new AbpException($"User with Id:{args.Id} not found.");
//             _logger.LogWarning($"User with Id:{args.Id} not found.");
//
//             return;
//         }
//
//         // Update the user to the database
//         (await userManager.DeleteAsync(user)).CheckErrors();
//
//         // await CurrentUnitOfWork.SaveChangesAsync();
//
//         _logger.LogInformation($"Handling UserLoggedInEvent... Delete new user with Id:{args.Id}");
//     }
// }
//
// public class MemberUserDeletionArgs
// {
//     public Guid Id { get; set; }
//
//     public MemberUserDeletionArgs() // For deserialization
//     {
//     }
//
//     public MemberUserDeletionArgs(Guid id)
//     {
//         Id = id;
//         // RoleNames = [SmartOrderingConsts.MemberUserRole];
//     }
// }

