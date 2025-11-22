namespace MoodMapApp.Models;

public class MoodCheckin
{
    public Guid Id { get; set; }
    public Guid? UserId { get; set; }
    public int MoodValue { get; set; }
    public string? Tag { get; set; }
    public string CountryCode { get; set; } = string.Empty;
    public string? City { get; set; }
    public double? Latitude { get; set; }
    public double? Longitude { get; set; }
    public DateTime CreatedAt { get; set; }
    public User? User { get; set; }
}
