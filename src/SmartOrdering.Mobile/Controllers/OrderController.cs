using System;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.Members;
using SmartOrdering.Orders;
using SmartOrdering.Products;
using SmartOrdering.Tables;
using SmartOrdering.Wallets;

namespace SmartOrdering.Mobile.Controllers;

[Authorize]
[ApiController]
[Route("api/order")]
public class OrderController : MobileController
{
    private readonly IOrderAppService _orderAppService;
    private readonly IMemberAppService _memberAppService;
    private readonly IWalletAppService _walletAppService;
    private readonly ITableAppService _tableAppService;
    private readonly IProductAppService _productAppService;

    public OrderController(IOrderAppService orderAppService, IMemberAppService memberAppService,
        IWalletAppService walletAppService, ITableAppService tableAppService, IProductAppService productAppService)
    {
        _orderAppService = orderAppService;
        _memberAppService = memberAppService;
        _walletAppService = walletAppService;
        _tableAppService = tableAppService;
        _productAppService = productAppService;
    }

    [AllowAnonymous] // for non-member users
    [HttpPost]
    [Route("create")]
    public async Task<OrderResultDto> CreateOrderAsync(CreateOrderV2Dto input)
    {
        if (CurrentUser.IsAuthenticated)
        {
            input.MemberId = CurrentUser.Id;
        }

        if (input.TableId is null || input.TableId == Guid.Empty)
        {
            // try to get TableId from session
            if (HttpContext.Session.TryGetValue("TableId", out var tableIdBytes))
            {
                var tableIdString = Encoding.UTF8.GetString(tableIdBytes);
                if (Guid.TryParse(tableIdString, out var tableId))
                {
                    input.TableId = tableId;
                }
            }
        }

        // var newInput = new CreateOrderV2Dto
        // {
        //     Location = input.Location,
        //     Type = input.Type,
        //     TotalAmount = input.TotalAmount,
        //     Status = input.Status,
        //     MemberId = input.MemberId,
        //     TableId = input.TableId,
        //     Items = input.Items
        // };

        var order = await _orderAppService.CreateAsync(input);
        // var order = await _orderAppService.PostCreateV2Async(newInput);
        var result = new OrderResultDto
        {
            Id = order.Id,
            Number = order.Number,
            Location = order.Location,
            Type = order.Type,
            TotalAmount = order.TotalAmount,
            Status = order.Status,
            MemberId = order.MemberId,
            TableId = order.TableId,
            Note = order.Note,
            // Member = null,
            // Table = null,
            // Items = null,
            PromotionId = order.PromotionId,
            PromotionProductId = order.PromotionProductId,
            PromotionProductName = order.PromotionProductName,
            VirtualAwardId = order.VirtualAwardId,
            SerialNumberId = order.SerialNumberId,
            SerialNumber = order.SerialNumber,
            // WalletBalance = null,
            // Payment = null,
            Items = order.Items,
            LuckyDrawId = order.LuckyDrawId
        };

        if (order.MemberId.HasValue && order.MemberId != Guid.Empty)
        {
            var member = await _memberAppService.GetAsync(order.MemberId.Value);
            result.Member = new OrderMemberDto
            {
                Id = member.Id,
                Code = member.Code,
                Name = member.Code
            };

            // get wallet balance
            var wallet = await _walletAppService.GetByMemberIdAsync(member.Id);
            result.WalletBalance = wallet?.Balance ?? 0;
        }

        if (order.TableId.HasValue && order.TableId != Guid.Empty)
        {
            var table = await _tableAppService.GetAsync(order.TableId.Value);
            result.Table = new OrderTableDto
            {
                Id = table.Id,
                Code = table.Code
            };
        }

        // Pro

        // Payment

        return result;
    }

    [HttpGet]
    [Route("get")]
    public async Task<OrderDto> GetOrderAsync(Guid id)
    {
        return await _orderAppService.GetAsync(id);
    }
}