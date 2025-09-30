using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc.ViewComponents;
using Microsoft.Extensions.Configuration;
using SmartOrdering.Categories;
using Volo.Abp.AspNetCore.Mvc;

namespace SmartOrdering.Mobile.Components.CategoryList;

public class CategoryListViewComponent : AbpViewComponent
{
    protected ICategoryAppService CategoryAppService;
    private readonly IConfiguration _configuration;

    public CategoryListViewComponent(
        ICategoryAppService categoryAppService,
        IConfiguration configuration)
    {
        CategoryAppService = categoryAppService;
        _configuration = configuration;
    }

    public virtual async Task<ViewViewComponentResult> InvokeAsync()
    {
        var remoteServiceBaseUrl = _configuration["RemoteServices:Default:BaseUrl"]?.RemovePostFix("/");


        var categories = await CategoryAppService.GetListAsync(new GetCategoryListDto()
        {
            MaxResultCount = 10
        });

        var model = new List<CategoryItemViewModel>();
        foreach (var category in categories.Items)
        {
            if (category.ImageUrl == null)
            {
                category.ImageUrl = "/images/misc/no-image-64.png";
            }
            else
            {
                category.ImageUrl = $"{remoteServiceBaseUrl}{category.ImageUrl}";
            }

            model.Add(new CategoryItemViewModel()
            {
                Id = category.Id,
                Name = category.Name,
                // Description = category.Description,
                ImageUrl = category.ImageUrl
            });
        }

        return View("/Components/CategoryList/Default.cshtml", model);
    }
}

public class CategoryItemViewModel
{
    public Guid Id { get; set; }
    public string Name { get; set; } = default!;
    public string? Description { get; set; }
    public string? ImageUrl { get; set; }
}