using System.Net.Http.Headers;
using System.Security.Claims;
using Manh.AspNetCore.Mvc.UI.Theme.Basic;
using Manh.AspNetCore.Mvc.UI.Theme.Basic.Bundling;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.IdentityModel.Logging;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Polly;
// using SmartOrdering.BackOffice.Localization;
using SmartOrdering.BackOffice.Menus;
using SmartOrdering.BackOffice.Pages.Components.BannerSettingGroup;
using SmartOrdering.BackOffice.Settings;
using SmartOrdering.Localization;
using Volo.Abp;
using Volo.Abp.Account;
using Volo.Abp.AspNetCore.Authentication.OpenIdConnect;
using Volo.Abp.AspNetCore.Mvc;
using Volo.Abp.AspNetCore.Mvc.AntiForgery;
using Volo.Abp.AspNetCore.Mvc.Client;
using Volo.Abp.AspNetCore.Mvc.Localization;
using Volo.Abp.AspNetCore.Mvc.UI.Bundling;
using Volo.Abp.AspNetCore.Mvc.UI.Packages.MarkdownIt;
using Volo.Abp.AspNetCore.Mvc.UI.Theme.Shared;
using Volo.Abp.AspNetCore.Mvc.UI.Theme.Shared.Bundling;
using Volo.Abp.AspNetCore.Mvc.UI.Theme.Shared.Toolbars;
using Volo.Abp.AspNetCore.Serilog;
using Volo.Abp.Autofac;
using Volo.Abp.AutoMapper;
using Volo.Abp.Caching;
using Volo.Abp.FeatureManagement;
using Volo.Abp.FeatureManagement.Settings;
using Volo.Abp.Http.Client;
using Volo.Abp.Http.Client.IdentityModel.Web;
using Volo.Abp.Http.ProxyScripting.Generators.JQuery;
using Volo.Abp.Identity;
using Volo.Abp.Identity.Web;
using Volo.Abp.Localization;
using Volo.Abp.Localization.ExceptionHandling;
using Volo.Abp.Modularity;
using Volo.Abp.PermissionManagement;
using Volo.Abp.PermissionManagement.Web;
using Volo.Abp.Security.Claims;
using Volo.Abp.SettingManagement;
using Volo.Abp.SettingManagement.Web;
using Volo.Abp.SettingManagement.Web.Pages.SettingManagement;
using Volo.Abp.Swashbuckle;
using Volo.Abp.UI.Navigation;
using Volo.Abp.UI.Navigation.Urls;
using Volo.Abp.Validation.Localization;
using Volo.Abp.VirtualFileSystem;
using Yarp.ReverseProxy.Transforms;

namespace SmartOrdering.BackOffice;

[DependsOn(
    // ABP Framework packages
    typeof(AbpAspNetCoreMvcModule),
    typeof(AbpAutofacModule),
    typeof(AbpAutoMapperModule),
    typeof(AbpCachingModule),
    typeof(AbpSwashbuckleModule),
    typeof(AbpAspNetCoreSerilogModule),
    typeof(AbpAspNetCoreMvcClientModule),
    typeof(AbpAspNetCoreAuthenticationOpenIdConnectModule),
    typeof(AbpHttpClientIdentityModelWebModule),

    // smart-ordering theme
    typeof(SmartOrderingAspNetCoreMvcUiBasicThemeModule),
    typeof(AbpIdentityWebModule),
    typeof(AbpIdentityHttpApiClientModule),
    typeof(AbpPermissionManagementWebModule),
    typeof(AbpPermissionManagementHttpApiClientModule),

    // Feature Management module packages
    typeof(AbpFeatureManagementWebModule),
    typeof(AbpFeatureManagementHttpApiClientModule),

    // Setting Management module packages
    // typeof(AbpSettingManagementWebModule),
    // typeof(AbpSettingManagementHttpApiClientModule),

    // SmartOrdering module packages
    // typeof(SmartOrderingApplicationContractsModule),
    typeof(SmartOrderingHttpApiClientModule)
)]
public class BackOfficeModule : AbpModule
{
    /* Single point to enable/disable multi-tenancy */
    private const bool IsMultiTenant = true;

