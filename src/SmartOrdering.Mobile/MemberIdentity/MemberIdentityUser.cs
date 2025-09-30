using System;
using Microsoft.AspNetCore.Identity;
using SmartOrdering.Members;

namespace SmartOrdering.Mobile.MemberIdentity;

public class MemberIdentityUser : IdentityUser<Guid>
{
    // Member Code
    // public string Code { get; set; } = default!;
    
    public string Name { get; set; } = default!;
    public Gender Gender { get; set; }
    public string Passcode { get; set; } = default!; // use for create member

    public static MemberIdentityUser GetMemberIdentityUser(MemberDto member)
    {
        if (member == null)
        {
            throw new ArgumentNullException(nameof(member));
        }

        var user = new MemberIdentityUser
        {
            UserName = member.Code,
            // Email = member.Email,
            PhoneNumber = member.Phone,
            Id = member.Id,
            PasswordHash = member.PasscodeHash,
            // NormalizedEmail = member.Email?.ToUpperInvariant(),
            NormalizedUserName = member.Code.ToUpperInvariant()   ,
            Name = member.Name,
            Gender = member.Gender
        };
        return user;
    }
}