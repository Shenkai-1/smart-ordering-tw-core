using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartOrdering.Migrations
{
    /// <inheritdoc />
    public partial class UpdateOrderDetailEntity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Note",
                table: "AppOrders");

            migrationBuilder.AddColumn<string>(
                name: "Note",
                table: "AppOrderItems",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Note",
                table: "AppOrderItems");

            migrationBuilder.AddColumn<string>(
                name: "Note",
                table: "AppOrders",
                type: "nvarchar(max)",
                nullable: true);
        }
    }
}
