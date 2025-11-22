using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MoodMapApp.Data;
using MoodMapApp.DTOs;
using MoodMapApp.Models;

namespace MoodMapApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CheckinsController : ControllerBase
{
    private readonly MoodMapDbContext _context;
    private readonly ILogger<CheckinsController> _logger;

    public CheckinsController(MoodMapDbContext context, ILogger<CheckinsController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpPost]
    public async Task<ActionResult<CheckinResponseDto>> CreateCheckin([FromBody] CheckinRequestDto request)
    {
        if (request.Mood < 1 || request.Mood > 5)
        {
            return BadRequest("Mood value must be between 1 and 5");
        }

        if (string.IsNullOrWhiteSpace(request.CountryCode))
        {
            return BadRequest("Country code is required");
        }

        Guid userId;
        User? user = null;

        if (!string.IsNullOrWhiteSpace(request.UserId) && Guid.TryParse(request.UserId, out var parsedUserId))
        {
            user = await _context.Users.FindAsync(parsedUserId);
        }

        if (user == null)
        {
            userId = Guid.NewGuid();
            user = new User
            {
                Id = userId,
                CountryCode = request.CountryCode,
                CreatedAt = DateTime.UtcNow
            };
            _context.Users.Add(user);
        }
        else
        {
            userId = user.Id;
            
            // Check cooldown (1 hour)
            if (user.LastCheckinAt.HasValue && 
                DateTime.UtcNow - user.LastCheckinAt.Value < TimeSpan.FromHours(1))
            {
                var remainingMinutes = Math.Ceiling((TimeSpan.FromHours(1) - (DateTime.UtcNow - user.LastCheckinAt.Value)).TotalMinutes);
                return BadRequest($"Please wait {remainingMinutes} more minutes before submitting again");
            }
        }

        var checkin = new MoodCheckin
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            MoodValue = request.Mood,
            Tag = request.Tag,
            CountryCode = request.CountryCode,
            City = request.City,
            Latitude = request.Latitude,
            Longitude = request.Longitude,
            CreatedAt = DateTime.UtcNow
        };

        user.LastCheckinAt = DateTime.UtcNow;
        _context.MoodCheckins.Add(checkin);
        await _context.SaveChangesAsync();

        // Get today's stats
        var today = DateTime.UtcNow.Date;
        var globalStats = await GetStatsForRange(null, today, DateTime.UtcNow);
        var countryStats = await GetStatsForRange(request.CountryCode, today, DateTime.UtcNow);

        return Ok(new CheckinResponseDto
        {
            UserId = userId.ToString(),
            Message = "Mood check-in successful!",
            GlobalStats = globalStats,
            CountryStats = new CountryStatsDto
            {
                CountryCode = request.CountryCode,
                AverageMood = countryStats.AverageMood,
                TotalCount = countryStats.TotalCount,
                Distribution = countryStats.Distribution
            }
        });
    }

    private async Task<GlobalStatsDto> GetStatsForRange(string? countryCode, DateTime start, DateTime end)
    {
        var query = _context.MoodCheckins
            .Where(m => m.CreatedAt >= start && m.CreatedAt <= end);

        if (!string.IsNullOrEmpty(countryCode))
        {
            query = query.Where(m => m.CountryCode == countryCode);
        }

        var checkins = await query.ToListAsync();
        
        if (!checkins.Any())
        {
            return new GlobalStatsDto
            {
                AverageMood = 0,
                TotalCount = 0,
                Distribution = new Dictionary<int, int>()
            };
        }

        return new GlobalStatsDto
        {
            AverageMood = checkins.Average(m => m.MoodValue),
            TotalCount = checkins.Count,
            Distribution = checkins
                .GroupBy(m => m.MoodValue)
                .ToDictionary(g => g.Key, g => g.Count())
        };
    }
}