    public override void PreConfigureServices(ServiceConfigurationContext context)
    {
        var hostingEnvironment = context.Services.GetHostingEnvironment();
        // var configuration = context.Services.GetConfiguration();

        // context.Services.PreConfigure<AbpMvcDataAnnotationsLocalizationOptions>(options =>
        // {
        //     options.AddAssemblyResource(
        //         typeof(BackOfficeResource),
        //         typeof(BackOfficeModule).Assembly
        //     );
        // });

        if (!hostingEnvironment.IsDevelopmentOrLocal())
        {
            // Do configuration for the production environment
        }

        PreConfigure<IMvcBuilder>(mvcBuilder =>
        {
            mvcBuilder.AddApplicationPartIfNotExists(typeof(BackOfficeModule).Assembly);
        });

        PreConfigure<AbpHttpClientBuilderOptions>(options =>
        {
            options.ProxyClientBuildActions.Add((remoteServiceName, clientBuilder) =>
            {
                clientBuilder.AddTransientHttpErrorPolicy(
                    policyBuilder => policyBuilder.WaitAndRetryAsync(3, i => TimeSpan.FromSeconds(Math.Pow(2, i)))
                );
            });
        });
        
        BackOfficeGlobalFeatureConfigurator.Configure();
        BackOfficeModuleExtensionConfigurator.Configure();
    }

    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        var hostingEnvironment = context.Services.GetHostingEnvironment();
        var configuration = context.Services.GetConfiguration();

        if (hostingEnvironment.IsDevelopmentOrLocal())
        {
            // context.Services.Replace(ServiceDescriptor.Singleton<IEmailSender, NullEmailSender>());
        }
        
        if (!configuration.GetValue<bool>("App:DisablePII"))
        {
            IdentityModelEventSource.ShowPII = true;
            IdentityModelEventSource.LogCompleteSecurityArtifact = true;
        }

        if (!configuration.GetValue<bool>("AuthServer:RequireHttpsMetadata"))
        {
            Configure<ForwardedHeadersOptions>(options =>
            {
                options.ForwardedHeaders = ForwardedHeaders.XForwardedProto;
            });
        }

        Configure<AbpAntiForgeryOptions>(options =>
        {
            // Remove the antiforgery token validation for the Razor Pages when running under https.
            options.AutoValidate = false;
        });
        
        Configure<AbpBundlingOptions>(options =>
        {
            options.ScriptBundles
                .Configure(typeof(Volo.Abp.SettingManagement.Web.Pages.SettingManagement.IndexModel).FullName!,
                    configuration =>
                    {
                        configuration.AddContributors(typeof(SmartOrderingSettingScriptBundleContributor));
                    })
                .Configure(StandardBundles.Scripts.Global,
                    configuration =>
                    {
                        // configuration.AddContributors(typeof(MarkdownItScriptContributor));
                    });
        });
        
        ConfigureHttpClient(context, configuration);
        ConfigureAuthentication(context);
        ConfigureUrls(configuration);
        ConfigureBundles();
        ConfigureAutoMapper(context);
        ConfigureSwagger(context.Services);
        ConfigureAutoApiControllers();
        ConfigureVirtualFiles(hostingEnvironment);
        ConfigureLocalization();
        ConfigureNavigationServices();
        ConfigureRazorPages(context);
        ConfigureSettingManagement(context);

        // Config Health Checks
        context.Services.AddHealthChecks();
        
        // Config SameSite Cookie Policy
        context.Services.AddSameSiteCookiePolicy();

