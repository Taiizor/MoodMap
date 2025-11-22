namespace MoodMapApp.DTOs;

public class CheckinRequestDto
{
    public string? UserId { get; set; }
    public int Mood { get; set; }
    public string CountryCode { get; set; } = string.Empty;
    public string? City { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
    public string? Tag { get; set; }
}

public class CheckinResponseDto
{
    public string UserId { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public GlobalStatsDto? GlobalStats { get; set; }
    public CountryStatsDto? CountryStats { get; set; }
}

public class GlobalStatsDto
{
    public double AverageMood { get; set; }
    public int TotalCount { get; set; }
    public Dictionary<int, int> Distribution { get; set; } = new();
}

public class CountryStatsDto
{
    public string CountryCode { get; set; } = string.Empty;
    public double AverageMood { get; set; }
    public int TotalCount { get; set; }
    public Dictionary<int, int> Distribution { get; set; } = new();
}

public class MapDataDto
{
    public string CountryCode { get; set; } = string.Empty;
    public string? City { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
    public double AverageMood { get; set; }
    public int TotalCount { get; set; }
    public Dictionary<int, int> Distribution { get; set; } = new();
}
