using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartOrdering.Migrations
{
    /// <inheritdoc />
    public partial class AddIsClaimedWinningDrawEntity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsClaimed",
                table: "AppWinningDraws",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsClaimed",
                table: "AppWinningDraws");
        }
    }
}
