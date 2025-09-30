namespace SmartOrdering;

public static class SmartOrderingDomainErrorCodes
{
    /* You can add your business exception error codes here, as constants */

    // Example:
    // public const string MyBusinessException = "SmartOrdering:0001";

    // Default
    public const string AlreadyExists = "AlreadyExists";
    public const string EntityAlreadyExists = "EntityNameAlreadyExists";
    public const string EntityNameAlreadyExists = "EntityNameAlreadyExists";
    public const string EntityNameCannotBeEmpty = "EntityNameCannotBeEmpty";
    public const string EntityNameTooLong = "EntityNameTooLong";
    public const string EntityImageTooLarge = "EntityImageTooLarge";
    public const string EntityPriceCannotBeNegative = "EntityPriceCannotBeNegative";
    public const string EntityQuantityCannotBeNegative = "EntityQuantityCannotBeNegative";
    public const string EntityParentCannotBeNull = "EntityParentCannotBeNull";
    public const string EntityParentDoesNotExist = "EntityParentDoesNotExist";
    public const string EntityParentIsInactive = "EntityParentIsInactive";


    // Category
    // public const string CategoryNameAlreadyExists = "SmartOrdering:Category:0001";
    // public const string CategoryNameCannotBeEmpty = "SmartOrdering:Category:0002";
    // public const string CategoryNameTooLong = "SmartOrdering:Category:0003";
    // public const string CategoryImageTooLarge = "SmartOrdering:Category:0004";
    //
    // // Product
    // public const string ProductNameAlreadyExists = "SmartOrdering:Product:0001";
    // public const string ProductNameCannotBeEmpty = "SmartOrdering:Product:0002";
    // public const string ProductNameTooLong = "SmartOrdering:Product:0003";
    // public const string ProductImageTooLarge = "SmartOrdering:Product:0004";
    // public const string ProductPriceCannotBeNegative = "SmartOrdering:Product:0005";
    // public const string ProductQuantityCannotBeNegative = "SmartOrdering:Product:0006";
    // public const string ProductCategoryCannotBeNull = "SmartOrdering:Product:0007";
    // public const string ProductCategoryDoesNotExist = "SmartOrdering:Product:0008";
    // public const string ProductCategoryIsInactive = "SmartOrdering:Product:0009";
    //
    // // Order
    // public const string OrderQuantityCannotBeNegative = "SmartOrdering:Order:0001";
}