        // Config Reverse Proxy
        context.Services
            .AddReverseProxy()
            .LoadFromConfig(configuration.GetSection("ReverseProxy"))
            .AddTransforms(builderContext =>
            {
                builderContext.AddRequestTransform(async (transformContext) =>
                {
                    // Add Authorization header to the request
                    transformContext.ProxyRequest.Headers
                        .Authorization = new AuthenticationHeaderValue(
                        "Bearer",
                        await transformContext.HttpContext.GetTokenAsync("access_token")
                    );

                    // Remove Cookies to avoid cookie conflicts between the services
                    // Fixed AntiForgery token issue
                    transformContext.ProxyRequest.Headers
                        .Remove("Cookie");
                });
            });
    }

    private void ConfigureSettingManagement(ServiceConfigurationContext context)
    {
        
        // Hide Feature Management menu item
        Configure<SettingManagementPageOptions>(options =>
        {
            // get the setting management page
            var featureManagement =
                options.Contributors.FirstOrDefault(x =>
                    x.GetType() == typeof(FeatureSettingManagementPageContributor));
           
            if(featureManagement != null)
            {
                options.Contributors.Remove(featureManagement);
            }
            
            // Add the banner setting management page
            options.Contributors.Add(new BannerSettingManagementPageContributor());
            
            // Add the qr code setting management page
            options.Contributors.Add(new QrcodeSettingManagementPageContributor());
        });
    }

    private void ConfigureRazorPages(ServiceConfigurationContext context)
    {
        Configure<RazorPagesOptions>(options =>
        {
            // Remove the antiforgery token validation for the Razor Pages when running under https.
            options.Conventions.ConfigureFilter(new IgnoreAntiforgeryTokenAttribute());
            
            options.Conventions.AddPageRoute("/Identity/Users/Index", "/Admin/Users");
            options.Conventions.AddPageRoute("/Identity/Roles/Index", "/Admin/Roles");
            options.Conventions.AddPageRoute("/SettingManagement/Index", "/Admin/Settings");
        });
    }

    private void ConfigureHttpClient(ServiceConfigurationContext context, IConfiguration configuration)
    {
        Configure<DynamicJavaScriptProxyOptions>(options =>
        {
            options.DisableModule(AccountRemoteServiceConsts.ModuleName);
            options.DisableModule(IdentityRemoteServiceConsts.ModuleName);
            options.DisableModule(SettingManagementRemoteServiceConsts.ModuleName);
            options.DisableModule(FeatureManagementRemoteServiceConsts.ModuleName);
            options.DisableModule(SmartOrderingRemoteServiceConsts
                .ModuleName); // Disable the module for the remote service and use generated proxy
        });

        context.Services.Configure<AbpRemoteServiceOptions>(options =>
        {
            options.RemoteServices.Default =
                new RemoteServiceConfiguration(configuration["RemoteServices:Default:BaseUrl"]!);
        });

        // Configure Remote Services for the application
        context.Services.AddHttpClientProxies(
            typeof(SmartOrderingApplicationContractsModule).Assembly,
            SmartOrderingRemoteServiceConsts.RemoteServiceName,
            asDefaultServices: false
        );

        // Configure Remote Services for the Identity module
        context.Services.AddHttpClientProxies(
            typeof(AbpIdentityApplicationContractsModule).Assembly,
            IdentityRemoteServiceConsts.RemoteServiceName,
            asDefaultServices: false
        );

        // Configure Remote Services for the Setting Management module
        context.Services.AddHttpClientProxies(
            typeof(AbpSettingManagementApplicationContractsModule).Assembly,
            SettingManagementRemoteServiceConsts.RemoteServiceName,
            asDefaultServices: false
        );

        // Configure Remote Services for the Account module
        context.Services.AddHttpClientProxies(
            typeof(AbpAccountApplicationContractsModule).Assembly,
            AccountRemoteServiceConsts.RemoteServiceName,
            asDefaultServices: false
        );
    }

    private void ConfigureAuthentication(ServiceConfigurationContext context)
    {
        var configuration = context.Services.GetConfiguration();

        // context.Services.ForwardIdentityAuthenticationForBearer("Bearer");
        context.Services.Configure<AbpClaimsPrincipalFactoryOptions>(options =>
        {
            options.IsDynamicClaimsEnabled = false; // Disable dynamic claims
        });

        context.Services.AddAuthentication(options =>
            {
                options.DefaultScheme = "Cookies";
                options.DefaultChallengeScheme = "oidc";
            })
            // .AddCookie("Cookies", options =>
            // {
            //     // options.ExpireTimeSpan = TimeSpan.FromDays(365);
            //     // options.CheckTokenExpiration();
            //
            //     // add an instance of the patched manager to the options:
            //     options.CookieManager = new ChunkingCookieManager();
            //
            //     options.Cookie.HttpOnly = true;
            //     options.Cookie.SameSite = SameSiteMode.None;
            //     options.Cookie.SecurePolicy = CookieSecurePolicy.None; // Allow insecure cookies for local testing
            // })
            .AddCookie()
            // .AddOpenIdConnect("oidc", options =>
            .AddAbpOpenIdConnect("oidc", options =>
            {
                options.Authority = configuration["AuthServer:Authority"];
                options.MetadataAddress = configuration["AuthServer:MetaAddress"];
                options.RequireHttpsMetadata = configuration.GetValue<bool>("AuthServer:RequireHttpsMetadata");
                options.ResponseType = OpenIdConnectResponseType.CodeIdToken;

                options.ClientId = configuration["AuthServer:ClientId"];
                options.ClientSecret = configuration["AuthServer:ClientSecret"];
                
                // Fixe the issue of the correlation id incorrect value when running in docker and http
                options.CorrelationCookie.SameSite = SameSiteMode.Unspecified;
                options.CorrelationCookie.SecurePolicy = CookieSecurePolicy.None; // Allow insecure cookies for local testing
                options.CorrelationCookie.HttpOnly = true;
                options.NonceCookie.SameSite = SameSiteMode.Unspecified;
                options.NonceCookie.SecurePolicy = CookieSecurePolicy.None; // Allow insecure cookies for local testing
                options.NonceCookie.HttpOnly = true;

                options.UsePkce = true;
                options.SaveTokens = true;
                options.GetClaimsFromUserInfoEndpoint = true;

                options.Scope.Add("openid");
                options.Scope.Add("profile");
                options.Scope.Add("email");
                options.Scope.Add("role");
                // options.Scope.Add("offline_access");
                options.Scope.Add("SmartOrdering");
                
                options.Events = new OpenIdConnectEvents
                {
                    // OnAuthorizationCodeReceived = async context =>
                    // {
                    //     var tokens = context.TokenEndpointResponse;
                    //     if (tokens != null)
                    //     {
                    //         var idToken = tokens.IdToken;
                    //         Console.WriteLine($"ID Token from Authorization Code: {idToken}");
                    //     }
                    //
                    //     await Task.CompletedTask;
                    // },
                    // // This event fires when the token is validated
                    // OnTokenValidated = context =>
                    // {
                    //     var idToken = context.Properties.GetTokenValue("id_token");
                    //     Console.WriteLine($"ID Token: {idToken}");  // Log the id_token to verify if it's available
                    //
                    //     return Task.CompletedTask;
                    // },
                    OnRedirectToIdentityProviderForSignOut = context =>
                    {
                        var logoutUri = $"{configuration["AuthServer:Authority"]}/connect/endsession";
                        var postLogoutUri = $"{configuration["App:SelfUrl"]}/signout-callback-oidc";

                        // Retrieve the ID token from the current authentication context
                        var idToken = context.Properties.GetTokenValue("id_token");

                        // If the id_token is present, include it in the logout URI
                        if (!string.IsNullOrEmpty(idToken))
                        {
                            logoutUri = QueryHelpers.AddQueryString(logoutUri, "id_token_hint", idToken);
                        }

                        // Add the post_logout_redirect_uri to the logout URI
                        logoutUri = QueryHelpers.AddQueryString(logoutUri, "post_logout_redirect_uri", postLogoutUri);

                        // Log the redirect URL for debugging purposes
                        context.Response.Redirect(logoutUri);

                        // Complete the response to prevent further processing
                        context.HandleResponse();
                        return Task.CompletedTask;
                    }
                };

                options.TokenValidationParameters = new TokenValidationParameters
                {
                    NameClaimType = "name",
                    RoleClaimType = ClaimTypes.Role,
                    ValidateIssuer = true,
                };

                // options.Events.OnAuthorizationCodeReceived = async context =>
                // {
                //   // process any additional claims
                //   
                //   // context.HandleCodeRedemption();
                //
                // };

                if (AbpClaimTypes.UserName != "preferred_username")
                {
                    options.ClaimActions.MapJsonKey(AbpClaimTypes.UserName, "preferred_username");
                    options.ClaimActions.DeleteClaim("preferred_username");
                    // options.ClaimActions.RemoveDuplicate(AbpClaimTypes.UserName);
                }
            });


        context.Services.AddAuthorization();
    }


    private void ConfigureUrls(IConfiguration configuration)
    {
        Configure<AppUrlOptions>(options =>
        {
            options.Applications["MVC"].RootUrl = configuration["App:SelfUrl"];
            options.RedirectAllowedUrls.Add(configuration["App:SelfUrl"]!);
        });
    }

    private void ConfigureBundles()
    {
        Configure<AbpBundlingOptions>(options =>
        {
            options.StyleBundles.Configure(
                BasicThemeBundles.Styles.Global,
                bundle => { bundle.AddFiles("/global-styles.css"); }
            );
        });
    }

    private void ConfigureLocalization()
    {
        Configure<AbpLocalizationOptions>(options =>
        {
            // options.Resources
            //     .Add<BackOfficeResource>("en")
            //     .AddBaseTypes(typeof(SmartOrderingResource), typeof(AbpValidationResource))
            //     // .AddBaseTypes(typeof(AbpValidationResource))
            //     .AddVirtualJson("/Localization/BackOffice");

            options.DefaultResourceType = typeof(BackOfficeResource);
        });

        Configure<AbpExceptionLocalizationOptions>(options =>
        {
            options.MapCodeNamespace("BackOffice", typeof(BackOfficeResource));
        });
    }

    private void ConfigureVirtualFiles(IWebHostEnvironment hostingEnvironment)
    {
        Configure<AbpVirtualFileSystemOptions>(options =>
        {
            options.FileSets.AddEmbedded<BackOfficeModule>();
            if (hostingEnvironment.IsDevelopment() && !hostingEnvironment.IsDocker())
            {
                /* Using physical files in development, so we don't need to recompile on changes */
                options.FileSets.ReplaceEmbeddedByPhysical<BackOfficeModule>(hostingEnvironment.ContentRootPath);
                // options.FileSets.ReplaceEmbeddedByPhysical<SmartOrderingAspNetCoreMvcUiBasicThemeModule>(Path.Combine(hostingEnvironment.ContentRootPath, 
                //     string.Format("..{0}SmartOrdering.AspNetCore.Mvc.UI.Theme.Basic", Path.DirectorySeparatorChar)));
            }
        });
    }

    private void ConfigureAutoApiControllers()
    {
        Configure<AbpAspNetCoreMvcOptions>(options =>
        {
            options.ConventionalControllers.Create(typeof(BackOfficeModule).Assembly);
        });
    }

    private void ConfigureSwagger(IServiceCollection services)
    {
        services.AddAbpSwaggerGen(
            options =>
            {
                options.SwaggerDoc("v1", new OpenApiInfo { Title = "BackOffice API", Version = "v1" });
                options.DocInclusionPredicate((docName, description) => true);
                options.CustomSchemaIds(type => type.FullName);
            }
        );
    }

    private void ConfigureAutoMapper(ServiceConfigurationContext context)
    {
        context.Services.AddAutoMapperObjectMapper<BackOfficeModule>();
        Configure<AbpAutoMapperOptions>(options =>
        {
            /* Uncomment `validate: true` if you want to enable the Configuration Validation feature.
             * See AutoMapper's documentation to learn what it is:
             * https://docs.automapper.org/en/stable/Configuration-validation.html
             */
            options.AddMaps<BackOfficeModule>( /* validate: true */);
        });
    }


    private void ConfigureNavigationServices()
    {
        Configure<AbpNavigationOptions>(options => { options.MenuContributors.Add(new BackOfficeMenuContributor()); });

        Configure<AbpToolbarOptions>(options => { options.Contributors.Add(new BackOfficeToolbarContributor()); });
    }

    public override void OnApplicationInitialization(ApplicationInitializationContext context)
    {
        var app = context.GetApplicationBuilder();
        var env = context.GetEnvironment();      
        
        
        app.UseForwardedHeaders();
        
        if (env.IsDevelopmentOrLocal())
        {
            app.UseDeveloperExceptionPage();
        }                                    
        app.UseAbpRequestLocalization();   
        if (!env.IsDevelopmentOrLocal())
        {
            app.UseErrorPage();
        }                      
        
        // app.UseForwardedHeaders(new ForwardedHeadersOptions
        // {
        //     ForwardedHeaders = ForwardedHeaders.XForwardedProto
        // });
        
        app.UseCorrelationId();
        // app.MapAbpStaticAssets();
        app.UseStaticFiles();
        // app.UseAbpStudioLink();
        app.UseRouting();
        app.UseAbpSecurityHeaders();
        app.UseAuthentication();
        app.UseUnitOfWork();
        app.UseDynamicClaims();
        app.UseAuthorization(); 
        app.UseSwagger();
        app.UseAbpSwaggerUI(options => { options.SwaggerEndpoint("/swagger/v1/swagger.json", "BackOffice API"); });
        app.UseAuditing();
        app.UseAbpSerilogEnrichers();
        app.UseConfiguredEndpoints(endpoints =>
        {
            endpoints.MapReverseProxy();

            // Map the health check endpoint
            endpoints.MapHealthChecks("/hc");
        });
    }
}