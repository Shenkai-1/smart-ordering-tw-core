using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Guids;
using Volo.Abp.Identity;
using Volo.Abp.IdentityServer.IdentityResources;
using Volo.Abp.PermissionManagement;
using Volo.Abp.Uow;
using IdentityRole = Volo.Abp.Identity.IdentityRole;

namespace SmartOrdering.Identity.IdentityRoles
{
    /* Creates initial data that is needed to properly run the application
     * and make client-to-server communication possible.
     */
    public class IdentityRoleDataSeedContributor : IDataSeedContributor, ITransientDependency
    {
        protected IIdentityResourceDataSeeder IdentityResourceDataSeeder;
        protected IGuidGenerator GuidGenerator;
        protected IPermissionDataSeeder PermissionDataSeeder;
        protected IConfiguration Configuration;
        protected IIdentityRoleRepository RoleRepository { get; }
        protected IIdentityUserRepository UserRepository { get; }
        protected ILookupNormalizer LookupNormalizer { get; }
        protected IdentityUserManager UserManager { get; }
        protected IdentityRoleManager RoleManager { get; }

        public IdentityRoleDataSeedContributor(
            IIdentityResourceDataSeeder identityResourceDataSeeder,
            IGuidGenerator guidGenerator,
            IPermissionDataSeeder permissionDataSeeder,
            IConfiguration configuration,
            IIdentityRoleRepository roleRepository,
            IIdentityUserRepository userRepository,
            ILookupNormalizer lookupNormalizer,
            IdentityUserManager userManager,
            IdentityRoleManager roleManager)
        {
            IdentityResourceDataSeeder = identityResourceDataSeeder;
            GuidGenerator = guidGenerator;
            PermissionDataSeeder = permissionDataSeeder;
            Configuration = configuration;
            RoleRepository = roleRepository;
            UserRepository = userRepository;
            LookupNormalizer = lookupNormalizer;
            UserManager = userManager;
            RoleManager = roleManager;
        }

        [UnitOfWork]
        public virtual async Task SeedAsync(DataSeedContext context)
        {
            await CreateBuiltInRolesAsync();
        }

        private async Task CreateBuiltInRolesAsync()
        {
            // Ensure admin role is created
            // "admin" role
            const string adminRoleName = "admin";
            var adminRole =
                await RoleRepository.FindByNormalizedNameAsync(LookupNormalizer.NormalizeName(adminRoleName));
            if (adminRole == null)
            {
                adminRole = new IdentityRole(
                    GuidGenerator.Create(),
                    adminRoleName,
                    null
                )
                {
                    IsStatic = true,
                    IsPublic = true
                };

                (await RoleManager.CreateAsync(adminRole)).CheckErrors();
            }


            // "staff" role
            const string staffRoleName = "staff";
            var staffRole =
                await RoleRepository.FindByNormalizedNameAsync(LookupNormalizer.NormalizeName(staffRoleName));
            if (staffRole == null)
            {
                staffRole = new IdentityRole(
                    GuidGenerator.Create(),
                    staffRoleName,
                    null
                )
                {
                    IsStatic = true,
                    IsPublic = true
                };

                (await RoleManager.CreateAsync(staffRole)).CheckErrors();
            }

            // "client" role for mobile app and kiosk app.
            const string clientRoleName = "client";
            var clientRole =
                await RoleRepository.FindByNormalizedNameAsync(LookupNormalizer.NormalizeName(clientRoleName));

            if (clientRole == null)
            {
                clientRole = new IdentityRole(
                    GuidGenerator.Create(),
                    clientRoleName,
                    null
                )
                {
                    IsStatic = true,
                    IsPublic = false
                };

                (await RoleManager.CreateAsync(clientRole)).CheckErrors();
            }


            // Ensure member role is created
            // "member" role
            // const string memberRoleName = SmartOrderingConsts.MemberUserRole;
            // var memberRole =
            //     await RoleRepository.FindByNormalizedNameAsync(LookupNormalizer.NormalizeName(memberRoleName));
            // if (memberRole == null)
            // {
            //     memberRole = new IdentityRole(
            //         GuidGenerator.Create(),
            //         memberRoleName,
            //         null
            //     )
            //     {
            //         IsStatic = true,
            //         IsPublic = true
            //     };
            //
            //     (await RoleManager.CreateAsync(memberRole)).CheckErrors();
            // }
        }
    }
}