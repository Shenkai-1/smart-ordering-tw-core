using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.Tables;

namespace SmartOrdering.Mobile.Controllers;

[Authorize]
[ApiController]
[Route("api/table")]
public class TableController : MobileController
{
    private readonly ITableAppService _tableAppService;

    public TableController(ITableAppService tableAppService)
    {
        _tableAppService = tableAppService;
    }

    [HttpGet]
    [Route("{id}")]
    public async Task<TableDto?> GetAsync(Guid id)
    {
        try
        {
            var table = await _tableAppService.GetAsync(id);
            return table;
        }
        catch (Exception e)
        {
            Console.WriteLine(e);
            // throw;
        }

        return null;
    }
}