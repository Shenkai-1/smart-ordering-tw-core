using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartOrdering.Migrations
{
    /// <inheritdoc />
    public partial class UpdateOrderEntity3 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "ExpiryDate",
                table: "AppSerialNumbers",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "IsClaimed",
                table: "AppSerialNumbers",
                type: "bit",
                nullable: false,
                defaultValue: false);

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

            migrationBuilder.AddColumn<Guid>(
                name: "PromotionId",
                table: "AppOrders",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "PromotionProductId",
                table: "AppOrders",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SerialNumber",
                table: "AppOrders",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "SerialNumberId",
                table: "AppOrders",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "VirtualAwardId",
                table: "AppOrders",
                type: "uniqueidentifier",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ExpiryDate",
                table: "AppSerialNumbers");

            migrationBuilder.DropColumn(
                name: "IsClaimed",
                table: "AppSerialNumbers");

            migrationBuilder.DropColumn(
                name: "IsExpired",
                table: "AppSerialNumbers");

            migrationBuilder.DropColumn(
                name: "IsUsed",
                table: "AppSerialNumbers");

            migrationBuilder.DropColumn(
                name: "PromotionId",
                table: "AppOrders");

            migrationBuilder.DropColumn(
                name: "PromotionProductId",
                table: "AppOrders");

            migrationBuilder.DropColumn(
                name: "SerialNumber",
                table: "AppOrders");

            migrationBuilder.DropColumn(
                name: "SerialNumberId",
                table: "AppOrders");

            migrationBuilder.DropColumn(
                name: "VirtualAwardId",
                table: "AppOrders");
        }
    }
}
