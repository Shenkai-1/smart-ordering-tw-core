// using System;
// using Microsoft.Extensions.Localization;
// using Microsoft.Extensions.Logging;
// using SmartOrdering.Localization;
// using Volo.Abp;
// using Volo.Abp.ExceptionHandling;
// using Volo.Abp.Logging;
//
// namespace SmartOrdering.Exceptions;
//
// public class BusinessException<IBaseEntity> : Exception,
//     IBusinessException,
//     IHasErrorCode,
//     IHasErrorDetails,
//     IHasLogLevel
//     where IBaseEntity : class
// {
//     public string? Code { get; set; }
//
//     public string? Details { get; set; }
//
//     public LogLevel LogLevel { get; set; }
//
//     public BusinessException(IStringLocalizer localizer, 
//         string? code = null, string? message = null,
//         string? details = null, Exception? innerException = null, LogLevel logLevel = LogLevel.Warning)
//         : base(GetLocalizedMessage(message, code, localizer), innerException)
//     {
//         Code = code;
//         Details = details;
//         LogLevel = logLevel;
//     }
//
//     public BusinessException<IBaseEntity> WithData(string name, object value)
//     {
//         Data[name] = value;
//         return this;
//     }
//     
//     private static string? GetLocalizedMessage(string? message, string? code, IStringLocalizer localizer)
//     {
//         if(!string.IsNullOrEmpty(message))
//         {
//             return message;
//         }
//         
//         if(string.IsNullOrEmpty(code))
//         {
//             return null;
//         }
//         
//         return string.Format(localizer[code], localizer[typeof(IBaseEntity).Name]);
//     }
// }

