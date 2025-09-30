using System;
using System.Text;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.Mobile.Localization;
using SmartOrdering.Tables;
using Volo.Abp.AspNetCore.Mvc.UI.RazorPages;

namespace SmartOrdering.Mobile.Pages;

public abstract class MobilePageModel : AbpPageModel
{
    protected ITableAppService TableAppService => LazyServiceProvider.LazyGetRequiredService<ITableAppService>();

    protected MobilePageModel()
    {
        LocalizationResourceType = typeof(MobileResource);
    }

    [BindProperty] public Guid TableId { get; set; }

    public virtual void OnGet()
    {
        // Get the table id from the query string
        if (Request.Query.ContainsKey("tableId"))
        {
            var tableIdQuery = Request.Query["tableId"];
            if (Guid.TryParse(tableIdQuery, out var tableId))
            {
                TableId = tableId;

                // Save the table id to the session
                HttpContext.Session.SetString("TableId", tableId.ToString());
            }
        }

        // If the table id is not found in the query string, try to get it from the session
        if (TableId == Guid.Empty && HttpContext.Session.TryGetValue("TableId", out var tableIdBytes))
        {
            var tableIdString = Encoding.UTF8.GetString(tableIdBytes);
            if (Guid.TryParse(tableIdString, out var tableId))
            {
                TableId = tableId;
            }
        }

        // If the table id is still not found, redirect to the not found page
        if (TableId == Guid.Empty)
        {
            // Response.Redirect("/NotFound");
        }
        else
        {
            try
            {
                _ = TableAppService.GetAsync(TableId).Result;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                // Response.Redirect("/NotFound");
            }
        }


        // // Check if the user is authenticated
        // if (!CurrentUser.IsAuthenticated)
        // {
        //     Response.Redirect("/Login");
        // }
        // else
        // {
        //     Console.WriteLine($"User is authenticated {CurrentUser.UserName}");
        // }
    }
}