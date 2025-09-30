using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartOrdering.Migrations
{
    /// <inheritdoc />
    public partial class UpdateWinningDrawEntity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AppWinningDraws_AppMembers_MemberId",
                table: "AppWinningDraws");

            migrationBuilder.DropIndex(
                name: "IX_AppWinningDraws_LuckyDrawId",
                table: "AppWinningDraws");

            migrationBuilder.DropIndex(
                name: "IX_AppWinningDraws_MemberId",
                table: "AppWinningDraws");

            migrationBuilder.DropColumn(
                name: "MemberId",
                table: "AppWinningDraws");

            migrationBuilder.AddColumn<Guid>(
                name: "OrderId",
                table: "AppWinningDraws",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppWinningDraws_LuckyDrawId_OrderId",
                table: "AppWinningDraws",
                columns: new[] { "LuckyDrawId", "OrderId" },
                unique: true,
                filter: "[OrderId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_AppWinningDraws_OrderId",
                table: "AppWinningDraws",
                column: "OrderId");

            migrationBuilder.AddForeignKey(
                name: "FK_AppWinningDraws_AppOrders_OrderId",
                table: "AppWinningDraws",
                column: "OrderId",
                principalTable: "AppOrders",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AppWinningDraws_AppOrders_OrderId",
                table: "AppWinningDraws");

            migrationBuilder.DropIndex(
                name: "IX_AppWinningDraws_LuckyDrawId_OrderId",
                table: "AppWinningDraws");

            migrationBuilder.DropIndex(
                name: "IX_AppWinningDraws_OrderId",
                table: "AppWinningDraws");

            migrationBuilder.DropColumn(
                name: "OrderId",
                table: "AppWinningDraws");

            migrationBuilder.AddColumn<Guid>(
                name: "MemberId",
                table: "AppWinningDraws",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.CreateIndex(
                name: "IX_AppWinningDraws_LuckyDrawId",
                table: "AppWinningDraws",
                column: "LuckyDrawId");

            migrationBuilder.CreateIndex(
                name: "IX_AppWinningDraws_MemberId",
                table: "AppWinningDraws",
                column: "MemberId");

            migrationBuilder.AddForeignKey(
                name: "FK_AppWinningDraws_AppMembers_MemberId",
                table: "AppWinningDraws",
                column: "MemberId",
                principalTable: "AppMembers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
