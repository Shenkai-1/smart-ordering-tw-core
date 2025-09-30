using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartOrdering.Migrations
{
    /// <inheritdoc />
    public partial class _11RelationshipwithMember : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_AppWallets_MemberId",
                table: "AppWallets");

            migrationBuilder.CreateIndex(
                name: "IX_AppWallets_MemberId",
                table: "AppWallets",
                column: "MemberId",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_AppWallets_MemberId",
                table: "AppWallets");

            migrationBuilder.CreateIndex(
                name: "IX_AppWallets_MemberId",
                table: "AppWallets",
                column: "MemberId");
        }
    }
}
