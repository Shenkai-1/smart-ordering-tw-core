using System;
using Microsoft.AspNetCore.Mvc;

namespace SmartOrdering.Mobile.Controllers;

public class LazyContentController : Controller
{
    // GET
    public IActionResult Index()
    {
        return View();
    }

    // Get Lucky Draw Modal
    [HttpGet]
    public IActionResult LoadLuckyViewPartial(Guid luckyDrawId)
    {
        return PartialView("LazyContent/_LuckyDrawModal", luckyDrawId);
    }

    // Get Profile Modal
    [HttpGet]
    public IActionResult LoadProfileModal()
    {
        return PartialView("LazyContent/_ProfileModal");
    }
}