namespace Microsoft.AspNetCore.Authorization;

public class BearerAuthorizeAttribute : AuthorizeAttribute
{
    // Enforce Bearer authentication scheme and dont allow to change
    public new string? AuthenticationSchemes { get; } = null;

    public BearerAuthorizeAttribute()
    {
        base.AuthenticationSchemes = AuthenticationSchemes;
    }

    public BearerAuthorizeAttribute(string policy)
    {
        base.AuthenticationSchemes = AuthenticationSchemes;
        Policy = policy;
    }
}