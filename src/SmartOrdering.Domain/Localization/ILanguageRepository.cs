/*
 * This file is part of the SmartOrdering namespace.
 */

using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.Domain.Repositories;

namespace SmartOrdering.Localization;

/// <summary>
/// Interface for LanguageRepository.
/// </summary>
public partial interface ILanguageRepository : IRepository<Language>
{
    Task<Language?> FindByCultureNameAsync(string langCultureName);
    Task<List<string>> GetCulturesListAsync();
}