using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.Members;
using SmartOrdering.Wallets;

namespace SmartOrdering.Mobile.Controllers;

[Authorize]
[ApiController]
[Route("api/wallet")]
public class WalletController : MobileController
{
    private readonly IMemberAppService _memberAppService;
    private readonly IWalletAppService _walletAppService;

    public WalletController(IMemberAppService memberAppService, IWalletAppService walletAppService)
    {
        _memberAppService = memberAppService;
        _walletAppService = walletAppService;
    }

    [HttpGet]
    public async Task<WalletDto?> GetBalanceAsync()
    {
        if (CurrentUser?.Id == null)
        {
            return null;
        }

        try
        {
            var member = await _memberAppService.GetAsync(CurrentUser.Id!.Value);
            var wallet = await _walletAppService.GetByMemberIdAsync(member.Id);
            return wallet;
        }
        catch (Exception e)
        {
            Console.WriteLine(e);
            // throw;
        }

        return null;
    }
}