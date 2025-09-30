// Loc Troi Group - BIT - Development Team
// @Solution: Farmerp - @Project: Farmerp.Host
// @Filename: HostingExtension.cs
// @Author: lxmanh - Le Xuan Manh
// @Created: 2023-12-04 10:18
// @Modified: 2023-12-04 10:18

namespace Microsoft.Extensions.Hosting;

public static class HostingExtensions
{
    public static readonly bool InDocker = Environment.GetEnvironmentVariable("DOTNET_RUNNING_IN_CONTAINER") == "true";

    public static readonly bool InKubernetes =
        InDocker; //&& Environment.GetEnvironmentVariable("DOTNET_RUNNING_IN_KUBERNETES") == "true";

    public static readonly bool InDaprSupported =
        InDocker || InKubernetes;

    public static bool IsDocker(this IHostEnvironment hostEnvironment)
    {
        // ThrowHelper.ThrowIfNull(hostEnvironment);

        if (hostEnvironment == null)
        {
            throw new ArgumentNullException(nameof(hostEnvironment));
        }

        return InDocker;
    }
}