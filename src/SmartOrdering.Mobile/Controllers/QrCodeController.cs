using System;
using System.IO;
using System.Net;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.Ui;

namespace SmartOrdering.Mobile.Controllers;

[Authorize]
[ApiController]
[Route("api/qrcode")]
public class QrCodeController : MobileController
{
    private readonly IQrCodeAppService _qrCodeAppService;

    public QrCodeController(IQrCodeAppService qrCodeAppService)
    {
        _qrCodeAppService = qrCodeAppService;
    }

    // Get TopUp QrCode
    [HttpGet]
    [Route("topup/{memberId}/{amount}")]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType(typeof(File), (int)HttpStatusCode.OK)]
    public async Task<IActionResult> GetTopUpAsync(Guid memberId, decimal amount)
    {
        var qrcode = await _qrCodeAppService.GenerateTopUpAsync(memberId, amount);
        return File(qrcode.Content, "image/png");
    }

    // Get Order Status QrCode
    [HttpGet]
    [Route("order/{orderId}")]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType(typeof(File), (int)HttpStatusCode.OK)]
    public async Task<IActionResult> GetOrderStatusAsync(Guid orderId)
    {
        var qrcode = await _qrCodeAppService.GenerateOrderStatusAsync(orderId);
        return File(qrcode.Content, "image/png");
    }

    // Get Promotion QrCode
    [HttpGet]
    [Route("promotion/{orderId}")]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType(typeof(File), (int)HttpStatusCode.OK)]
    public async Task<IActionResult> GetPromotionAsync(Guid orderId)
    {
        var qrcode = await _qrCodeAppService.GeneratePromotionAsync(orderId);
        return File(qrcode.Content, "image/png");
    }

    // Get Lucky Draw QrCode
    [HttpGet]
    [Route("luckydraw/{winningDrawId}")]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType(typeof(File), (int)HttpStatusCode.OK)]
    public async Task<IActionResult> GetLuckyDrawAsync(Guid winningDrawId)
    {
        var qrcode = await _qrCodeAppService.GenerateLuckyDrawAsync(winningDrawId);
        return File(qrcode.Content, "image/png");
    }
}