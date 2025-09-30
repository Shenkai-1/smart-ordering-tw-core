using Microsoft.AspNetCore.Authorization;
using SmartOrdering.Permissions;

namespace SmartOrdering.BackOffice.Pages.TableManagement;

/// <summary>
/// PageModel class for the Index page.
/// </summary>
[Authorize(SmartOrderingPermissions.Table.Default)]
public class IndexModel : BackOfficePageModel
{
    public void OnGet()
    {
        // code here
    }

    public void OnPost()
    {
        // code here
    }
}