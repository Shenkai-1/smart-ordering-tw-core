using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartOrdering.Migrations
{
    /// <inheritdoc />
    public partial class AddLanguageEntityCashRecon : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_AppLanguages_CreationTime",
                table: "AppLanguages");

            migrationBuilder.CreateTable(
                name: "AppCashReconciliations",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Location = table.Column<int>(type: "int", nullable: false),
                    BalanceStart = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    BalanceEnd = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Domination1 = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    Domination2 = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    Domination3 = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    Domination4 = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    Domination5 = table.Column<decimal>(type: "decimal(18,2)", nullable: true),
                    Status = table.Column<int>(type: "int", nullable: false),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatorId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    LastModificationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastModifierId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppCashReconciliations", x => x.Id);
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AppCashReconciliations");

            migrationBuilder.CreateIndex(
                name: "IX_AppLanguages_CreationTime",
                table: "AppLanguages",
                column: "CreationTime");
        }
    }
}
