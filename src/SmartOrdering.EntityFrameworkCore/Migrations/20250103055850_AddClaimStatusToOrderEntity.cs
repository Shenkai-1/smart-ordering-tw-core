using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartOrdering.Migrations
{
    /// <inheritdoc />
    public partial class AddClaimStatusToOrderEntity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ExpiryDate",
                table: "AppSerialNumbers");

            migrationBuilder.DropColumn(
                name: "IsExpired",
                table: "AppSerialNumbers");

            migrationBuilder.DropColumn(
                name: "IsUsed",
                table: "AppSerialNumbers");

            migrationBuilder.AddColumn<bool>(
                name: "IsLuckyDrawClaimed",
                table: "AppOrders",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "IsPromotionClaimed",
                table: "AppOrders",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsLuckyDrawClaimed",
                table: "AppOrders");

            migrationBuilder.DropColumn(
                name: "IsPromotionClaimed",
                table: "AppOrders");

            migrationBuilder.AddColumn<DateTime>(
                name: "ExpiryDate",
                table: "AppSerialNumbers",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsExpired",
                table: "AppSerialNumbers",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "IsUsed",
                table: "AppSerialNumbers",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }
    }
}
