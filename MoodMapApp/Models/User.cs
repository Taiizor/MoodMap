namespace MoodMapApp.Models;

public class User
{
    public Guid Id { get; set; }
    public string? Nickname { get; set; }
    public string? CountryCode { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? LastCheckinAt { get; set; }
    public ICollection<MoodCheckin> MoodCheckins { get; set; } = new List<MoodCheckin>();
}
