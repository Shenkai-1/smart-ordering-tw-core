using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartOrdering.Migrations
{
    /// <inheritdoc />
    public partial class UpdateUniqueIndexSerialNumber : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_AppSerialNumbers_VirtualAwardId",
                table: "AppSerialNumbers");

            migrationBuilder.CreateIndex(
                name: "IX_AppSerialNumbers_VirtualAwardId_Number",
                table: "AppSerialNumbers",
                columns: new[] { "VirtualAwardId", "Number" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_AppSerialNumbers_VirtualAwardId_Number",
                table: "AppSerialNumbers");

            migrationBuilder.CreateIndex(
                name: "IX_AppSerialNumbers_VirtualAwardId",
                table: "AppSerialNumbers",
                column: "VirtualAwardId");
        }
    }
}
