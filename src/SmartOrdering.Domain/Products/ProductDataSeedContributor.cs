using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using SmartOrdering.Categories;
using SmartOrdering.Materials;
using Volo.Abp.BlobStoring;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Uow;

namespace SmartOrdering.Products;

/* Creates initial data that is needed to properly run the application
 * and make client-to-server communication possible.
 */
public class ProductDataSeedContributor : IDataSeedContributor, ITransientDependency
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IMaterialRepository _materialRepository;
    private readonly IProductMaterialRepository _productMaterialRepository;
    private readonly IBlobContainer _blobContainer;
    // private readonly IGuidGenerator _guidGenerator;

    public ProductDataSeedContributor(
        IProductRepository productRepository,
        ICategoryRepository categoryRepository,
        IMaterialRepository materialRepository,
        IProductMaterialRepository productMaterialRepository,
        IBlobContainer blobContainer)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
        _materialRepository = materialRepository;
        _productMaterialRepository = productMaterialRepository;
        _blobContainer = blobContainer;
        // _guidGenerator = guidGenerator;
    }

    [UnitOfWork]
    public virtual async Task SeedAsync(DataSeedContext context)
    {
        await CreateProductItemsAsync();
    }

    private async Task CreateProductItemsAsync()
    {
        var categories = new List<Category>();
        foreach (var item in _data)
        {
            var category = await _categoryRepository.FirstOrDefaultAsync(x =>
                x.Name == item.Category.Trim());

            if (category == null && categories.All(x => x.Name != item.Category.Trim()))
            {
                var newCategory = new Category()
                {
                    Name = item.Category.Trim(),
                    // Description = group.Key.Trim(),
                    Status = Status.Active
                };

                category = await _categoryRepository.InsertAsync(newCategory, autoSave: true);
                categories.Add(category);
            }
            else if (category == null)
            {
                category = categories.First(x => x.Name == item.Category.Trim());
            }


            var product = await _productRepository.FirstOrDefaultAsync(x =>
                x.Name == item.Name.Trim());

            if (product == null)
            {
                var intPrice = int.Parse(item.Price);

                product = await _productRepository.InsertAsync(
                    new Product()
                    {
                        CategoryId = category.Id,
                        Name = item.Name.Trim(),
                        Code = item.Code.Trim(),
                        Price = intPrice,
                        Description = item.Desc,
                        Status = Status.Active
                    },
                    autoSave: true
                );

                // Upload image
                // find the image in the blob container
                var blobName = item.Code.Trim() + ".jpg";
                var blob = await _blobContainer.GetOrNullAsync(blobName);
                if (blob == null)
                {
                    blobName = $"product_{product.Id}";
                    // find physical image from the path Images/Products/
                    var physicalPath = Path.Combine(Directory.GetCurrentDirectory(), "Images/Products/", blobName);
                    if (File.Exists(physicalPath))
                    {
                        // get file extension
                        var extension = Path.GetExtension(physicalPath);
                        blobName += extension;

                        // upload the image to the blob container
                        await _blobContainer.SaveAsync(blobName, File.OpenRead(physicalPath), true);

                        // save the image to the product
                        product.Image = blobName;
                        await _productRepository.UpdateAsync(product, true);
                    }
                }

                await _productRepository.UpdateAsync(product,
                    autoSave: true);

                if (!string.IsNullOrEmpty(item.Item1))
                {
                    var material1 = await _materialRepository.FindAsync(x =>
                        x.Code == item.Item1.Trim());
                    if (material1 != null)
                    {
                        await _productMaterialRepository.InsertAsync(
                            new ProductMaterial()
                            {
                                ProductId = product.Id,
                                MaterialId = material1.Id
                            },
                            autoSave: true
                        );
                    }
                }

                if (!string.IsNullOrEmpty(item.Item2))
                {
                    var material2 = await _materialRepository.FindAsync(x =>
                        x.Code == item.Item2.Trim());
                    if (material2 != null)
                    {
                        await _productMaterialRepository.InsertAsync(
                            new ProductMaterial()
                            {
                                ProductId = product.Id,
                                MaterialId = material2.Id,
                                Quantity = 1
                            },
                            autoSave: true
                        );
                    }
                }

                if (!string.IsNullOrEmpty(item.Item3))
                {
                    var material3 = await _materialRepository.FindAsync(x =>
                        x.Code == item.Item3.Trim());
                    if (material3 != null)
                    {
                        await _productMaterialRepository.InsertAsync(
                            new ProductMaterial()
                            {
                                ProductId = product.Id,
                                MaterialId = material3.Id,
                                Quantity = 1
                            },
                            autoSave: true
                        );
                    }
                }
            }
            else
            {
                // update Product-Material
                if (!string.IsNullOrEmpty(item.Item1))
                {
                    var material1 = await _materialRepository.FindAsync(x =>
                        x.Code == item.Item1.Trim());
                    if (material1 != null)
                    {
                        var productMaterial = await _productMaterialRepository.FirstOrDefaultAsync(x =>
                            x.ProductId == product.Id && x.MaterialId == material1.Id);
                        if (productMaterial == null)
                        {
                            await _productMaterialRepository.InsertAsync(
                                new ProductMaterial()
                                {
                                    ProductId = product.Id,
                                    MaterialId = material1.Id,
                                    Quantity = 1
                                },
                                autoSave: true
                            );
                        }
                    }
                }

                // update Product-Material
                if (!string.IsNullOrEmpty(item.Item2))
                {
                    var material2 = await _materialRepository.FindAsync(x =>
                        x.Code == item.Item2.Trim());
                    if (material2 != null)
                    {
                        var productMaterial = await _productMaterialRepository.FirstOrDefaultAsync(x =>
                            x.ProductId == product.Id && x.MaterialId == material2.Id);
                        if (productMaterial == null)
                        {
                            await _productMaterialRepository.InsertAsync(
                                new ProductMaterial()
                                {
                                    ProductId = product.Id,
                                    MaterialId = material2.Id,
                                    Quantity = 1
                                },
                                autoSave: true
                            );
                        }
                    }
                }

                // update Product-Material
                if (!string.IsNullOrEmpty(item.Item3))
                {
                    var material3 = await _materialRepository.FindAsync(x =>
                        x.Code == item.Item3.Trim());
                    if (material3 != null)
                    {
                        var productMaterial = await _productMaterialRepository.FirstOrDefaultAsync(x =>
                            x.ProductId == product.Id && x.MaterialId == material3.Id);
                        if (productMaterial == null)
                        {
                            await _productMaterialRepository.InsertAsync(
                                new ProductMaterial()
                                {
                                    ProductId = product.Id,
                                    MaterialId = material3.Id
                                },
                                autoSave: true
                            );
                        }
                    }
                }


                if (product.Image == null)
                {
                    // Update images
                    // find the image in the blob container
                    var blobName = $"product_{product.Id}";
                    var blob = await _blobContainer.GetOrNullAsync(blobName);

                    if (blob == null)
                    {
                        // find physical image from the path Images/Products/
                        var _blobName = item.Code.Trim() + ".jpg";
                        var physicalPath = Path.Combine(Directory.GetCurrentDirectory(), "Images/Products/", _blobName);
                        if (File.Exists(physicalPath))
                        {
                            // get file extension
                            var extension = Path.GetExtension(physicalPath);
                            blobName += extension;

                            // upload the image to the blob container
                            await _blobContainer.SaveAsync(blobName, File.OpenRead(physicalPath), true);

                            // save the image to the product
                            product.Image = blobName;
                            await _productRepository.UpdateAsync(product, true);
                        }
                    }
                }
            }
        }
    }


    public class ProductInputDto
    {
        public string Category { get; set; } = default!;
        public string Code { get; set; } = default!;
        public string Name { get; set; } = default!;
        public string Price { get; set; } = default!;
        public string Desc { get; set; } = default!;
        public string Item1 { get; set; } = default!;
        public string Item2 { get; set; } = default!;
        public string Item3 { get; set; } = default!;
    }

    private readonly List<ProductInputDto> _data = new List<ProductInputDto>
    {
        new()
        {
            Category = "飲料", Code = "F6B6-00010", Name = " 熱美式（黑）咖啡", Price = "35", Desc = "", Item1 = "", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "飲料", Code = "40B0-00001", Name = " 熱招牌咖啡(加糖奶)", Price = "40", Desc = "", Item1 = "", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "飲料", Code = "40B0-00002", Name = " 冰美式(黑)咖啡", Price = "35", Desc = "", Item1 = "", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "飲料", Code = "40B0-00003", Name = " 冰招牌咖啡(加糖奶)", Price = "40", Desc = "", Item1 = "", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "飲料", Code = "40B0-00004", Name = " 拿鐵咖啡", Price = "45", Desc = "", Item1 = "", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "飲料", Code = "40B0-00005", Name = " 蜂蜜/榛果/焦糖/香草拿鐵咖啡", Price = "55", Desc = "", Item1 = "",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "飲料", Code = "40B0-00007", Name = " 大杯-拿鐵", Price = "65", Desc = "", Item1 = "", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "其他", Code = "49A5-00010", Name = " 黑白列印", Price = "5", Desc = "", Item1 = "", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "其他", Code = "49A5-00011", Name = " 彩色列印", Price = "15", Desc = "", Item1 = "", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "5CC2-00001", Name = " 黑胡椒牛柳飯", Price = "115", Desc = "黑胡椒牛柳+蛋", Item1 = "A001",
            Item2 = "A002", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "5CC2-00005", Name = " 蠔油里肌飯", Price = "110", Desc = "蠔油里肌+蛋", Item1 = "A001",
            Item2 = "A003", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "5CC2-00006", Name = " 宮保雞丁飯", Price = "120", Desc = "宮保雞丁+蛋", Item1 = "A001",
            Item2 = "A004", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "5CC2-00008", Name = " 皮蛋瘦肉粥", Price = "90", Desc = "皮蛋瘦肉+蛋", Item1 = "A001",
            Item2 = "A005", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "5CC2-00017", Name = " 沙茶滑蛋牛肉飯", Price = "115", Desc = "沙茶滑蛋牛肉+蛋", Item1 = "A001",
            Item2 = "A006", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "5CC2-00020", Name = " 咖哩牛肉飯", Price = "110", Desc = "咖哩牛肉+蛋", Item1 = "A001",
            Item2 = "A007", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "5CC2-00021", Name = " 咖哩雞肉飯", Price = "110", Desc = "咖哩雞肉+蛋", Item1 = "A001",
            Item2 = "A008", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "5CC2-00024", Name = " 雞米花飯", Price = "95", Desc = "雞米花", Item1 = "A009",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "5CC2-00026", Name = " 原味雞排飯", Price = "120", Desc = "雞排", Item1 = "A010",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "5CC2-00027", Name = " 香腸飯", Price = "85", Desc = "香腸", Item1 = "A011", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "5CC2-00028", Name = " 小肉豆飯", Price = "85", Desc = "小肉豆", Item1 = "A012",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "5CC2-00999", Name = " 韓式部隊鍋", Price = "125", Desc = "辛拉麵+ 火鍋料+蛋", Item1 = "A013",
            Item2 = "A014", Item3 = "A001"
        },
        new()
        {
            Category = "點心", Code = "70C2-00002", Name = " 雞米花", Price = "55", Desc = "雞米花", Item1 = "A009", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00003", Name = " 焗烤美國大脆薯", Price = "85", Desc = "脆薯+雙色起司", Item1 = "A015",
            Item2 = "A016", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00004", Name = " 炸甜不辣", Price = "50", Desc = "甜不辣", Item1 = "A017",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00006", Name = " HAHA雞排", Price = "85", Desc = "雞排", Item1 = "A018",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00007", Name = " 麥克大雞塊", Price = "50", Desc = "雞塊", Item1 = "A019",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00009", Name = " 檸檬雞柳條", Price = "50", Desc = "雞柳條", Item1 = "A020",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00011", Name = " 美國大脆薯", Price = "50", Desc = "脆薯", Item1 = "A015",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00013", Name = " 花生厚片", Price = "40", Desc = "厚片", Item1 = "A022", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "其他", Code = "70C2-00015", Name = " 白飯", Price = "15", Desc = "", Item1 = "", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00017", Name = " 大亨堡熱狗", Price = "50", Desc = "大熱狗+大亨堡", Item1 = "A023",
            Item2 = "A024", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00037", Name = " 花枝丸", Price = "50", Desc = "花枝丸", Item1 = "A025", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00043", Name = " 蔥抓餅+蛋", Price = "50", Desc = "蔥抓餅+蛋", Item1 = "A026",
            Item2 = "A001", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00044", Name = " 小熱狗", Price = "50", Desc = "小熱狗", Item1 = "A027", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00045", Name = " 一口香腸", Price = "50", Desc = "一口香腸", Item1 = "A028",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00046", Name = " 小肉豆", Price = "50", Desc = "小肉豆", Item1 = "A012", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "湯品", Code = "70C2-00048", Name = " 青菜蛋花湯", Price = "35", Desc = "蛋", Item1 = "A001", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00049", Name = " 洋蔥圈", Price = "50", Desc = "洋蔥圈", Item1 = "A029", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00052", Name = " 牽絲起司條", Price = "50", Desc = "起司條", Item1 = "A030",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-00060", Name = " 炸貢丸", Price = "50", Desc = "貢丸", Item1 = "A031", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "其他", Code = "70C2-00062", Name = " 加蛋", Price = "15", Desc = "蛋", Item1 = "A001", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "其他", Code = "70C2-00062-1", Name = " 加起司", Price = "15", Desc = "起司片", Item1 = "A032",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01000", Name = " 香蒜厚片", Price = "40", Desc = "厚片", Item1 = "A033", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01001", Name = " 奶油厚片", Price = "40", Desc = "厚片", Item1 = "A033", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01002", Name = " 巧克力厚片", Price = "40", Desc = "厚片", Item1 = "A033",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01003", Name = " 椰香厚片", Price = "40", Desc = "厚片", Item1 = "A033", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01004", Name = " 雙色厚片 - 巧克力+奶油", Price = "45", Desc = "厚片", Item1 = "A033",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01005", Name = " 雙色厚片 - 巧克力+香蒜", Price = "45", Desc = "厚片", Item1 = "A033",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01006", Name = " 雙色厚片 - 巧克力+花生", Price = "45", Desc = "厚片", Item1 = "A033",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01007", Name = " 雙色厚片 - 巧克力+奶酥", Price = "45", Desc = "厚片", Item1 = "A033",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01008", Name = " 雙色厚片 - 奶油+香蒜", Price = "45", Desc = "厚片", Item1 = "A033",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01009", Name = " 雙色厚片 - 奶油+花生", Price = "45", Desc = "厚片", Item1 = "A033",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01010", Name = " 雙色厚片 - 奶油+奶酥", Price = "45", Desc = "厚片", Item1 = "A033",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01011", Name = " 雙色厚片 - 香蒜+奶油", Price = "45", Desc = "厚片", Item1 = "A033",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01012", Name = " 雙色厚片 - 香蒜+花生", Price = "45", Desc = "厚片", Item1 = "A033",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01013", Name = " 雙色厚片 - 香蒜+奶酥", Price = "45", Desc = "厚片", Item1 = "A033",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01014", Name = " 雙色厚片 - 花生+巧克力", Price = "45", Desc = "厚片", Item1 = "A033",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "點心", Code = "70C2-01015", Name = " 雙色厚片 - 花生+奶酥", Price = "45", Desc = "厚片", Item1 = "A033",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "71C4-00001", Name = " 義大利肉醬麵", Price = "80", Desc = "義大利肉醬麵", Item1 = "A034",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "71C4-00003", Name = " 焗烤義大利肉醬麵", Price = "120", Desc = "義大利肉醬麵+雙色起司",
            Item1 = "A034", Item2 = "A016", Item3 = ""
        },
        new()
        {
            Category = "飲料", Code = "7EB8-00001", Name = " 礦泉水", Price = "25", Desc = "礦泉水", Item1 = "A036", Item2 = "",
            Item3 = ""
        },
        new()
        {
            Category = "飲料", Code = "7EB8-00002", Name = " 能量飲-芒鳳梨", Price = "35", Desc = "能量飲(黃)", Item1 = "A037",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "飲料", Code = "7EB8-00003", Name = " 能量飲料-檸檬(紅)", Price = "35", Desc = "能量飲(紅)", Item1 = "A038",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "C7B2-00010", Name = " 手工水餃(高麗菜)", Price = "80", Desc = "手工水餃(高麗菜)", Item1 = "A039",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "C7B2-00011", Name = " 手工水餃(韭菜)", Price = "80", Desc = "手工水餃(韭菜)", Item1 = "A040",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "C7B2-00012", Name = " 手工水餃(韓式)", Price = "80", Desc = "手工水餃(韓式)", Item1 = "A041",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "C7B2-00098", Name = " 炸水餃 (韓式)", Price = "80", Desc = "手工水餃(韓式)", Item1 = "A041",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "C7B2-00098-1", Name = " 炸水餃 (韭菜)", Price = "80", Desc = "手工水餃(韭菜)", Item1 = "A040",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "C7B2-00098-2", Name = " 炸水餃 (高麗菜)", Price = "80", Desc = "手工水餃(高麗菜)",
            Item1 = "A039", Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "D1AD-00002", Name = " 排骨雞麵", Price = "75", Desc = "排骨雞麵+蛋", Item1 = "A042",
            Item2 = "A001", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "D1AD-00003", Name = " 滿漢蔥燒牛肉麵", Price = "100", Desc = "滿漢蔥燒牛肉麵+蛋", Item1 = "A043",
            Item2 = "A001", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "D1AD-00004", Name = " 紅燒牛肉麵", Price = "135", Desc = "紅燒牛肉湯+ 白麵", Item1 = "A044",
            Item2 = "A046", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "D1AD-00005", Name = " 番茄牛肉麵", Price = "150", Desc = "番茄牛肉湯+ 白麵", Item1 = "A045",
            Item2 = "A046", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "D1AD-00009", Name = " 豚骨拉麵", Price = "75", Desc = "豚骨拉麵+蛋", Item1 = "A047",
            Item2 = "A001", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "D1AD-00010", Name = " 肉骨茶麵", Price = "75", Desc = "肉骨茶麵+蛋", Item1 = "A048",
            Item2 = "A001", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "D1AD-00013", Name = " 炒泡麵", Price = "70", Desc = "泡麵+蛋+炒包", Item1 = "A049",
            Item2 = "A001", Item3 = "A050"
        },
        new()
        {
            Category = "主餐", Code = "D1AD-00016", Name = " 韓國起司拉麵-原味", Price = "100", Desc = "原味辛拉麵+蛋+起司片",
            Item1 = "A051", Item2 = "A001", Item3 = "A032"
        },
        new()
        {
            Category = "主餐", Code = "D1AD-00018", Name = " 辛拉麵", Price = "100", Desc = "辛拉麵+蛋", Item1 = "A052",
            Item2 = "A001", Item3 = ""
        },
        new()
        {
            Category = "其他", Code = "D1AD-00019", Name = " 加料-火鍋料", Price = "25", Desc = "火鍋料", Item1 = "A014",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "主餐", Code = "D1AD-00021", Name = " 原味鍋燒意麵", Price = "90", Desc = "意麵+火鍋料+蛋", Item1 = "A053",
            Item2 = "A014", Item3 = "A001"
        },
        new()
        {
            Category = "主餐", Code = "D1AD-00024", Name = " 小蔥牛麵", Price = "75", Desc = "小蔥牛麵+蛋", Item1 = "A054",
            Item2 = "A001", Item3 = ""
        },
        new()
        {
            Category = "其他", Code = "E4A5-00002", Name = " 一次性耳機罩", Price = "10", Desc = "耳機罩", Item1 = "A055",
            Item2 = "", Item3 = ""
        },
        new()
        {
            Category = "湯品", Code = "F6AB-00001", Name = " 貢丸蛋花湯", Price = "35", Desc = "貢丸+蛋", Item1 = "A056",
            Item2 = "A001", Item3 = ""
        },
    };
}