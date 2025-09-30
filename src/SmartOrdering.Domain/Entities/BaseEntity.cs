using System;
using Volo.Abp.Auditing;
using Volo.Abp.Domain.Entities;

namespace SmartOrdering.Entities;

[Serializable]
public abstract class BaseEntity : BasicAggregateRoot,
    IHasConcurrencyStamp,
    IAuditedObject
    // ,IDeletionAuditedObject
    // ,IHasDeletionTime
    // ,ISoftDelete
    , IBaseEntity
{
    [DisableAuditing] public virtual string ConcurrencyStamp { get; set; }
    public virtual DateTime CreationTime { get; set; }
    public virtual Guid? CreatorId { get; set; }
    public virtual DateTime? LastModificationTime { get; set; }
    public virtual Guid? LastModifierId { get; set; }

    protected BaseEntity()
    {
        ConcurrencyStamp = Guid.NewGuid().ToString("N");
    }
}

[Serializable]
public abstract class BaseEntity<TKey> : BasicAggregateRoot<TKey>,
    IHasConcurrencyStamp,
    IAuditedObject,
    // ,IDeletionAuditedObject
    // ,IHasDeletionTime
    // ,ISoftDelete
    IBaseEntity
{
    [DisableAuditing] public virtual string ConcurrencyStamp { get; set; }
    public virtual DateTime CreationTime { get; set; }
    public virtual Guid? CreatorId { get; set; }
    public virtual DateTime? LastModificationTime { get; set; }
    public virtual Guid? LastModifierId { get; set; }

    protected BaseEntity()
    {
        ConcurrencyStamp = Guid.NewGuid().ToString("N");
    }

    protected BaseEntity(TKey id)
        : base(id)
    {
        ConcurrencyStamp = Guid.NewGuid().ToString("N");
    }
}