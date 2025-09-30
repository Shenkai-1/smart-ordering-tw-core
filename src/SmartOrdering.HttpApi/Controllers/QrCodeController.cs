using System;
using System.IO;
using System.Net;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.Ui;
using Volo.Abp.DependencyInjection;

namespace SmartOrdering.Controllers;

[Dependency(ReplaceServices = true)]
[ExposeServices(typeof(IQrCodeAppService))]
[ApiController]
[Route("api/app/qr-code")]
public class QrCodeController: SmartOrderingController , IQrCodeAppService
{
    private readonly IQrCodeAppService _qrCodeAppService;

    public QrCodeController(IQrCodeAppService qrCodeAppService)
    {
        _qrCodeAppService = qrCodeAppService;
    }

    /// <summary>
    /// Free generate QrCode by string content.
    /// </summary>
    /// <param name="text"></param>
    /// <returns></returns>
    [HttpGet]
    [Route("generate")]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType(typeof(File), (int)HttpStatusCode.OK)]
    public async Task<IActionResult> GetGenerateAsync(string text)
    {
        var qrcode = await _qrCodeAppService.GenerateAsync(text);
        return File(qrcode.Content, "image/png");
    }
    
    // Get Table QrCode
    [HttpGet]
    [Route("table/{tableId}")]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType(typeof(File), (int)HttpStatusCode.OK)]
    public async Task<IActionResult> GetTableAsync(Guid tableId, string? host = null)
    {
        var qrcode = await _qrCodeAppService.GenerateTableAsync(tableId, host);
        return File(qrcode.Content, "image/png");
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

    [ApiExplorerSettings(IgnoreApi = true)]
    public Task<QrCodeDto> GenerateAsync(string content)
    {
        throw new NotImplementedException();
    }

    [ApiExplorerSettings(IgnoreApi = true)]
    public Task<QrCodeDto> GenerateTableAsync(Guid tableId, string? host)
    {
        throw new NotImplementedException();
    }

    [ApiExplorerSettings(IgnoreApi = true)]
    public Task<QrCodeDto> GenerateTopUpAsync(Guid memberId, decimal amount)
    {
        throw new NotImplementedException();
    }

    [ApiExplorerSettings(IgnoreApi = true)]
    public Task<QrCodeDto> GenerateOrderStatusAsync(Guid orderId)
    {
        throw new NotImplementedException();
    }

    [ApiExplorerSettings(IgnoreApi = true)]
    public Task<QrCodeDto> GeneratePromotionAsync(Guid orderId)
    {
        throw new NotImplementedException();
    }

    [ApiExplorerSettings(IgnoreApi = true)]
    public Task<QrCodeDto> GenerateLuckyDrawAsync(Guid orderId)
    {
        throw new NotImplementedException();
    }
}