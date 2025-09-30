using Microsoft.AspNetCore.Mvc;
using SmartOrdering.Localization;

namespace SmartOrdering.BackOffice.Pages.Admin.Localization.LocalizationTexts;

/// <summary>
/// PageModel class for the Index page.
/// </summary>
// [Authorize(SmartOrderingPermissions.LocalizationText.Default)]
public class IndexModel : BackOfficePageModel
{
    
    private readonly ILanguageAppService _languageAppService;

    public IndexModel(ILanguageAppService languageAppService)
    {
        _languageAppService = languageAppService;
        Languages = new List<LanguageViewModel>();
    }

    [BindProperty]
    public List<LanguageViewModel> Languages { get; set; }


    public async Task OnGetAsync()
    {
        // Get all languages
        var languages = await _languageAppService.GetListAsync(new GetLanguageListDto()
        {
            MaxResultCount = 1000
        });
        
        Languages = languages.Items?.Count > 0
                ? languages.Items.Select(x => new LanguageViewModel
                {
                    Id = x.Id,
                    Name = x.Name + " (" + x.CultureName + ")"
                }).ToList()
                : []
            ;

    }

    public void OnPost()
    {
        // code here
    }
}

public class LanguageViewModel
{
    public Guid Id { get; set; }
    public string Name { get; set; } = default!;
}