using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartOrdering.Migrations
{
    /// <inheritdoc />
    public partial class AddOrderAndPaymentEntity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppVirtualAwards",
                type: "nvarchar(128)",
                maxLength: 128,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Code",
                table: "AppTables",
                type: "nvarchar(128)",
                maxLength: 128,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Number",
                table: "AppSerialNumbers",
                type: "nvarchar(10)",
                maxLength: 10,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppReceipts",
                type: "nvarchar(128)",
                maxLength: 128,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppPromotions",
                type: "nvarchar(128)",
                maxLength: 128,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppProducts",
                type: "nvarchar(128)",
                maxLength: 128,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppMembers",
                type: "nvarchar(128)",
                maxLength: 128,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(250)",
                oldMaxLength: 250,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppMaterials",
                type: "nvarchar(128)",
                maxLength: 128,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppLuckyDraws",
                type: "nvarchar(128)",
                maxLength: 128,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppCategories",
                type: "nvarchar(128)",
                maxLength: 128,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.CreateTable(
                name: "AppOrders",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Number = table.Column<int>(type: "int", maxLength: 10, nullable: false),
                    Location = table.Column<int>(type: "int", nullable: false),
                    Type = table.Column<int>(type: "int", nullable: false),
                    TableId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    TableCode = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    MemberId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    TotalAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    Note = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatorId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    LastModificationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastModifierId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppOrders", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AppOrders_AppMembers_MemberId",
                        column: x => x.MemberId,
                        principalTable: "AppMembers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_AppOrders_AppTables_TableId",
                        column: x => x.TableId,
                        principalTable: "AppTables",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "AppPayments",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    OrderId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    MemberId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Method = table.Column<int>(type: "int", nullable: false),
                    Amount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Date = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatorId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    LastModificationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastModifierId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppPayments", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "AppOrderItems",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    OrderId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProductId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Quantity = table.Column<int>(type: "int", nullable: false),
                    Price = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatorId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    LastModificationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastModifierId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppOrderItems", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AppOrderItems_AppOrders_OrderId",
                        column: x => x.OrderId,
                        principalTable: "AppOrders",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_AppOrderItems_AppProducts_ProductId",
                        column: x => x.ProductId,
                        principalTable: "AppProducts",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AppWalletTopups_CreationTime",
                table: "AppWalletTopups",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppWallets_CreationTime",
                table: "AppWallets",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppVirtualAwards_CreationTime",
                table: "AppVirtualAwards",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppTables_CreationTime",
                table: "AppTables",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppSerialNumbers_CreationTime",
                table: "AppSerialNumbers",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppReceipts_CreationTime",
                table: "AppReceipts",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppPromotions_CreationTime",
                table: "AppPromotions",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppProducts_CreationTime",
                table: "AppProducts",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppProductMaterials_CreationTime",
                table: "AppProductMaterials",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppMaterials_CreationTime",
                table: "AppMaterials",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppLuckyDraws_CreationTime",
                table: "AppLuckyDraws",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppLanguages_CreationTime",
                table: "AppLanguages",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppCategories_CreationTime",
                table: "AppCategories",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppOrderItems_CreationTime",
                table: "AppOrderItems",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppOrderItems_OrderId",
                table: "AppOrderItems",
                column: "OrderId");

            migrationBuilder.CreateIndex(
                name: "IX_AppOrderItems_ProductId",
                table: "AppOrderItems",
                column: "ProductId");

            migrationBuilder.CreateIndex(
                name: "IX_AppOrders_CreationTime",
                table: "AppOrders",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppOrders_MemberId",
                table: "AppOrders",
                column: "MemberId");

            migrationBuilder.CreateIndex(
                name: "IX_AppOrders_TableId",
                table: "AppOrders",
                column: "TableId");

            migrationBuilder.CreateIndex(
                name: "IX_AppPayments_CreationTime",
                table: "AppPayments",
                column: "CreationTime");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AppOrderItems");

            migrationBuilder.DropTable(
                name: "AppPayments");

            migrationBuilder.DropTable(
                name: "AppOrders");

            migrationBuilder.DropIndex(
                name: "IX_AppWalletTopups_CreationTime",
                table: "AppWalletTopups");

            migrationBuilder.DropIndex(
                name: "IX_AppWallets_CreationTime",
                table: "AppWallets");

            migrationBuilder.DropIndex(
                name: "IX_AppVirtualAwards_CreationTime",
                table: "AppVirtualAwards");

            migrationBuilder.DropIndex(
                name: "IX_AppTables_CreationTime",
                table: "AppTables");

            migrationBuilder.DropIndex(
                name: "IX_AppSerialNumbers_CreationTime",
                table: "AppSerialNumbers");

            migrationBuilder.DropIndex(
                name: "IX_AppReceipts_CreationTime",
                table: "AppReceipts");

            migrationBuilder.DropIndex(
                name: "IX_AppPromotions_CreationTime",
                table: "AppPromotions");

            migrationBuilder.DropIndex(
                name: "IX_AppProducts_CreationTime",
                table: "AppProducts");

            migrationBuilder.DropIndex(
                name: "IX_AppProductMaterials_CreationTime",
                table: "AppProductMaterials");

            migrationBuilder.DropIndex(
                name: "IX_AppMaterials_CreationTime",
                table: "AppMaterials");

            migrationBuilder.DropIndex(
                name: "IX_AppLuckyDraws_CreationTime",
                table: "AppLuckyDraws");

            migrationBuilder.DropIndex(
                name: "IX_AppLanguages_CreationTime",
                table: "AppLanguages");

            migrationBuilder.DropIndex(
                name: "IX_AppCategories_CreationTime",
                table: "AppCategories");

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppVirtualAwards",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(128)",
                oldMaxLength: 128);

            migrationBuilder.AlterColumn<string>(
                name: "Code",
                table: "AppTables",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(128)",
                oldMaxLength: 128);

            migrationBuilder.AlterColumn<string>(
                name: "Number",
                table: "AppSerialNumbers",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(10)",
                oldMaxLength: 10);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppReceipts",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(128)",
                oldMaxLength: 128);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppPromotions",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(128)",
                oldMaxLength: 128);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppProducts",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(128)",
                oldMaxLength: 128);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppMembers",
                type: "nvarchar(250)",
                maxLength: 250,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(128)",
                oldMaxLength: 128);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppMaterials",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(128)",
                oldMaxLength: 128);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppLuckyDraws",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(128)",
                oldMaxLength: 128);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppCategories",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(128)",
                oldMaxLength: 128);
        }
    }
}
