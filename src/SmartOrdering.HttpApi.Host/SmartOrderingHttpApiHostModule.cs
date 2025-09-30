using System.Security.Claims;
using Manh.AspNetCore.Mvc.UI.Theme.Basic;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Cors;
using Microsoft.AspNetCore.Extensions.DependencyInjection;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Caching.StackExchangeRedis;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.IdentityModel.Logging;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Serilog;
using SmartOrdering;
using SmartOrdering.EntityFrameworkCore;
using SmartOrdering.Localization;
using StackExchange.Redis;
using Swashbuckle.AspNetCore.SwaggerUI;
using Volo.Abp;
using Volo.Abp.Account;
using Volo.Abp.Account.Web;
using Volo.Abp.AspNetCore.Mvc;
using Volo.Abp.AspNetCore.Mvc.AntiForgery;
using Volo.Abp.AspNetCore.Mvc.Localization;
using Volo.Abp.AspNetCore.Serilog;
using Volo.Abp.Auditing;
using Volo.Abp.Autofac;
using Volo.Abp.AutoMapper;
using Volo.Abp.Caching;
using Volo.Abp.FeatureManagement;
using Volo.Abp.Identity;
using Volo.Abp.Identity.Web;
using Volo.Abp.IdentityServer;
using Volo.Abp.Modularity;
using Volo.Abp.PermissionManagement;
using Volo.Abp.PermissionManagement.HttpApi;
using Volo.Abp.PermissionManagement.Identity;
using Volo.Abp.PermissionManagement.IdentityServer;
using Volo.Abp.PermissionManagement.Web;
using Volo.Abp.Security.Claims;
using Volo.Abp.SettingManagement;
using Volo.Abp.SettingManagement.Web;
using Volo.Abp.Swashbuckle;
using Volo.Abp.UI.Navigation.Urls;
using Volo.Abp.VirtualFileSystem;
// using Manh.AspNetCore.Mvc.UI.Theme.Basic;
using Volo.Abp.Caching.StackExchangeRedis;

namespace SmartOdering.HttpApi.Host;

[DependsOn(
    typeof(SmartOrderingHttpApiModule),
    typeof(SmartOrderingApplicationModule),
    typeof(SmartOrderingEntityFrameworkCoreModule),

    // Common ABP modules
    typeof(AbpAutofacModule),
    typeof(AbpSwashbuckleModule),
    typeof(AbpAspNetCoreSerilogModule),
    // typeof(AbpAspNetCoreMvcUiBasicThemeModule)
    typeof(SmartOrderingAspNetCoreMvcUiBasicThemeModule),

    // Web and Management module packages
    // Account module packages
    typeof(AbpAccountWebModule),
    typeof(AbpAccountWebIdentityServerModule),
    typeof(AbpAccountHttpApiModule),
    typeof(AbpAccountApplicationModule),

    // Tenant Management module packages
    // typeof(AbpTenantManagementWebModule),
    // typeof(AbpTenantManagementHttpApiModule),
    // typeof(AbpTenantManagementApplicationModule),

    // Identity module packages
    typeof(AbpPermissionManagementDomainIdentityModule),
    typeof(AbpPermissionManagementDomainIdentityServerModule),
    typeof(AbpIdentityWebModule),
    typeof(AbpIdentityHttpApiModule),
    typeof(AbpIdentityApplicationModule),

    // Permission Management module packages
    typeof(AbpPermissionManagementWebModule),
    typeof(AbpPermissionManagementApplicationModule),
    typeof(AbpPermissionManagementHttpApiModule),

    // Feature Management module packages
    typeof(AbpFeatureManagementWebModule),
    typeof(AbpFeatureManagementHttpApiModule),
    typeof(AbpFeatureManagementApplicationModule),

    // Setting Management module packages
    typeof(AbpSettingManagementWebModule),
    typeof(AbpSettingManagementHttpApiModule),
    typeof(AbpSettingManagementApplicationModule)

    // SmartOrdering module packages
    ,
    typeof(SmartOrderingApplicationModule),
    typeof(SmartOrderingHttpApiModule)
)]
public class SmartOrderingHttpApiHostModule : AbpModule
{
    public override void PreConfigureServices(ServiceConfigurationContext context)
    {
        context.Services.PreConfigure<AbpMvcDataAnnotationsLocalizationOptions>(options =>
        {
            options.AddAssemblyResource(
                typeof(SmartOrderingResource),
                typeof(SmartOrderingDomainModule).Assembly,
                typeof(SmartOrderingDomainSharedModule).Assembly,
                typeof(SmartOrderingApplicationModule).Assembly,
                typeof(SmartOrderingApplicationContractsModule).Assembly,
                typeof(SmartOrderingHttpApiHostModule).Assembly
            );
        });

        PreConfigure<AbpIdentityServerBuilderOptions>(options => { options.AddDeveloperSigningCredential = true; });
    }

