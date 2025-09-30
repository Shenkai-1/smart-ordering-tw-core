// using IdentityModel.Internal;
// using System;
// using System.Net.Http;
// using System.Threading;
// using System.Threading.Tasks;
// using IdentityModel;
// using IdentityModel.Client;
//
// namespace SmartOrdering.HttpApi.Client.ConsoleTestApp;
//
// public static class HackHttpClientTokenRequestExtensions
// {
//     public static async Task<TokenResponse> RequestPasscodeTokenAsync(this HttpMessageInvoker client, PasscodeTokenRequest request, CancellationToken cancellationToken = default)
//     {
//         var clone = request.Clone();
//
//         clone.Parameters.AddRequired(OidcConstants.TokenRequest.GrantType, OidcConstants.GrantTypes.Password);
//         clone.Parameters.AddRequired("code", request.Code);
//         clone.Parameters.AddOptional("passcode", request.Passcode);
//         clone.Parameters.AddOptional(OidcConstants.TokenRequest.Scope, request.Scope);
//             
//         foreach (var resource in request.Resource)
//         {
//             clone.Parameters.AddRequired(OidcConstants.TokenRequest.Resource, resource, allowDuplicates: true);
//         }
//
//         return await client.RequestTokenAsync(clone, cancellationToken);
//     }
//     
//     public static async Task<TokenResponse> RequestFaceIdTokenAsync(this HttpMessageInvoker client, FaceIdTokenRequest request, CancellationToken cancellationToken = default)
//     {
//         var clone = request.Clone();
//
//         clone.Parameters.AddRequired(OidcConstants.TokenRequest.GrantType, OidcConstants.GrantTypes.Password);
//         clone.Parameters.AddRequired("face_id", request.FaceId);
//         clone.Parameters.AddOptional(OidcConstants.TokenRequest.Scope, request.Scope);
//             
//         foreach (var resource in request.Resource)
//         {
//             clone.Parameters.AddRequired(OidcConstants.TokenRequest.Resource, resource, allowDuplicates: true);
//         }
//
//         return await client.RequestTokenAsync(clone, cancellationToken);
//     }
//     
//     
//     internal static async Task<TokenResponse> RequestTokenAsync(this HttpMessageInvoker client, ProtocolRequest request, CancellationToken cancellationToken = default)
//     {
//         request.Prepare();
//         request.Method = HttpMethod.Post;
//             
//         HttpResponseMessage response;
//         try
//         {
//             response = await client.SendAsync(request, cancellationToken);
//         }
//         catch (OperationCanceledException)
//         {
//             throw;
//         }
//         catch (Exception ex)
//         {
//             return ProtocolResponse.FromException<TokenResponse>(ex);
//         }
//
//         return await ProtocolResponse.FromHttpResponseAsync<TokenResponse>(response);
//     }
// }