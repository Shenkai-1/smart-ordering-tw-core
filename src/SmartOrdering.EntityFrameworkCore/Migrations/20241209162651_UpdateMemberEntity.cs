using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartOrdering.Migrations
{
    /// <inheritdoc />
    public partial class UpdateMemberEntity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "UserId",
                table: "AppMembers",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_AppMembers_UserId",
                table: "AppMembers",
                column: "UserId");

            migrationBuilder.AddForeignKey(
                name: "FK_AppMembers_SystemUsers_UserId",
                table: "AppMembers",
                column: "UserId",
                principalTable: "SystemUsers",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AppMembers_SystemUsers_UserId",
                table: "AppMembers");

            migrationBuilder.DropIndex(
                name: "IX_AppMembers_UserId",
                table: "AppMembers");

            migrationBuilder.DropColumn(
                name: "UserId",
                table: "AppMembers");
        }
    }
}