    public override void ConfigureServices(ServiceConfigurationContext context)
    {
        var hostingEnvironment = context.Services.GetHostingEnvironment();
        var configuration = context.Services.GetConfiguration();

        // Configure multipart form options
        Configure<FormOptions>(options =>
        {
            options.MultipartBodyLengthLimit = 209715200; // 200 MB
        });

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

        ConfigureUrls(configuration);
        ConfigureAuthentication(context);
        ConfigureAutoMapper();
        ConfigureVirtualFileSystem(hostingEnvironment);
        ConfigureAutoApiControllers();
        ConfigureSwaggerServices(context.Services);
        ConfigureSecurity(context);

        Configure<PermissionManagementOptions>(options => { options.IsDynamicPermissionStoreEnabled = true; });

        // Use HTTP
        Configure<AbpAntiForgeryOptions>(options => { options.TokenCookie.SecurePolicy = CookieSecurePolicy.None; });

        context.Services.AddSameSiteCookiePolicy(); // cookie policy to deal with temporary browser incompatibilities

        // TODO: Disable the auditing system
        Configure<AbpAuditingOptions>(options =>
        {
            options.IsEnabled = false; //Disables the auditing system
        });

        // Caching
        ConfigureCache(context);
    }

    private void ConfigureCache(ServiceConfigurationContext context)
    {
        // Get the configuration from appsettings.json or another source
        var configuration = context.Services.GetConfiguration();

        // Redis connection string from configuration
        var redisConnectionString = configuration["Redis:Configuration"];
        var redisEnabled = configuration["Redis:IsEnabled"];
        if (string.IsNullOrEmpty(redisEnabled) || bool.Parse(redisEnabled))
        {
            // Check if Redis is available
            var redisAvailable = redisConnectionString != null && CheckRedisAvailability(redisConnectionString);
            if (redisAvailable)
            {
                context.Services.AddStackExchangeRedisCache(options =>
                {
                    var redisConfiguration = configuration["Redis:Configuration"];
                    if (!redisConfiguration.IsNullOrEmpty())
                    {
                        options.Configuration = redisConfiguration;
                    }
                });

                context.Services.Replace(ServiceDescriptor.Singleton<IDistributedCache, AbpRedisCache>());
                
                // Log the successful configuration
                Log.Information("Redis server is available. Configured Redis as the cache provider");
            }
        }
        else
        {
            // Fallback to in-memory caching if Redis is not available
            Configure<AbpDistributedCacheOptions>(options =>
            {
                options.KeyPrefix = "SmartOrdering"; // Prefix for cache keys
            });

            // Log the failure
            Log.Warning("Redis server is not available. Falling back to in-memory caching");
        }
    }

    private bool CheckRedisAvailability(string redisConnectionString)
    {
        try
        {
            // Try to connect to Redis using StackExchange.Redis
            var connection = ConnectionMultiplexer.Connect(redisConnectionString);
            var database = connection.GetDatabase();

            // Ping Redis to check availability
            var pingResult = database.Ping();
            return pingResult.TotalMilliseconds >= 0; // Return true if the ping is successful
        }
        catch (Exception)
        {
            // Catch any exception (e.g., connection failure) and return false
            return false;
        }
    }

    private void ConfigureSecurity(ServiceConfigurationContext context)
    {
        var configuration = context.Services.GetConfiguration();

        // Disable AntiForgery for the application
        context.Services.Configure<AbpAntiForgeryOptions>(options => { options.AutoValidate = false; });

        // Config Cors
        context.Services.AddCors(options =>
        {
            options.AddDefaultPolicy(builder =>
            {
                builder
                    .WithOrigins(
                        configuration["App:CorsOrigins"]!
                            .Split(",", StringSplitOptions.RemoveEmptyEntries)
                            .Select(o => o.Trim().RemovePostFix("/"))
                            .ToArray()
                    )
                    .WithAbpExposedHeaders()
                    .SetIsOriginAllowedToAllowWildcardSubdomains()
                    .AllowAnyHeader()
                    .AllowAnyMethod()
                    .AllowCredentials();
            });
        });
    }

    private void ConfigureUrls(IConfiguration configuration)
    {
        Configure<AppUrlOptions>(options => { options.Applications["MVC"].RootUrl = configuration["App:SelfUrl"]; });
    }

