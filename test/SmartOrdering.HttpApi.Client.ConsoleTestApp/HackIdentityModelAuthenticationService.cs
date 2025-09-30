// using System;
// using System.Linq;
// using System.Net.Http;
// using System.Net.Http.Headers;
// using System.Threading.Tasks;
// using IdentityModel;
// using IdentityModel.Client;
// using JetBrains.Annotations;
// using Microsoft.Extensions.Caching.Distributed;
// using Microsoft.Extensions.Logging;
// using Microsoft.Extensions.Logging.Abstractions;
// using Microsoft.Extensions.Options;
// using Volo.Abp;
// using Volo.Abp.Caching;
// using Volo.Abp.DependencyInjection;
// using Volo.Abp.IdentityModel;
// using Volo.Abp.MultiTenancy;
// using Volo.Abp.Threading;
//
// namespace SmartOrdering.HttpApi.Client.ConsoleTestApp;
//
// [Dependency(ReplaceServices = true)]
// public class HackIdentityModelAuthenticationService : IdentityModelAuthenticationService, ITransientDependency
// {
//     public HackIdentityModelAuthenticationService(
//         IOptions<AbpIdentityClientOptions> options,
//         ICancellationTokenProvider cancellationTokenProvider,
//         IHttpClientFactory httpClientFactory,
//         ICurrentTenant currentTenant,
//         IOptions<IdentityModelHttpRequestMessageOptions> identityModelHttpRequestMessageOptions,
//         IDistributedCache<IdentityModelTokenCacheItem> tokenCache,
//         IDistributedCache<IdentityModelDiscoveryDocumentCacheItem> discoveryDocumentCache,
//         IAbpHostEnvironment abpHostEnvironment) : base(options, cancellationTokenProvider, httpClientFactory, currentTenant, identityModelHttpRequestMessageOptions, tokenCache, discoveryDocumentCache, abpHostEnvironment)
//     {
//         Logger = NullLogger<HackIdentityModelAuthenticationService>.Instance;
//     }
//
//     public new async Task<bool> TryAuthenticateAsync(
//         [NotNull] HttpClient client,
//         string? identityClientName = null)
//     {
//         var accessToken = await GetAccessTokenOrNullAsync(identityClientName);
//         if (accessToken == null)
//         {
//             return false;
//         }
//
//         SetAccessToken(client, accessToken);
//         return true;
//     }
//
//     protected override async Task<string?> GetAccessTokenOrNullAsync(string? identityClientName)
//     {
//         var configuration = ClientOptions.GetClientConfiguration(CurrentTenant, identityClientName);
//         if (configuration == null)
//         {
//             Logger.LogWarning($"Could not find {nameof(IdentityClientConfiguration)} for {identityClientName}. Either define a configuration for {identityClientName} or set a default configuration.");
//             return null;
//         }
//
//         return await GetAccessTokenAsync(configuration);
//     }
//
//     public async Task<string> GetAccessTokenAsync(IdentityClientConfiguration configuration, params string[]? customParameters)
//     {
//         var cacheKey = CalculateTokenCacheKey(configuration, customParameters);
//         var tokenCacheItem = await TokenCache.GetAsync(cacheKey);
//         if (tokenCacheItem == null)
//         {
//             var tokenResponse = await GetTokenResponse(configuration, customParameters);
//
//             if (tokenResponse.IsError)
//             {
//                 if (tokenResponse.ErrorDescription != null)
//                 {
//                     throw new AbpException($"Could not get token from the OpenId Connect server! ErrorType: {tokenResponse.ErrorType}. " +
//                                            $"Error: {tokenResponse.Error}. ErrorDescription: {tokenResponse.ErrorDescription}. HttpStatusCode: {tokenResponse.HttpStatusCode}");
//                 }
//
//                 var rawError = tokenResponse.Raw!;
//                 var withoutInnerException = rawError.Split(new string[] { "<eof/>" }, StringSplitOptions.RemoveEmptyEntries);
//                 throw new AbpException(withoutInnerException[0]);
//             }
//
//             tokenCacheItem = new IdentityModelTokenCacheItem(tokenResponse.AccessToken!);
//             await TokenCache.SetAsync(cacheKey, tokenCacheItem, new DistributedCacheEntryOptions
//             {
//                 AbsoluteExpirationRelativeToNow = AbpHostEnvironment.IsDevelopment()
//                     ? TimeSpan.FromSeconds(5)
//                     : TimeSpan.FromSeconds(configuration.CacheAbsoluteExpiration)
//             });
//         }
//
//         return tokenCacheItem.AccessToken;
//     }
//
//     protected virtual void SetAccessToken(HttpClient client, string accessToken)
//     {
//         //TODO: "Bearer" should be configurable
//         client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
//     }
//
//     protected virtual async Task<IdentityModelDiscoveryDocumentCacheItem> GetDiscoveryResponse(IdentityClientConfiguration configuration)
//     {
//         var tokenEndpointUrlCacheKey = CalculateDiscoveryDocumentCacheKey(configuration);
//         var discoveryDocumentCacheItem = await DiscoveryDocumentCache.GetAsync(tokenEndpointUrlCacheKey);
//         if (discoveryDocumentCacheItem == null)
//         {
//             DiscoveryDocumentResponse discoveryResponse;
//             using (var httpClient = HttpClientFactory.CreateClient(HttpClientName))
//             {
//                 var request = new DiscoveryDocumentRequest
//                 {
//                     Address = configuration.Authority,
//                     Policy =
//                     {
//                         RequireHttps = configuration.RequireHttps,
//                         ValidateIssuerName = configuration.ValidateIssuerName,
//                         ValidateEndpoints = configuration.ValidateEndpoints
//                     }
//                 };
//                 IdentityModelHttpRequestMessageOptions.ConfigureHttpRequestMessage?.Invoke(request);
//                 discoveryResponse = await httpClient.GetDiscoveryDocumentAsync(request);
//             }
//
//             if (discoveryResponse.IsError)
//             {
//                 throw new AbpException($"Could not retrieve the OpenId Connect discovery document! " +
//                                        $"ErrorType: {discoveryResponse.ErrorType}. Error: {discoveryResponse.Error}");
//             }
//
//             discoveryDocumentCacheItem = new IdentityModelDiscoveryDocumentCacheItem(discoveryResponse.TokenEndpoint!, discoveryResponse.DeviceAuthorizationEndpoint!);
//             await DiscoveryDocumentCache.SetAsync(tokenEndpointUrlCacheKey, discoveryDocumentCacheItem,
//                 new DistributedCacheEntryOptions
//                 {
//                     AbsoluteExpirationRelativeToNow = AbpHostEnvironment.IsDevelopment()
//                         ? TimeSpan.FromSeconds(5)
//                         : TimeSpan.FromSeconds(configuration.CacheAbsoluteExpiration)
//                 });
//         }
//
//         return discoveryDocumentCacheItem;
//     }
//
//     protected virtual async Task<TokenResponse> GetTokenResponse(IdentityClientConfiguration configuration, params string[]? customParameters)
//     {
//         using (var httpClient = HttpClientFactory.CreateClient(HttpClientName))
//         {
//             AddHeaders(httpClient);
//
//             switch (configuration.GrantType)
//             {
//                 case OidcConstants.GrantTypes.ClientCredentials:
//                     return await httpClient.RequestClientCredentialsTokenAsync(
//                         await CreateClientCredentialsTokenRequestAsync(configuration),
//                         CancellationTokenProvider.Token
//                     );
//                 case OidcConstants.GrantTypes.Password:
//                     return await httpClient.RequestPasswordTokenAsync(
//                         await CreatePasswordTokenRequestAsync(configuration),
//                         CancellationTokenProvider.Token
//                     );
//
//                 case OidcConstants.GrantTypes.DeviceCode:
//                     return await RequestDeviceAuthorizationAsync(httpClient, configuration);
//
//                 case "passcode":
//                     var request = await httpClient.RequestPasscodeTokenAsync(
//                         await CreatePasscodeTokenRequestAsync(configuration, customParameters[0], customParameters[1]),
//                         CancellationTokenProvider.Token
//                     );
//                     return request;
//                 case "face_id":
//                     var faceIdRequest = await httpClient.RequestFaceIdTokenAsync(
//                         await CreateFaceIdTokenRequestAsync(configuration, customParameters[0]),
//                         CancellationTokenProvider.Token
//                     );
//                     return faceIdRequest;
//                 
//                 default:
//                     throw new AbpException("Grant type was not implemented: " + configuration.GrantType);
//             }
//         }
//     }
//
//     protected virtual async Task<PasswordTokenRequest> CreatePasswordTokenRequestAsync(IdentityClientConfiguration configuration)
//     {
//         var discoveryResponse = await GetDiscoveryResponse(configuration);
//         var request = new PasswordTokenRequest
//         {
//             Address = discoveryResponse.TokenEndpoint,
//             Scope = configuration.Scope,
//             ClientId = configuration.ClientId,
//             ClientSecret = configuration.ClientSecret,
//             UserName = configuration.UserName!,
//             Password = configuration.UserPassword
//         };
//
//         IdentityModelHttpRequestMessageOptions.ConfigureHttpRequestMessage?.Invoke(request);
//
//         await AddParametersToRequestAsync(configuration, request);
//
//         return request;
//     }
//
//     protected virtual async Task<ClientCredentialsTokenRequest> CreateClientCredentialsTokenRequestAsync(IdentityClientConfiguration configuration)
//     {
//         var discoveryResponse = await GetDiscoveryResponse(configuration);
//         var request = new ClientCredentialsTokenRequest
//         {
//             Address = discoveryResponse.TokenEndpoint,
//             Scope = configuration.Scope,
//             ClientId = configuration.ClientId,
//             ClientSecret = configuration.ClientSecret
//         };
//         IdentityModelHttpRequestMessageOptions.ConfigureHttpRequestMessage?.Invoke(request);
//
//         await AddParametersToRequestAsync(configuration, request);
//
//         return request;
//     }
//
//     protected virtual async Task<TokenResponse> RequestDeviceAuthorizationAsync(HttpClient httpClient, IdentityClientConfiguration configuration)
//     {
//         var discoveryResponse = await GetDiscoveryResponse(configuration);
//         var request = new DeviceAuthorizationRequest()
//         {
//             Address = discoveryResponse.DeviceAuthorizationEndpoint,
//             Scope = configuration.Scope,
//             ClientId = configuration.ClientId,
//             ClientSecret = configuration.ClientSecret,
//         };
//
//         IdentityModelHttpRequestMessageOptions.ConfigureHttpRequestMessage?.Invoke(request);
//
//         await AddParametersToRequestAsync(configuration, request);
//
//         var response = await httpClient.RequestDeviceAuthorizationAsync(request);
//         if (response.IsError)
//         {
//             throw new AbpException(response.ErrorDescription);
//         }
//
//         Logger.LogInformation($"Open your browser, go to: \"{response.VerificationUri}\"");
//         Logger.LogInformation($"and enter the following one-time code:");
//         Logger.LogInformation(response.UserCode);
//
//         for (var i = 0; i < ((response.ExpiresIn ?? 300) / response.Interval + 1); i++)
//         {
//             await Task.Delay(response.Interval * 1000);
//
//             var tokenResponse = await httpClient.RequestDeviceTokenAsync(new DeviceTokenRequest
//             {
//                 Address = discoveryResponse.TokenEndpoint,
//                 ClientId = configuration.ClientId,
//                 ClientSecret = configuration.ClientSecret,
//                 DeviceCode = response.DeviceCode!
//             });
//
//             if (tokenResponse.IsError)
//             {
//                 switch (tokenResponse.Error)
//                 {
//                     case "slow_down":
//                     case "authorization_pending":
//                         break;
//
//                     case "expired_token":
//                         throw new AbpException("This 'device_code' has expired. (expired_token)");
//
//                     case "access_denied":
//                         throw new AbpException("User denies the request(access_denied)");
//                 }
//             }
//
//             if (!tokenResponse.IsError)
//             {
//                 return tokenResponse;
//             }
//         }
//
//         throw new AbpException("Timeout!");
//     }
//     
//     protected virtual async Task<PasswordTokenRequest> CreatePasscodeTokenRequestAsync(IdentityClientConfiguration configuration)
//     {
//         var discoveryResponse = await GetDiscoveryResponse(configuration);
//         var request = new PasswordTokenRequest
//         {
//             Address = discoveryResponse.TokenEndpoint,
//             Scope = configuration.Scope,
//             ClientId = configuration.ClientId,
//             ClientSecret = configuration.ClientSecret,
//             UserName = configuration.UserName!,
//             Password = configuration.UserPassword
//         };
//
//         IdentityModelHttpRequestMessageOptions.ConfigureHttpRequestMessage?.Invoke(request);
//
//         await AddParametersToRequestAsync(configuration, request);
//
//         return request;
//     }
//
//     protected virtual async Task<PasswordTokenRequest> CreateFaceIdTokenRequestAsync(IdentityClientConfiguration configuration)
//     {
//         var discoveryResponse = await GetDiscoveryResponse(configuration);
//         var request = new PasswordTokenRequest
//         {
//             Address = discoveryResponse.TokenEndpoint,
//             Scope = configuration.Scope,
//             ClientId = configuration.ClientId,
//             ClientSecret = configuration.ClientSecret,
//             UserName = configuration.UserName!,
//             Password = configuration.UserPassword
//         };
//
//         IdentityModelHttpRequestMessageOptions.ConfigureHttpRequestMessage?.Invoke(request);
//
//         await AddParametersToRequestAsync(configuration, request);
//
//         return request;
//     }
//
//     protected virtual Task AddParametersToRequestAsync(IdentityClientConfiguration configuration, ProtocolRequest request)
//     {
//         foreach (var pair in configuration.Where(p => p.Key.StartsWith("[o]", StringComparison.OrdinalIgnoreCase)))
//         {
//             request.Parameters.Add(pair.Key, pair.Value!);
//         }
//
//         return Task.CompletedTask;
//     }
//
//     protected virtual void AddHeaders(HttpClient client)
//     {
//         //tenantId
//         if (CurrentTenant.Id.HasValue)
//         {
//             //TODO: Use AbpAspNetCoreMultiTenancyOptions to get the key
//             client.DefaultRequestHeaders.Add(TenantResolverConsts.DefaultTenantKey, CurrentTenant.Id.Value.ToString());
//         }
//     }
//
//     protected virtual string CalculateDiscoveryDocumentCacheKey(IdentityClientConfiguration configuration)
//     {
//         return IdentityModelDiscoveryDocumentCacheItem.CalculateCacheKey(configuration);
//     }
//
//     protected virtual string CalculateTokenCacheKey(IdentityClientConfiguration configuration, params string[] customParameters)
//     {
//         return CalculateCacheKey(configuration, customParameters);
//     }
//     
//     public static string CalculateCacheKey(IdentityClientConfiguration configuration, params string[] customParameters)
//     {
//         var parameters = configuration.Select(x => x.Key + ":" + x.Value).ToList();
//         if (customParameters != null)
//         {
//             // if grant type is passcode
//             if (customParameters.Length == 2)
//             {
//                 parameters.Add("code:" + customParameters[0]);
//                 parameters.Add("passcode:" + customParameters[1]);
//             }
//             
//             // if grant type is face_id
//             if (customParameters.Length == 1)
//             {
//                 parameters.Add("face_id:" + customParameters[0]);
//             }
//         }
//         return string.Join(",", configuration.Select(x => x.Key + ":" + x.Value)).ToSha256();
//     }
// }