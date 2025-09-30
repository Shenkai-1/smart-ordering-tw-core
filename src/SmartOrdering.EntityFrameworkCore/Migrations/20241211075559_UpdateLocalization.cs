using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartOrdering.Migrations
{
    /// <inheritdoc />
    public partial class UpdateLocalization : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_LocalizationTexts_Languages_LanguageId",
                table: "LocalizationTexts");

            migrationBuilder.DropPrimaryKey(
                name: "PK_LocalizationTexts",
                table: "LocalizationTexts");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Languages",
                table: "Languages");

            migrationBuilder.RenameTable(
                name: "LocalizationTexts",
                newName: "AppLocalizationTexts");

            migrationBuilder.RenameTable(
                name: "Languages",
                newName: "AppLanguages");

            migrationBuilder.RenameIndex(
                name: "IX_LocalizationTexts_LanguageId",
                table: "AppLocalizationTexts",
                newName: "IX_AppLocalizationTexts_LanguageId");

            migrationBuilder.AlterColumn<string>(
                name: "Key",
                table: "AppLocalizationTexts",
                type: "nvarchar(200)",
                maxLength: 200,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "AppLanguages",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "DisplayName",
                table: "AppLanguages",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "CultureName",
                table: "AppLanguages",
                type: "nvarchar(50)",
                maxLength: 50,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AddPrimaryKey(
                name: "PK_AppLocalizationTexts",
                table: "AppLocalizationTexts",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_AppLanguages",
                table: "AppLanguages",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_AppLocalizationTexts_AppLanguages_LanguageId",
                table: "AppLocalizationTexts",
                column: "LanguageId",
                principalTable: "AppLanguages",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AppLocalizationTexts_AppLanguages_LanguageId",
                table: "AppLocalizationTexts");

            migrationBuilder.DropPrimaryKey(
                name: "PK_AppLocalizationTexts",
                table: "AppLocalizationTexts");

            migrationBuilder.DropPrimaryKey(
                name: "PK_AppLanguages",
                table: "AppLanguages");

            migrationBuilder.RenameTable(
                name: "AppLocalizationTexts",
                newName: "LocalizationTexts");

            migrationBuilder.RenameTable(
                name: "AppLanguages",
                newName: "Languages");

            migrationBuilder.RenameIndex(
                name: "IX_AppLocalizationTexts_LanguageId",
                table: "LocalizationTexts",
                newName: "IX_LocalizationTexts_LanguageId");

            migrationBuilder.AlterColumn<string>(
                name: "Key",
                table: "LocalizationTexts",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(200)",
                oldMaxLength: 200);

            migrationBuilder.AlterColumn<string>(
                name: "Name",
                table: "Languages",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50);

            migrationBuilder.AlterColumn<string>(
                name: "DisplayName",
                table: "Languages",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "CultureName",
                table: "Languages",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(50)",
                oldMaxLength: 50);

            migrationBuilder.AddPrimaryKey(
                name: "PK_LocalizationTexts",
                table: "LocalizationTexts",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Languages",
                table: "Languages",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_LocalizationTexts_Languages_LanguageId",
                table: "LocalizationTexts",
                column: "LanguageId",
                principalTable: "Languages",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
