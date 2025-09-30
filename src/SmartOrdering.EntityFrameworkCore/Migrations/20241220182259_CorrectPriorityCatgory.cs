using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartOrdering.Migrations
{
    /// <inheritdoc />
    public partial class CorrectPriorityCatgory : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Piority",
                table: "AppCategories",
                newName: "Priority");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Priority",
                table: "AppCategories",
                newName: "Piority");
        }
    }
}
