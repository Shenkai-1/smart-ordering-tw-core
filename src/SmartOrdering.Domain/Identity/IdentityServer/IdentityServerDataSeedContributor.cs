using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using IdentityModel;
using IdentityServer4;
using IdentityServer4.Models;
using Microsoft.Extensions.Configuration;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Guids;
using Volo.Abp.IdentityServer.ApiResources;
using Volo.Abp.IdentityServer.ApiScopes;
using Volo.Abp.IdentityServer.Clients;
using Volo.Abp.IdentityServer.IdentityResources;
using Volo.Abp.PermissionManagement;
using Volo.Abp.Uow;
using ApiResource = Volo.Abp.IdentityServer.ApiResources.ApiResource;
using ApiScope = Volo.Abp.IdentityServer.ApiScopes.ApiScope;
using Client = Volo.Abp.IdentityServer.Clients.Client;

namespace SmartOrdering.Identity.IdentityServer
{
    /* Creates initial data that is needed to properly run the application
     * and make client-to-server communication possible.
     */
    public class IdentityServerDataSeedContributor : IDataSeedContributor, ITransientDependency
    {
        private readonly IApiResourceRepository _apiResourceRepository;
        private readonly IClientRepository _clientRepository;
        private readonly IApiScopeRepository _apiScopeRepository;
        private readonly IIdentityResourceDataSeeder _identityResourceDataSeeder;
        private readonly IGuidGenerator _guidGenerator;
        private readonly IPermissionDataSeeder _permissionDataSeeder;
        private readonly IConfiguration _configuration;
        private readonly IPermissionManager _permissionManager;
        private readonly IPermissionDefinitionRecordRepository _permissionDefinitionRecordRepository;

        public IdentityServerDataSeedContributor(
            IClientRepository clientRepository,
            IApiResourceRepository apiResourceRepository,
            IIdentityResourceDataSeeder identityResourceDataSeeder,
            IGuidGenerator guidGenerator,
            IPermissionDataSeeder permissionDataSeeder,
            IConfiguration configuration,
            IApiScopeRepository apiScopeRepository,
            IPermissionManager permissionManager,
            IPermissionDefinitionRecordRepository permissionDefinitionRecordRepository)
        {
            _clientRepository = clientRepository;
            _apiResourceRepository = apiResourceRepository;
            _identityResourceDataSeeder = identityResourceDataSeeder;
            _guidGenerator = guidGenerator;
            _permissionDataSeeder = permissionDataSeeder;
            _configuration = configuration;
            _apiScopeRepository = apiScopeRepository;
            _permissionManager = permissionManager;
            _permissionDefinitionRecordRepository = permissionDefinitionRecordRepository;
        }

        [UnitOfWork]
        public virtual async Task SeedAsync(DataSeedContext context)
        {
            await _identityResourceDataSeeder.CreateStandardResourcesAsync();
            await CreateApiResourcesAsync();
            await CreateApiScopesAsync(); // Ensure the scope is created
            await CreateClientsAsync();
        }

        private async Task CreateApiResourcesAsync()
        {
            var commonApiUserClaims = new[]
            {
                JwtClaimTypes.Id,
                JwtClaimTypes.Audience,
                JwtClaimTypes.Issuer,
                "email",
                "email_verified",
                "name",
                "phone_number",
                "phone_number_verified",
                "role",
                "roles",
            };

            await CreateApiResourceAsync("SmartOdering", commonApiUserClaims);
        }

        private async Task<ApiResource> CreateApiResourceAsync(string name, IEnumerable<string> claims)
        {
            var apiResource = await _apiResourceRepository.FindByNameAsync(name);
            if (apiResource == null)
            {
                apiResource = await _apiResourceRepository.InsertAsync(
                    new ApiResource(
                        _guidGenerator.Create(),
                        name,
                        name + " API"
                    ),
                    autoSave: true
                );
            }

            // Add the claims to the API resource
            foreach (var claim in claims)
            {
                if (apiResource.FindClaim(claim) == null)
                {
                    apiResource.AddUserClaim(claim);
                }
            }

            return await _apiResourceRepository.UpdateAsync(apiResource);
        }