    private void ConfigureAuthentication(ServiceConfigurationContext context)
    {
        var configuration = context.Services.GetConfiguration();

        context.Services.ForwardIdentityAuthenticationForBearer(JwtBearerDefaults.AuthenticationScheme);
        context.Services.Configure<AbpClaimsPrincipalFactoryOptions>(options =>
        {
            options.IsDynamicClaimsEnabled = false;
        });

        // get existing AuthenticationBuilder
        // Add the authentication services
        var authenticationBuilder = context.Services.GetSingletonInstanceOrNull<AuthenticationBuilder>() ??
                                    context.Services.AddAuthentication();

        authenticationBuilder
            .AddJwtBearer(JwtBearerDefaults.AuthenticationScheme, options =>
            {
                options.Audience = configuration["AuthServer:Audience"];
                options.Authority = configuration["AuthServer:Authority"];
                options.RequireHttpsMetadata =
                    false; // Convert.ToBoolean(configuration["AuthServer:RequireHttpsMetadata"]);

                // Add the token validation parameters
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = false,
                    ValidateAudience = false,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = false,
                    ValidIssuer = configuration["AuthServer:Authority"],
                    ValidAudience = configuration["AuthServer:Audience"]
                };

                options.Events = new JwtBearerEvents
                {
                    OnTokenValidated = tokenValidatedContext =>
                    {
                        if (tokenValidatedContext.Principal != null)
                        {
                            // add AbpClaimTypes
                            var identity = tokenValidatedContext.Principal.Identity as ClaimsIdentity;
                            if (identity != null)
                            {
                                var userIdClaim = identity.FindFirst(ClaimTypes.NameIdentifier);
                                if (userIdClaim != null)
                                {
                                    // identity.RemoveClaim(userIdClaim);
                                    identity.AddClaim(new Claim(AbpClaimTypes.UserId, userIdClaim.Value));
                                }

                                var roleClaim = identity.FindFirst(ClaimTypes.Role);
                                if (roleClaim != null)
                                {
                                    // identity.RemoveClaim(roleClaim);
                                    identity.AddClaim(new Claim(AbpClaimTypes.Role, roleClaim.Value));
                                }

                                // identity.AddClaim(new Claim(JwtClaimTypes.Role, "admin"));
                                // identity.AddClaim(new Claim(JwtClaimTypes.Id, userIdClaim?.Value ?? new Guid("bf8a5b2d-55d5-370e-c641-3a16bc64445c").ToString()));
                            }
                        }

                        // if (tokenValidatedContext.Principal != null)
                        // {
                        //     foreach (var claim in tokenValidatedContext.Principal.Claims)
                        //     {
                        //         Console.WriteLine($"Claim Type: {claim.Type}, Claim Value: {claim.Value}");
                        //     }
                        // }

                        return Task.CompletedTask;
                    }
                };
            });


        // context.Services.AddAuthorization();

