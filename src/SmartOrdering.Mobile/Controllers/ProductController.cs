using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartOrdering.Products;
using Volo.Abp.Application.Dtos;

namespace SmartOrdering.Mobile.Controllers;

[Authorize]
[ApiController]
[Route("api/product")]
public class ProductController : MobileController
{
    private readonly IProductAppService _productAppService;

    public ProductController(IProductAppService productAppService)
    {
        _productAppService = productAppService;
    }

    [HttpGet]
    [Route("{id}")]
    public async Task<ProductDto?> GetAsync(Guid id)
    {
        try
        {
            var product = await _productAppService.GetAsync(id);
            return product;
        }
        catch (Exception e)
        {
            Console.WriteLine(e);
            // throw;
        }

        return null;
    }

    [HttpGet]
    public Task<PagedResultDto<ProductDto>> GetListAsync([FromQuery] GetProductListDto input)
    {
        return _productAppService.GetListAsync(input);
    }

    [HttpGet]
    [Route("lookup")]
    public async Task<ListResultDto<ProductLookupDto>> GetLookupAsync()
    {
        return await _productAppService.GetLookupAsync();
    }
}