        private async Task CreateClientsAsync()
        {
            // const string commonSecret = "E5Xd4yMqjP5kjWFKrYgySBju6JVfCzMyFp7n2QmMrME=";

            var commonScopes = new[]
            {
                IdentityServerConstants.StandardScopes.OpenId,
                IdentityServerConstants.StandardScopes.Profile,
                "email",
                "role",
                "roles",
                "SmartOrdering"
            };

            // openid profile email phone roles SmartOrdering"

            var configurationSection = _configuration.GetSection("IdentityServer:Clients");

            //Web Client
            var webClientId = configurationSection["SmartOrdering_Web:ClientId"];
            if (!webClientId.IsNullOrWhiteSpace())
            {
                // get secret from configuration
                var secret = configurationSection["SmartOrdering_Web:ClientSecret"];

                var webClientRootUrl = configurationSection["SmartOrdering_Web:RootUrl"]?.EnsureEndsWith('/');
                await CreateClientAsync(
                    name: webClientId,
                    scopes: commonScopes,
                    grantTypes: ["hybrid", "client_credentials"],
                    secret: secret,
                    redirectUri: $"{webClientRootUrl}signin-oidc",
                    postLogoutRedirectUri: $"{webClientRootUrl}signout-callback-oidc"
                    // enablePkce: true,
                    // allowAccessTokensViaBrowser: true
                );
            }

            // Swagger Client
            var swaggerClientId = configurationSection["SmartOrdering_Swagger:ClientId"];
            if (!swaggerClientId.IsNullOrWhiteSpace())
            {
                // get secret from configuration
                var secret = configurationSection["SmartOrdering_Swagger:ClientSecret"];

                var swaggerRootUrl = configurationSection["SmartOrdering_Swagger:RootUrl"]?.TrimEnd('/');
                await CreateClientAsync(
                    name: swaggerClientId,
                    scopes: commonScopes,
                    grantTypes: GrantTypes.Code,
                    secret: secret,
                    redirectUri: $"{swaggerRootUrl}/swagger/oauth2-redirect.html",
                    enablePkce: true,
                    allowAccessTokensViaBrowser: true
                );
            }

            // get all permissions
            var permissions = (await _permissionDefinitionRecordRepository.GetListAsync()).Select(p => p.Name).ToList();

            // Kiosk Client
            var kioskClientId = configurationSection["SmartOrdering_Kiosk:ClientId"];
            if (!kioskClientId.IsNullOrWhiteSpace())
            {
                // get secret from configuration
                var secret = configurationSection["SmartOrdering_Kiosk:ClientSecret"];

                var kioskClient = await CreateClientAsync(
                    kioskClientId,
                    commonScopes,
                    ["client_credentials"],
                    secret: secret,
                    permissions: permissions,
                    redirectUri: "https://oauth.pstmn.io/v1/callback" // Postman callback URL
                );
            }

            // Mobile Client
            var mobileClientId = configurationSection["SmartOrdering_Mobile:ClientId"];
            if (!mobileClientId.IsNullOrWhiteSpace())
            {
                // get secret from configuration
                var secret = configurationSection["SmartOrdering_Mobile:ClientSecret"];

                await CreateClientAsync(
                    mobileClientId,
                    commonScopes,
                    ["client_credentials"],
                    secret: secret,
                    permissions: permissions,
                    redirectUri: "https://oauth.pstmn.io/v1/callback" // Postman callback URL
                );
            }
        }

