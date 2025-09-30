using System.Collections.Generic;
using System.IO;
using System.Threading.Tasks;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using SmartOrdering.Dtos;
using SmartOrdering.Entities;
using SmartOrdering.Files;
using SmartOrdering.Localization;
using Volo.Abp.Application.Services;
using Volo.Abp.BlobStoring;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Domain.Repositories;

namespace SmartOrdering;

/* Inherit your application services from this class.
 */
#pragma warning disable CS0693 // Type parameter has the same name as the type parameter from outer type
public abstract class CrudAppService<IBaseEntity, TEntityDto, TKey, TGetListInput, TCreateInput, TUpdateInput>
#pragma warning restore CS0693 // Type parameter has the same name as the type parameter from outer type
    : CrudAppService<IBaseEntity, TEntityDto, TEntityDto, TKey, TGetListInput, TCreateInput, TUpdateInput>
    where IBaseEntity : class, IEntity<TKey>
{
    private readonly string _imageCacheDirectory = ".cache/images";
    
    // Declare some DI services get from ServiceProvider by Lazy loading
    protected FileBlobOptions FileBlobOptions =>
        LazyServiceProvider.LazyGetRequiredService<IOptions<FileBlobOptions>>().Value;

    protected IBlobContainer BlobContainer => LazyServiceProvider.GetRequiredService<IBlobContainer>();

    protected CrudAppService(IRepository<IBaseEntity, TKey> repository)
        : base(repository)
    {
        LocalizationResource = typeof(SmartOrderingResource);
    }

    // Create method allow Map to output dto with ImageUrl
    protected override async Task<TEntityDto> MapToGetOutputDtoAsync(IBaseEntity entity)
    {
        var dto = await base.MapToGetOutputDtoAsync(entity);
        MapCuncurrentStampToDto(entity, dto);
        MapImageToImageUrl(entity, dto);
        return dto;
    }

    // Override all remains map methods to include ImageUrl
    protected override TEntityDto MapToGetOutputDto(IBaseEntity entity)
    {
        var dto = base.MapToGetOutputDto(entity);
        MapCuncurrentStampToDto(entity, dto);
        MapImageToImageUrl(entity, dto);
        return dto;
    }

    protected override Task<TEntityDto> MapToGetListOutputDtoAsync(IBaseEntity entity)
    {
        return MapToGetOutputDtoAsync(entity);
    }

    protected override async Task<List<TEntityDto>> MapToGetListOutputDtosAsync(List<IBaseEntity> entities)
    {
        var dtos = new List<TEntityDto>();

        foreach (var entity in entities)
        {
            dtos.Add(await MapToGetOutputDtoAsync(entity));
        }

        return dtos;
    }

    protected override TEntityDto MapToGetListOutputDto(IBaseEntity entity)
    {
        return MapToGetOutputDto(entity);
    }

    protected Task<TAnyOutputEntityDto> MapToAnyGetOutputDtoAsync<TAnyOutputEntityDto>(IBaseEntity entity)
    {
        return Task.FromResult(MapToAnyGetOutputDto<TAnyOutputEntityDto>(entity));
    }

    // Override all remains map methods to include ImageUrl
    protected TAnyOutputEntityDto MapToAnyGetOutputDto<TAnyOutputEntityDto>(IBaseEntity entity)
    {
        var dto = ObjectMapper.Map<IBaseEntity, TAnyOutputEntityDto>(entity);
        MapCuncurrentStampToDto(entity, dto);
        MapImageToImageUrl(entity, dto);
        return dto;
    }

    protected Task<TAnyOutputEntityDto> MapToAnyGetListOutputDtoAsync<TAnyOutputEntityDto>(IBaseEntity entity)
    {
        return MapToAnyGetOutputDtoAsync<TAnyOutputEntityDto>(entity);
    }

    protected TAnyOutputEntityDto MapToAnyGetListOutputDto<TAnyOutputEntityDto>(IBaseEntity entity)
    {
        return MapToAnyGetOutputDto<TAnyOutputEntityDto>(entity);
    }

    protected List<TAnyOutputEntityDto> MapToAnyGetListOutputDtos<TAnyOutputEntityDto>(List<IBaseEntity> entities)
    {
        var dtos = new List<TAnyOutputEntityDto>();

        foreach (var entity in entities)
        {
            dtos.Add(MapToAnyGetOutputDto<TAnyOutputEntityDto>(entity));
        }

        return dtos;
    }

    protected Task<List<TAnyOutputEntityDto>> MapToAnyGetListOutputDtosAsync<TAnyOutputEntityDto>(
        List<IBaseEntity> entities)
    {
        return Task.FromResult(MapToAnyGetListOutputDtos<TAnyOutputEntityDto>(entities));
    }

    protected async Task MapFromUploadedImageToEntityAsync(object input, IBaseEntity entity)
    {
        await MapUploadedImageToEntityAsync(input, entity);
    }

    #region Private methods

    private async Task MapUploadedImageToEntityAsync(object? input, IBaseEntity entity)
    {
        if (input == null)
        {
            return;
        }

        // Default image mapping
        if (entity is IHasImage hasImage && input is IHasImageInput hasImageInput)
        {
            if (hasImageInput.ImageFile != null)
            {
                await using var stream = hasImageInput.ImageFile.OpenReadStream();
                var bytes = await stream.GetAllBytesAsync();

                var blobName = (typeof(IBaseEntity).Name + "." + entity.Id).ToLower();
                var extension = Path.GetExtension(hasImageInput.ImageFile.FileName);
                blobName += extension;
                
                await BlobContainer.SaveAsync(blobName, bytes, overrideExisting: true);
                hasImage.Image = blobName;
                
                // clear old image
                if(hasImage.Image != null)
                {
                    var cacheFilePath = Path.Combine(_imageCacheDirectory, hasImage.Image);
                    if (System.IO.File.Exists(cacheFilePath))
                    {
                        System.IO.File.Delete(cacheFilePath);
                    }
                }
            }
        }

        // Banner image mapping
        if (entity is IHasBannerImage hasBannerImage && input is IHasBannerImageInput hasBannerImageInput)
        {
            if (hasBannerImageInput.KioskBannerImageFile != null)
            {
                await using var stream = hasBannerImageInput.KioskBannerImageFile.OpenReadStream();
                var bytes = await stream.GetAllBytesAsync();

                var blobName = $"banner.kiosk.{typeof(IBaseEntity).Name}.{entity.Id}".ToLower();
                var extension = Path.GetExtension(hasBannerImageInput.KioskBannerImageFile.FileName);
                blobName += extension;
                await BlobContainer.SaveAsync(blobName, bytes, overrideExisting: true);
                hasBannerImage.KioskBannerImage = blobName;
                
                // clear old image
                if(hasBannerImage.KioskBannerImage != null)
                {
                    var cacheFilePath = Path.Combine(_imageCacheDirectory, hasBannerImage.KioskBannerImage);
                    if (System.IO.File.Exists(cacheFilePath))
                    {
                        System.IO.File.Delete(cacheFilePath);
                    }
                }
            }

            if (hasBannerImageInput.MobileBannerImageFile != null)
            {
                await using var stream = hasBannerImageInput.MobileBannerImageFile.OpenReadStream();
                var bytes = await stream.GetAllBytesAsync();

                var blobName = $"banner.mobile.{typeof(IBaseEntity).Name}.{entity.Id}".ToLower();
                var extension = Path.GetExtension(hasBannerImageInput.MobileBannerImageFile.FileName);
                blobName += extension;
                await BlobContainer.SaveAsync(blobName, bytes, overrideExisting: true);
                hasBannerImage.MobileBannerImage = blobName;
                
                // clear old image
                if(hasBannerImage.MobileBannerImage != null)
                {
                    var cacheFilePath = Path.Combine(_imageCacheDirectory, hasBannerImage.MobileBannerImage);
                    if (System.IO.File.Exists(cacheFilePath))
                    {
                        System.IO.File.Delete(cacheFilePath);
                    }
                }
            }
        }
    }

    private void MapImageToImageUrl(IBaseEntity entity, object? dto)
    {
        // default image mapping
        if (entity is IHasImage hasImage && dto is IHasImageUrl hasImageUrl)
        {
            if (hasImage.Image != null)
            {
                hasImageUrl.ImageUrl = FileBlobOptions.GetImageUrl(hasImage.Image!);
            }
        }

        // Banner image mapping
        if (entity is IHasBannerImage hasBannerImage && dto is IHasBannerImageUrl hasBannerImageUrl)
        {
            if (hasBannerImage.KioskBannerImage != null)
            {
                hasBannerImageUrl.KioskBannerImageUrl = FileBlobOptions.GetImageUrl(hasBannerImage.KioskBannerImage!);
            }

            if (hasBannerImage.MobileBannerImage != null)
            {
                hasBannerImageUrl.MobileBannerImageUrl = FileBlobOptions.GetImageUrl(hasBannerImage.MobileBannerImage!);
            }
        }
    }

    private void MapCuncurrentStampToDto(IBaseEntity entity, object? dto)
    {
        if (entity is IHasConcurrencyStamp hasConcurrencyStamp && dto is IHasConcurrencyStamp hasConcurrencyStampDto)
        {
            hasConcurrencyStampDto.ConcurrencyStamp = hasConcurrencyStamp.ConcurrencyStamp;
        }
    }

    #endregion
}