using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Uow;

namespace SmartOrdering.Materials;

/* Creates initial data that is needed to properly run the application
 * and make client-to-server communication possible.
 */
public class MaterialDataSeedContributor : IDataSeedContributor, ITransientDependency
{
    private readonly IMaterialRepository _materialRepository;
    // private readonly IGuidGenerator _guidGenerator;

    public MaterialDataSeedContributor(IMaterialRepository materialRepository)
    {
        _materialRepository = materialRepository;
        // _guidGenerator = guidGenerator;
    }

    [UnitOfWork]
    public virtual async Task SeedAsync(DataSeedContext context)
    {
        await CreateMaterialItemsAsync();
    }

    private async Task CreateMaterialItemsAsync()
    {
        foreach (var item in _data)
        {
            var material = await _materialRepository.FindAsync(x =>
                item.Code != null &&
                x.Code == item.Code.Trim());

            if (material == null)
            {
                await _materialRepository.InsertAsync(
                    new Material()
                    {
                        Code = item.Code.Trim(),
                        Name = item.Name.Trim(),
                        Quantity = -1,
                        IsUncountable = false,
                        Status = Status.Active
                    }
                );
            }
        }
    }

    public class MaterialInputDto
    {
        public string Code { get; set; } = default!;
        public string Name { get; set; } = default!;
    }

    private readonly List<MaterialInputDto> _data = new List<MaterialInputDto>
    {
        new() { Code = "A001", Name = "蛋         " },
        new() { Code = "A002", Name = "黑胡椒牛柳     " },
        new() { Code = "A003", Name = "蠔油里肌      " },
        new() { Code = "A004", Name = "宮保雞丁      " },
        new() { Code = "A005", Name = "皮蛋瘦肉      " },
        new() { Code = "A006", Name = "沙茶滑蛋牛肉    " },
        new() { Code = "A007", Name = "咖哩牛肉      " },
        new() { Code = "A008", Name = "咖哩雞肉      " },
        new() { Code = "A009", Name = "雞米花       " },
        new() { Code = "A010", Name = "雞排        " },
        new() { Code = "A011", Name = "香腸        " },
        new() { Code = "A012", Name = "小肉豆       " },
        new() { Code = "A013", Name = "辛拉麵       " },
        new() { Code = "A014", Name = "火鍋料       " },
        new() { Code = "A015", Name = "脆薯        " },
        new() { Code = "A016", Name = "雙色起司      " },
        new() { Code = "A017", Name = "甜不辣       " },
        new() { Code = "A018", Name = "雞排        " },
        new() { Code = "A019", Name = "雞塊        " },
        new() { Code = "A020", Name = "雞柳條       " },
        new() { Code = "A022", Name = "厚片        " },
        new() { Code = "A023", Name = "大亨堡       " },
        new() { Code = "A024", Name = "大熱狗       " },
        new() { Code = "A025", Name = "花枝丸       " },
        new() { Code = "A026", Name = "蔥抓餅       " },
        new() { Code = "A027", Name = "小熱狗       " },
        new() { Code = "A028", Name = "一口香腸      " },
        new() { Code = "A029", Name = "洋蔥圈       " },
        new() { Code = "A030", Name = "起司條       " },
        new() { Code = "A031", Name = "貢丸        " },
        new() { Code = "A032", Name = "起司片       " },
        new() { Code = "A033", Name = "厚片        " },
        new() { Code = "A034", Name = "義大利肉醬麵    " },
        new() { Code = "A036", Name = "礦泉水       " },
        new() { Code = "A037", Name = "能量飲(黃)    " },
        new() { Code = "A038", Name = "能量飲(紅)    " },
        new() { Code = "A039", Name = "手工水餃(高麗菜) " },
        new() { Code = "A040", Name = "手工水餃(韭菜)  " },
        new() { Code = "A041", Name = "手工水餃(韓式)  " },
        new() { Code = "A042", Name = "排骨雞麵      " },
        new() { Code = "A043", Name = "滿漢蔥燒牛肉麵   " },
        new() { Code = "A044", Name = "紅燒牛肉湯     " },
        new() { Code = "A045", Name = "番茄牛肉湯     " },
        new() { Code = "A046", Name = "白麵        " },
        new() { Code = "A047", Name = "豚骨拉麵      " },
        new() { Code = "A048", Name = "肉骨茶麵      " },
        new() { Code = "A049", Name = "泡麵        " },
        new() { Code = "A050", Name = "炒包        " },
        new() { Code = "A051", Name = "原味辛拉麵     " },
        new() { Code = "A052", Name = "辣味辛拉麵     " },
        new() { Code = "A053", Name = "意麵        " },
        new() { Code = "A054", Name = "小蔥牛麵      " },
        new() { Code = "A055", Name = "耳機罩       " },
        new() { Code = "A056", Name = "貢丸        " },
    };
}