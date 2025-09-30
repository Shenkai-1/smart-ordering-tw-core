using System;
using Volo.Abp.Application.Dtos;

namespace SmartOrdering.Dtos;

[Serializable]
public abstract class BaseEntityDto : AuditedEntityDto
{
    public virtual string ConcurrencyStamp { get; set; } = null!;

    protected BaseEntityDto()
    {
    }
}

[Serializable]
public abstract class BaseEntityDto<TPrimaryKey> : AuditedEntityDto<TPrimaryKey>
{
    public virtual string ConcurrencyStamp { get; set; } = null!;

    protected BaseEntityDto()
    {
    }

    protected BaseEntityDto(TPrimaryKey id)
    {
        Id = id;
    }
}