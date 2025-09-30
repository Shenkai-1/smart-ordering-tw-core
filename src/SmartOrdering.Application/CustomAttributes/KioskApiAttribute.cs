using Microsoft.AspNetCore.Mvc;

namespace SmartOrdering;

public class KioskApiAttribute : ApiExplorerSettingsAttribute
{
    public KioskApiAttribute()
    {
        GroupName = SmartOrderingConsts.KioskApiGroupName;
    }
}