        // Reconfigure the IdentityServer options with audience and authority
    }

    private void ConfigureAutoMapper()
    {
        Configure<AbpAutoMapperOptions>(options => { options.AddMaps<SmartOrderingHttpApiHostModule>(); });
    }

    private void ConfigureVirtualFileSystem(IWebHostEnvironment hostingEnvironment)
    {
        Configure<AbpVirtualFileSystemOptions>(options =>
        {
            options.FileSets.AddEmbedded<SmartOrderingHttpApiHostModule>();

            // Only for development environment in non-container scenarios
            if (hostingEnvironment.IsDevelopment() && !hostingEnvironment.IsDocker())
            {
                options.FileSets.ReplaceEmbeddedByPhysical<SmartOrderingDomainSharedModule>(
                    Path.Combine(hostingEnvironment.ContentRootPath,
                        string.Format("..{0}SmartOrdering.Domain.Shared", Path.DirectorySeparatorChar)));
                options.FileSets.ReplaceEmbeddedByPhysical<SmartOrderingDomainModule>(
                    Path.Combine(hostingEnvironment.ContentRootPath,
                        string.Format("..{0}SmartOrdering.Domain", Path.DirectorySeparatorChar)));
                options.FileSets.ReplaceEmbeddedByPhysical<SmartOrderingApplicationContractsModule>(
                    Path.Combine(hostingEnvironment.ContentRootPath,
                        string.Format("..{0}SmartOrdering.Application.Contracts", Path.DirectorySeparatorChar)));
                options.FileSets.ReplaceEmbeddedByPhysical<SmartOrderingApplicationModule>(
                    Path.Combine(hostingEnvironment.ContentRootPath,
                        string.Format("..{0}SmartOrdering.Application", Path.DirectorySeparatorChar)));
                options.FileSets.ReplaceEmbeddedByPhysical<SmartOrderingHttpApiModule>(
                    Path.Combine(hostingEnvironment.ContentRootPath,
                        string.Format("..{0}..{0}src{0}SmartOrdering.HttpApi", Path.DirectorySeparatorChar)));
                options.FileSets.ReplaceEmbeddedByPhysical<SmartOrderingHttpApiHostModule>(hostingEnvironment
                    .ContentRootPath);
            }
        });
    }

    private void ConfigureAutoApiControllers()
    {
        Configure<AbpAspNetCoreMvcOptions>(options =>
        {
            options.ConventionalControllers.Create(typeof(SmartOrderingApplicationModule).Assembly);
        });
    }

    private void ConfigureSwaggerServices(IServiceCollection services)
    {
        var configuration = services.GetConfiguration();

        // Configure the Swagger with authentication
        services.AddAbpSwaggerGenWithOAuth(
            configuration["AuthServer:Authority"]!,
            new Dictionary<string, string>
            {
                { "SmartOrdering", "SmartOrdering API" }
            },
            options =>
            {
                options.SwaggerDoc("v1", new OpenApiInfo
                {
                    Title = "SmartOrdering API",
                    Version = "v1"
                });

                // Kiosk API
                options.SwaggerDoc("kiosk", new OpenApiInfo
                {
                    Title = "SmartOrdering Kiosk API",
                    Version = "v1"
                });

                // Use the GroupName from [ApiExplorerSettings] to separate API endpoints
                options.DocInclusionPredicate((docName, apiDesc) =>
                {
                    if (docName == "v1")
                    {
                        // Include all endpoints in the "SmartOrdering" group
                        return true;
                    }

                    if (docName == "kiosk")
                    {
                        // Include only Kiosk-specific endpoints
                        return apiDesc.GroupName == SmartOrderingConsts.KioskApiGroupName;
                    }

                    return false; // Exclude all other cases
                });

                options.CustomSchemaIds(type => type.FullName);

                if (configuration["Abp:HideAbpEndpoints"] == "true")
                {
                    options.HideAbpEndpoints();
                }

                options.UserFriendlyEnums();
                options.EnableAnnotations();

                // Add a schema filter to customize property titles
                // options.SchemaFilter<SwaggerTitleSchemaFilter>();
            }
        );
    }


    public override void OnApplicationInitialization(ApplicationInitializationContext context)
    {
        var app = context.GetApplicationBuilder();
        var env = context.GetEnvironment();
        var configuration = context.GetConfiguration();
        app.UseForwardedHeaders();
        if (env.IsDevelopment())
        {
            app.UseDeveloperExceptionPage();
        }
        else
        {
            app.UseExceptionHandler("/Home/Error");
            app.UseHsts();
        }

        app.UseCookiePolicy(); // added this, Before UseAuthentication or anything else that writes cookies.
        app.UseAbpRequestLocalization();
        app.UseCorrelationId();
        app.UseCors();
        app.UseAbpRequestLocalization();
        app.UseStaticFiles();
        // app.MapAbpStaticAssets();
        // app.UseAbpStudioLink();
        app.UseRouting();
        app.UseAbpSecurityHeaders();
        app.UseAuthentication();
        app.UseIdentityServer();

        app.UseUnitOfWork();
        // app.UseAbpClaimsMap();
        app.UseDynamicClaims();
        app.UseAuthorization();
        app.UseSwagger();

        // TODO: Because of the bug in the Abp.AspNetCore.SwaggerUI package, we have to use the UseSwaggerUI method from the Microsoft.AspNetCore.SwaggerUI package
        // app.UseAbpSwaggerUI(options =>
        app.UseSwaggerUI(options =>
        {
            // options.SwaggerEndpoint("/swagger/v1/swagger.json", "SmartOrdering API");

            // Set SmartOrdering API as the default group
            options.SwaggerEndpoint("/swagger/v1/swagger.json", "SmartOrdering API");
            options.SwaggerEndpoint($"/swagger/kiosk/swagger.json", "SmartOrdering Kiosk API");

            // By default, the Swagger UI will show the "SmartOrdering API" group
            options.DefaultModelsExpandDepth(-1); // Optionally, you can disable model expansion by default

            // Set a default "SmartOrdering API" group to be selected in the dropdown
            options.DocExpansion(DocExpansion.List);
            // options.RoutePrefix = string.Empty; // Swagger UI will be accessible at the root URL
            options.RoutePrefix = "swagger"; // Ensure this is not set to index.html or blank

            options.OAuthClientId(configuration["AuthServer:SwaggerClientId"]);
            options.OAuthClientSecret(configuration["AuthServer:SwaggerClientSecret"]);
            options.OAuthUsePkce();

            // Show the request duration in Swagger UI
            options.DisplayRequestDuration();
        });
        app.UseAuditing();
        app.UseAbpSerilogEnrichers();
        app.UseConfiguredEndpoints(options =>
        {
            // redirect to swagger
            options.MapGet("/", context =>
            {
                // Redirect to the BackOffice
                var url = configuration["App:BackOfficeUrl"];
                context.Response.Redirect(url ?? "/swagger");
                return Task.CompletedTask;
            });
        });
    }
}