        private async Task<Client> CreateClientAsync(
            string name,
            IEnumerable<string> scopes,
            IEnumerable<string> grantTypes,
            string? secret,
            string? redirectUri = null,
            string? postLogoutRedirectUri = null,
            IEnumerable<string>? permissions = null,
            bool enablePkce = false, // New parameter for enabling PKCE ,
            bool allowAccessTokensViaBrowser = false
        )
        {
            var client = await _clientRepository.FindByClientIdAsync(name);
            if (client == null)
            {
                client = await _clientRepository.InsertAsync(
                    new Client(
                        _guidGenerator.Create(),
                        name
                    )
                    {
                        ClientName = name,
                        ProtocolType = "oidc",
                        Description = name,
                        AlwaysIncludeUserClaimsInIdToken = true,
                        AllowOfflineAccess = true,
                        AbsoluteRefreshTokenLifetime = 31536000, //365 days
                        AccessTokenLifetime = 31536000, //365 days
                        AuthorizationCodeLifetime = 300,
                        IdentityTokenLifetime = 300,
                        RequireConsent = false,
                        // Enable PKCE if specified
                        RequirePkce = enablePkce,
                        AllowAccessTokensViaBrowser = allowAccessTokensViaBrowser,
                        AlwaysSendClientClaims = true,
                    },
                    autoSave: true
                );
            }

            // Enablle AlwaysSendClientClaims
            client.AlwaysSendClientClaims = true;

            foreach (var scope in scopes)
            {
                if (client.FindScope(scope) == null)
                {
                    client.AddScope(scope);
                }
            }

            foreach (var grantType in grantTypes)
            {
                if (client.FindGrantType(grantType) == null)
                {
                    client.AddGrantType(grantType);
                }
            }

            // hash the secret
            if (!string.IsNullOrEmpty(secret))
            {
                var hashedSecret = secret.Sha256();
                if (client.FindSecret(hashedSecret) == null)
                {
                    client.AddSecret(hashedSecret);
                }
            }

            if (redirectUri != null)
            {
                if (client.FindRedirectUri(redirectUri) == null)
                {
                    client.AddRedirectUri(redirectUri);
                }
            }

            if (postLogoutRedirectUri != null)
            {
                if (client.FindPostLogoutRedirectUri(postLogoutRedirectUri) == null)
                {
                    client.AddPostLogoutRedirectUri(postLogoutRedirectUri);
                }
            }

            if (permissions != null)
            {
                await _permissionDataSeeder.SeedAsync(
                    ClientPermissionValueProvider.ProviderName,
                    name,
                    permissions,
                    null
                );
            }

            client.AllowAccessTokensViaBrowser = allowAccessTokensViaBrowser;
            client.RequirePkce = enablePkce;
            return await _clientRepository.UpdateAsync(client);
        }

        private async Task CreateApiScopesAsync()
        {
            var apiScope = await _apiScopeRepository.FindByNameAsync("SmartOrdering");
            if (apiScope == null)
            {
                apiScope = new ApiScope(Guid.NewGuid(), "SmartOrdering", "SmartOrdering API Scope");

                // Add the claims to the API scope
                apiScope.AddUserClaim(JwtClaimTypes.Name);
                apiScope.AddUserClaim(JwtClaimTypes.Email);
                apiScope.AddUserClaim(JwtClaimTypes.PhoneNumber);
                apiScope.AddUserClaim(JwtClaimTypes.Role);
                apiScope.AddUserClaim(JwtClaimTypes.Audience);

                await _apiScopeRepository.InsertAsync(apiScope, autoSave: true);
            }
            else
            {
                // Check if the claims are added to the API scope
                if (apiScope.FindClaim(JwtClaimTypes.Name) == null)
                {
                    apiScope.AddUserClaim(JwtClaimTypes.Name);
                }

                if (apiScope.FindClaim(JwtClaimTypes.Email) == null)
                {
                    apiScope.AddUserClaim(JwtClaimTypes.Email);
                }

                if (apiScope.FindClaim(JwtClaimTypes.PhoneNumber) == null)
                {
                    apiScope.AddUserClaim(JwtClaimTypes.PhoneNumber);
                }

                if (apiScope.FindClaim(JwtClaimTypes.Role) == null)
                {
                    apiScope.AddUserClaim(JwtClaimTypes.Role);
                }

                if (apiScope.FindClaim(JwtClaimTypes.Audience) == null)
                {
                    apiScope.AddUserClaim(JwtClaimTypes.Audience);
                }
            }
        }
    }
}