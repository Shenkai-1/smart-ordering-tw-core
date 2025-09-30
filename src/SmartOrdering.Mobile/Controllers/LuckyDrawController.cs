using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.LuckyDraws;

namespace SmartOrdering.Mobile.Controllers;

public class LuckyDrawController : MobileController
{
    private readonly ILuckyDrawAppService _luckyDrawAppService;

    public LuckyDrawController(ILuckyDrawAppService luckyDrawAppService)
    {
        _luckyDrawAppService = luckyDrawAppService;
    }

    // Get Async
    [HttpGet]
    [Route("lucky-draw")]
    public async Task<LuckyDrawDto> GetLuckyDraw(Guid id)
    {
        return await _luckyDrawAppService.GetAsync(id);
    }

    // Get active async
    [HttpGet]
    [Route("lucky-draw/active")]
    public async Task<LuckyDrawDto> GetActiveLuckyDraw()
    {
        return await _luckyDrawAppService.GetActiveAsync();
    }

    // Spin the wheel async
    [HttpPost]
    [Route("lucky-draw/spin")]
    public async Task<SpinResultDto> SpinTheWheel(Guid orderId)
    {
        return await _luckyDrawAppService.SpinTheWheelAsync(orderId);
    }
}