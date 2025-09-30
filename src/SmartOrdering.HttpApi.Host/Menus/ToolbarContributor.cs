using Volo.Abp.AspNetCore.Mvc.UI.Theme.Shared.Toolbars;

namespace SmartOdering.HttpApi.Host.Menus;

public class ToolbarContributor : IToolbarContributor
{
    public virtual Task ConfigureToolbarAsync(IToolbarConfigurationContext context)
    {
        if (context.Toolbar.Name != StandardToolbars.Main)
        {
            return Task.CompletedTask;
        }

        // if (!context.ServiceProvider.GetRequiredService<ICurrentUser>().IsAuthenticated)
        // {
        //     context.Toolbar.Items.Add(new ToolbarItem(typeof(LoginLinkViewComponent)));
        // }

        return Task.CompletedTask;
    }
}