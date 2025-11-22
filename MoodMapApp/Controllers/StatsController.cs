using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MoodMapApp.Data;
using MoodMapApp.DTOs;

namespace MoodMapApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class StatsController : ControllerBase
{
    private readonly MoodMapDbContext _context;

    public StatsController(MoodMapDbContext context)
    {
        _context = context;
    }

    [HttpGet("global")]
    public async Task<ActionResult<GlobalStatsDto>> GetGlobalStats([FromQuery] string range = "today")
    {
        var (start, end) = GetDateRange(range);
        var stats = await GetStatsForRange(null, start, end);
        return Ok(stats);
    }

    [HttpGet("country/{code}")]
    public async Task<ActionResult<CountryStatsDto>> GetCountryStats(string code, [FromQuery] string range = "today")
    {
        var (start, end) = GetDateRange(range);
        var stats = await GetStatsForRange(code, start, end);
        
        return Ok(new CountryStatsDto
        {
            CountryCode = code,
            AverageMood = stats.AverageMood,
            TotalCount = stats.TotalCount,
            Distribution = stats.Distribution
        });
    }

    [HttpGet("map")]
    public async Task<ActionResult<List<MapDataDto>>> GetMapData([FromQuery] string range = "today")
    {
        var (start, end) = GetDateRange(range);
        
        // Get individual check-ins with location data for the map
        var mapData = await _context.MoodCheckins
            .Where(m => m.CreatedAt >= start && m.CreatedAt <= end && m.Latitude.HasValue && m.Longitude.HasValue)
            .Select(m => new MapDataDto
            {
                CountryCode = m.CountryCode,
                City = m.City,
                Latitude = m.Latitude,
                Longitude = m.Longitude,
                AverageMood = m.MoodValue,
                TotalCount = 1,
                Distribution = new Dictionary<int, int> { { m.MoodValue, 1 } }
            })
            .ToListAsync();

        // Also get aggregated country data for countries without precise locations
        var countryData = await _context.MoodCheckins
            .Where(m => m.CreatedAt >= start && m.CreatedAt <= end)
            .GroupBy(m => m.CountryCode)
            .Select(g => new
            {
                CountryCode = g.Key,
                Average = g.Average(m => m.MoodValue),
                Count = g.Count(),
                Moods = g.Select(m => m.MoodValue).ToList(),
                HasPreciseLocation = g.Any(m => m.Latitude.HasValue && m.Longitude.HasValue)
            })
            .ToListAsync();

        // Add country-level data for countries without precise locations
        foreach (var d in countryData.Where(c => !c.HasPreciseLocation))
        {
            mapData.Add(new MapDataDto
            {
                CountryCode = d.CountryCode,
                AverageMood = d.Average,
                TotalCount = d.Count,
                Distribution = d.Moods.GroupBy(m => m).ToDictionary(g => g.Key, g => g.Count())
            });
        }

        return Ok(mapData);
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

    private (DateTime start, DateTime end) GetDateRange(string range)
    {
        var end = DateTime.UtcNow;
        var start = range.ToLower() switch
        {
            "7d" => end.AddDays(-7),
            "30d" => end.AddDays(-30),
            _ => end.Date // today
        };
        return (start, end);
    }
}
