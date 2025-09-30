using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Localization;
using SmartOrdering.Localization;
// using SmartOrdering.BackOffice.Localization;
using Volo.Abp.AspNetCore.Mvc.UI.RazorPages;

// Inject Localization


namespace SmartOrdering.BackOffice.Pages;

[Authorize]
public class IndexModel : AbpPageModel
{
    // inject localization
    private readonly IStringLocalizer<BackOfficeResource> _localizer;

    public IndexModel(IStringLocalizer<BackOfficeResource> localizer)
    {
        _localizer = localizer;
    }

    public void OnGet()
    {
    }

    [BindProperty] public string WelcomeMessage => GetWelcomeMessageByTimeOfDay();

    private string GetWelcomeMessageByTimeOfDay()
    {
        var timeOfDay = TimeOfDayExtensions.GetCurrentTimeOfDay();
        return timeOfDay switch
        {
            TimeOfDay.Morning => _localizer["Good_Morning"],
            TimeOfDay.Afternoon => _localizer["Good_Afternoon"],
            TimeOfDay.Evening or TimeOfDay.Night => _localizer["Good_Evening"],
            // TimeOfDay.Night => _localizer["GoodNight"],
            _ => _localizer["Welcome_Title"]
        };
    }
}

// get morning, afternoon, evening or night
public enum TimeOfDay
{
    Morning = 0,
    Afternoon = 1,
    Evening = 2,
    Night = 3
};

public static class TimeOfDayExtensions
{
    public static TimeOfDay GetCurrentTimeOfDay() => GetTimeOfDay();

    static TimeOfDay GetTimeOfDay() => DateTime.Now.Hour switch
    {
        >= 5 and < 12 => TimeOfDay.Morning,
        >= 12 and < 17 => TimeOfDay.Afternoon,
        >= 17 and < 20 => TimeOfDay.Evening,
        _ => TimeOfDay.Night
    };
}