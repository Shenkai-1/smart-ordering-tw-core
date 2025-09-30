using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.LuckyDraws;
using SmartOrdering.Members;
using SmartOrdering.Mobile.Models;
using SmartOrdering.Orders;
using SmartOrdering.Payments;
using SmartOrdering.VirtualAwards;
using SmartOrdering.Wallets;
using Volo.Abp.Application.Dtos;
using PaymentDto = SmartOrdering.Orders.PaymentDto;

namespace SmartOrdering.Mobile.Controllers;

[Authorize]
[ApiController]
[Route("api/profile")]
public class ProfileController : MobileController
{
    private readonly IOrderAppService _orderAppService;
    private readonly IMemberAppService _memberAppService;
    private readonly IWalletAppService _walletAppService;

    public ProfileController(IOrderAppService orderAppService,
        IMemberAppService memberAppService,
        IWalletAppService walletAppService)
    {
        _orderAppService = orderAppService;
        _memberAppService = memberAppService;
        _walletAppService = walletAppService;
    }

    // Get member info
    [HttpGet]
    [Route("info")]
    public async Task<MemberDto?> GetMemberInfoAsync()
    {
        if (!CurrentUser.IsAuthenticated || string.IsNullOrEmpty(CurrentUser.UserName))
        {
            return null;
        }

        var member = await _memberAppService.GetByCodeAsync(CurrentUser.UserName!);
        return member;
    }

    // get e-wallet balance
    [HttpGet]
    [Route("wallet")]
    public async Task<WalletDto?> GetWalletBalanceAsync()
    {
        if (!CurrentUser.IsAuthenticated || string.IsNullOrEmpty(CurrentUser.UserName))
        {
            return null;
        }

        var member = await _memberAppService.GetByCodeAsync(CurrentUser.UserName!);
        if (member == null)
        {
            return null;
        }

        var wallet = await _walletAppService.GetByMemberIdAsync(member.Id);
        return wallet;
    }

    // Get virtual awards
    [HttpGet]
    [Route("virtual-awards")]
    public async Task<PagedResultDto<SerialNumberModel>> GetVirtualAwardsAsync([FromQuery] GetOrderListDto input)
    {
        if (!CurrentUser.IsAuthenticated || string.IsNullOrEmpty(CurrentUser.UserName))
        {
            return new PagedResultDto<SerialNumberModel>();
        }

        var member = await _memberAppService.GetByCodeAsync(CurrentUser.UserName!);
        if (member == null)
        {
            return new PagedResultDto<SerialNumberModel>();
        }

        input.MemberId = member.Id;
        
        var orders = await _orderAppService.GetListAsync(input);

        var awards = new List<SerialNumberModel>();
        var serialNumberAppService = LazyServiceProvider.LazyGetRequiredService<ISerialNumberAppService>();
        foreach (var order in orders.Items)
        {
            if (order.SerialNumberId != null
                && order.SerialNumberId != Guid.Empty
                && !order.SerialNumber.IsNullOrEmpty() &&
                (order.Status == OrderStatus.Paid ||
                 order.Status == OrderStatus.Delivered))
            {
                try
                {
                    var serialNumber = await serialNumberAppService.GetAsync(order.SerialNumberId.Value);
                    awards.Add(new SerialNumberModel
                    {
                        VirtualAward = serialNumber.VirtualAwardId.ToString(),
                        SerialNumber = order.SerialNumber,
                        Status = serialNumber.Status,
                        Date = order.CreationTime
                    });
                }
                catch
                {
                    // ignored
                }
            }
        }


        return new PagedResultDto<SerialNumberModel>
        {
            Items = awards,
            TotalCount = awards.Count
        };
    }
    
    // Get payment history
    [HttpGet]
    [Route("payment-history")]
    public async Task<PagedResultDto<Payments.PaymentDto>> GetPaymentHistoryAsync([FromQuery] GetPaymentListDto input)
    {
        if (!CurrentUser.IsAuthenticated || string.IsNullOrEmpty(CurrentUser.UserName))
        {
            return new PagedResultDto<Payments.PaymentDto>();
        }

        var member = await _memberAppService.GetByCodeAsync(CurrentUser.UserName!);
        if (member == null)
        {
            return new PagedResultDto<Payments.PaymentDto>();
        }

        var paymnetAppService = LazyServiceProvider.LazyGetRequiredService<IPaymentAppService>();
        
        input.MemberId = member.Id;
        
        var payments = await paymnetAppService.GetListAsync(input);
        
        return payments;
    }
    
    // Get transaction history (top up)
    [HttpGet]
    [Route("transaction-history")]
    public async Task<PagedResultDto<WalletTopupDto>> GetTransactionHistoryAsync([FromQuery] GetWalletTopupListDto input)
    {
        if (!CurrentUser.IsAuthenticated || string.IsNullOrEmpty(CurrentUser.UserName))
        {
            return new PagedResultDto<WalletTopupDto>();
        }

        var member = await _memberAppService.GetByCodeAsync(CurrentUser.UserName!);
        if (member == null)
        {
            return new PagedResultDto<WalletTopupDto>();
        }

        var walletTransactionAppService = LazyServiceProvider.LazyGetRequiredService<IWalletTopupAppService>();
        
        input.MemberId = member.Id;
        
        var transactions = await walletTransactionAppService.GetListAsync(input);
        
        return transactions;
    }
    
    
    // Get promotion history
    [HttpGet]
    [Route("promotion-history")]
    public async Task<PagedResultDto<OrderDto>> GetPromotionHistoryAsync([FromQuery] GetOrderListDto input)
    {
        if (!CurrentUser.IsAuthenticated || string.IsNullOrEmpty(CurrentUser.UserName))
        {
            return new PagedResultDto<OrderDto>();
        }

        var member = await _memberAppService.GetByCodeAsync(CurrentUser.UserName!);
        if (member == null)
        {
            return new PagedResultDto<OrderDto>();
        }

        input.MemberId = member.Id;
        input.Sorting = "CreationTime desc";
        
        var orders = await _orderAppService.GetListAsync(input);
        
        return orders;
    }
    
    // Get lucky draw history
    [HttpGet]
    [Route("luckydraw-history")]
    public async Task<PagedResultDto<WinningDrawDto>> GetLuckyDrawHistoryAsync([FromQuery] GetWinningDrawListDto input)
    {
        if (!CurrentUser.IsAuthenticated || string.IsNullOrEmpty(CurrentUser.UserName))
        {
            return new PagedResultDto<WinningDrawDto>();
        }

        var member = await _memberAppService.GetByCodeAsync(CurrentUser.UserName!);
        if (member == null)
        {
            return new PagedResultDto<WinningDrawDto>();
        }

        input.MemberId = member.Id;
        input.Sorting = "CreationTime desc";
        
        var luckyDrawRepository = LazyServiceProvider.LazyGetRequiredService<ILuckyDrawAppService>();
        var luckyDraws = await luckyDrawRepository.GetWinningDrawListAsync(input);
        
        return luckyDraws;
    }
}