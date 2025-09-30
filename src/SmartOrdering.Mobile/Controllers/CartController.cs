using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Volo.Abp.Caching;

namespace SmartOrdering.Mobile.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class CartController : MobileController
{
    private readonly IDistributedCache<CartDto> _cache;
    
    public CartController(IDistributedCache<CartDto> cache)
    {
        _cache = cache;
    }
    
    [HttpGet]
    [Route("get")]
    public async Task<CartDto> GetCartAsync()
    {
        try
        {
            var key = "cart-" + CurrentUser.Id;

            // find cart by key
            var cart = await _cache.GetAsync(key);

            if (cart == null)
            {
                return new CartDto(CurrentUser.Id!.Value);
            }

            return cart!;
        }
        catch (Exception ex)
        {
            throw new Exception(ex.Message);
        }
    }
    
    [HttpPost]
    [Route("add")]
    public async Task<IActionResult> AddToCartAsync([FromBody] CartItemDto input)
    {
        try
        {
            var key = "cart-" + CurrentUser.Id;
            var cart = await _cache.GetAsync(key);

            if (cart == null)
            {
                cart = new CartDto(CurrentUser.Id!.Value);
            }

            var cartItems = cart.Items;

            var existingItem = cartItems.FirstOrDefault(x => x.Id == input.Id);

            if (existingItem != null)
            {
                existingItem.Quantity += input.Quantity;
                // override note    
                existingItem.Note = input.Note;
            }
            else
            {
                cartItems.Add(new CartItemDto
                {
                    Id = input.Id,
                    Name = input.Name,
                    Price = input.Price,
                    Quantity = input.Quantity,
                    Note = input.Note
                });
            }
            
            if(cartItems.Count > 0)
            {
                cart.Items = cartItems;
                await _cache.SetAsync(key, cart);
            }

            return Ok(1);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
    
    // remove cart
    [HttpPost]
    [Route("remove")]
    public async Task<IActionResult> RemoveFromCartAsync([FromBody] CartItemDto input)
    {
        try
        {
            var key = "cart-" + CurrentUser.Id;
            var cart = await _cache.GetAsync(key);

            if (cart == null)
            {
                return Ok(1);
            }

            var cartItems = cart.Items;

            var existingItem = cartItems.FirstOrDefault(x => x.Id == input.Id);

            if (existingItem != null)
            {
                cartItems.Remove(existingItem);
            }
            
            cart.Items = cartItems;
            await _cache.SetAsync(key, cart);

            return Ok(1);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
    
    // clear cart
    [HttpPost]
    [Route("clear")]
    public async Task<IActionResult> ClearCartAsync()
    {
        try
        {
            var key = "cart-" + CurrentUser.Id;
            await _cache.RemoveAsync(key);

            return Ok(1);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
    
}

public class CartDto 
{
    public Guid UserId { get; set; }
    public List<CartItemDto> Items { get; set; } = default!;
    
    public CartDto(Guid userId)
    {
        UserId = userId;
        Items = new List<CartItemDto>();
    }
}

public class CartItemDto 
{
    public Guid Id { get; set; }
    public string Name { get; set; } = default!;
    public decimal Price { get; set; }
    public int Quantity { get; set; }
    public string? Note { get; set; }
}