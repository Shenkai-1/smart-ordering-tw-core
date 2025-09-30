using System;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using SmartOrdering.Members;

namespace SmartOrdering.Mobile.MemberIdentity;

public class MemberUserStore : IUserStore<MemberIdentityUser>, IUserPasswordStore<MemberIdentityUser>
{
    private readonly IMemberAppService _memberAppService;

    public MemberUserStore(IMemberAppService memberAppService)
    {
        _memberAppService = memberAppService;

        // Volo.Abp.Http.Client.DynamicProxying.ApiDescriptionFinder
    }

    public async Task<IdentityResult> CreateAsync(MemberIdentityUser user, CancellationToken cancellationToken)
    {
        if (string.IsNullOrEmpty(user.UserName))
        {
            return IdentityResult.Failed(new IdentityError { Description = "Username is required" });
        }

        // Validate exist by code
        // var existing = await _memberAppService.GetByCodeAsync(user.UserName);
        //
        // if (existing != null)
        // {
        //     return IdentityResult.Failed(new IdentityError { Description = "Username is already taken" });
        // }

        // random phone number
        if (string.IsNullOrEmpty(user.PhoneNumber))
        {
            throw new ArgumentNullException(nameof(user.PhoneNumber));
        }

        try
        {

            // Create new member from user
            var member = new CreateMemberDto()
            {
                Phone = user.PhoneNumber!,
                Passcode = user.Passcode,
                Name = user.Name,
                Gender = user.Gender,
                Email = user.Email,
                Status = Status.Active
            };

            await _memberAppService.CreateAsync(member);

            return IdentityResult.Success;
        }
        catch (Exception e)
        {
            return IdentityResult.Failed(new IdentityError { Description = e.Message });
        }
    }

    public Task<IdentityResult> DeleteAsync(MemberIdentityUser user, CancellationToken cancellationToken)
    {
        _memberAppService.DeleteAsync(user.Id);
        return Task.FromResult(IdentityResult.Success);
    }

    public async Task<MemberIdentityUser?> FindByIdAsync(string userId, CancellationToken cancellationToken)
    {
        if (Guid.TryParse(userId, out Guid id))
        {
            var user = await _memberAppService.GetAsync(id);
            return MemberIdentityUser.GetMemberIdentityUser(user);
        }

        return null;
    }

    public async Task<MemberIdentityUser?> FindByNameAsync(string normalizedUserName,
        CancellationToken cancellationToken)
    {
        var user = await _memberAppService.GetByCodeAsync(normalizedUserName);

        if (user == null)
        {
            return null;
        }

        return MemberIdentityUser.GetMemberIdentityUser(user);
    }

    public Task<string?> GetNormalizedUserNameAsync(MemberIdentityUser user, CancellationToken cancellationToken)
    {
        return Task.FromResult(user.NormalizedUserName);
    }

    public Task<string?> GetPasswordHashAsync(MemberIdentityUser user, CancellationToken cancellationToken)
    {
        return Task.FromResult(user.PasswordHash);
    }

    public Task<string> GetUserIdAsync(MemberIdentityUser user, CancellationToken cancellationToken)
    {
        return Task.FromResult(user.Id.ToString());
    }

    public Task<string?> GetUserNameAsync(MemberIdentityUser user, CancellationToken cancellationToken)
    {
        return Task.FromResult(user.UserName);
    }

    public Task<bool> HasPasswordAsync(MemberIdentityUser user, CancellationToken cancellationToken)
    {
        return Task.FromResult(!string.IsNullOrEmpty(user.PasswordHash));
    }

    public Task SetNormalizedUserNameAsync(MemberIdentityUser user, string? normalizedName,
        CancellationToken cancellationToken)
    {
        user.NormalizedUserName = normalizedName;
        return Task.CompletedTask;
    }

    public Task SetPasswordHashAsync(MemberIdentityUser user, string? passwordHash, CancellationToken cancellationToken)
    {
        user.PasswordHash = passwordHash;
        return Task.CompletedTask;
    }

    public Task SetUserNameAsync(MemberIdentityUser user, string? userName, CancellationToken cancellationToken)
    {
        user.UserName = userName;
        return Task.CompletedTask;
    }

    public Task<IdentityResult> UpdateAsync(MemberIdentityUser user, CancellationToken cancellationToken)
    {
        var member = new UpdateMemberDto()
        {
            // Code = user.UserName!,
            // Phone = user.PhoneNumber!,
            // Email = user.Email,
            // FaceData = 
            Passcode = user.PasswordHash,
            Name = user.UserName,
            // Address =
            // DateOfBirth
            Status = Status.Active
        };

        _memberAppService.UpdateAsync(user.Id, member);

        return Task.FromResult(IdentityResult.Success);
    }

    public void Dispose()
    {
        // No need to dispose anything
    }
}