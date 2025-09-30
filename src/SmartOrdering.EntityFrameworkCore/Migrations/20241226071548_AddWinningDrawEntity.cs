using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartOrdering.Migrations
{
    /// <inheritdoc />
    public partial class AddWinningDrawEntity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AppWinningDraws",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    LuckyDrawId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    WinningItemId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    MemberId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ConcurrencyStamp = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatorId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    LastModificationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastModifierId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AppWinningDraws", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AppWinningDraws_AppLuckyDraws_LuckyDrawId",
                        column: x => x.LuckyDrawId,
                        principalTable: "AppLuckyDraws",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_AppWinningDraws_AppMembers_MemberId",
                        column: x => x.MemberId,
                        principalTable: "AppMembers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_AppWinningDraws_AppProducts_WinningItemId",
                        column: x => x.WinningItemId,
                        principalTable: "AppProducts",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AppWinningDraws_CreationTime",
                table: "AppWinningDraws",
                column: "CreationTime");

            migrationBuilder.CreateIndex(
                name: "IX_AppWinningDraws_LuckyDrawId",
                table: "AppWinningDraws",
                column: "LuckyDrawId");

            migrationBuilder.CreateIndex(
                name: "IX_AppWinningDraws_MemberId",
                table: "AppWinningDraws",
                column: "MemberId");

            migrationBuilder.CreateIndex(
                name: "IX_AppWinningDraws_WinningItemId",
                table: "AppWinningDraws",
                column: "WinningItemId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AppWinningDraws");
        }
    }
}
