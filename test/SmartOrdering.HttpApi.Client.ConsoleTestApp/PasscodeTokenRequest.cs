// using System.Collections.Generic;
// using IdentityModel.Client;
//
// namespace SmartOrdering.HttpApi.Client.ConsoleTestApp;
//
// public class PasscodeTokenRequest  : TokenRequest
// {
//     /// <summary>
//     /// Gets or sets the member code.
//     /// </summary>
//     /// <value>
//     /// The name of the user.
//     /// </value>
//     public string Code { get; set; } = default!;
//
//     /// <summary>
//     /// Gets or sets the password.
//     /// </summary>
//     /// <value>
//     /// The password.
//     /// </value>
//     public string? Passcode { get; set; }
//
//     /// <summary>
//     /// Space separated list of the requested scopes
//     /// </summary>
//     /// <value>
//     /// The scope.
//     /// </value>
//     public string? Scope { get; set; }
//
//     /// <summary>
//     /// List of requested resources
//     /// </summary>
//     /// <value>
//     /// The scope.
//     /// </value>
//     public ICollection<string> Resource { get; set; } = new HashSet<string>();
// }