# Deployment Guide for Mood Map

## Production Deployment Checklist

### Backend Configuration

1. **Update Connection String** (in `appsettings.json` or environment variables):
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Data Source=/path/to/production/moodmap.db"
     }
   }
   ```

2. **Configure CORS** for production domains (in `Program.cs`):
   ```csharp
   builder.Services.AddCors(options =>
   {
       options.AddDefaultPolicy(policy =>
       {
           policy.WithOrigins("https://yourdomain.com")
                 .AllowAnyMethod()
                 .AllowAnyHeader();
       });
   });
   ```

3. **Set Environment to Production**:
   ```bash
   export ASPNETCORE_ENVIRONMENT=Production
   ```

4. **Build and Publish**:
   ```bash
   dotnet publish -c Release -o ./publish
   ```

### Frontend Configuration

1. **Update API URL** (create `.env.production`):
   ```
   VITE_API_URL=https://api.yourdomain.com/api
   ```

2. **Build for Production**:
   ```bash
   cd clientapp
   npm run build
   ```
   This creates the `dist` folder with production-ready files.

3. **Copy Build to Backend**:
   ```bash
   mkdir -p ../wwwroot
   cp -r dist/* ../wwwroot/
   ```

### Cloudflare Setup (Recommended)

To enable CF-IPCountry header for automatic country detection:

1. Add your site to Cloudflare
2. Enable "IP Geolocation" in Network settings
3. The backend will automatically read the `CF-IPCountry` header

### Database

- SQLite database will be created automatically on first run
- For production, consider backing up `moodmap.db` regularly
- For high traffic, consider migrating to PostgreSQL or SQL Server

### Environment Variables

Set these environment variables:

```bash
ASPNETCORE_ENVIRONMENT=Production
ASPNETCORE_URLS=http://0.0.0.0:5000
ConnectionStrings__DefaultConnection=Data Source=/path/to/moodmap.db
```

### Nginx Configuration (Optional)

If using Nginx as reverse proxy:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection keep-alive;
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Docker (Optional)

Create `Dockerfile`:

```dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
WORKDIR /app
EXPOSE 80

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY ["MoodMapApp/MoodMapApp.csproj", "MoodMapApp/"]
RUN dotnet restore "MoodMapApp/MoodMapApp.csproj"
COPY . .
WORKDIR "/src/MoodMapApp"
RUN dotnet build "MoodMapApp.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "MoodMapApp.csproj" -c Release -o /app/publish

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "MoodMapApp.dll"]
```

### Security Considerations

1. **HTTPS**: Always use HTTPS in production
2. **Rate Limiting**: Current rate limit is 1 check-in per hour - adjust if needed
3. **Database Backups**: Implement regular backup strategy
4. **API Keys**: Keep connection strings and secrets in environment variables
5. **CORS**: Restrict to specific domains in production

### Monitoring

Consider adding:
- Application Insights or similar APM
- Health check endpoints
- Logging (Serilog, NLog)
- Error tracking (Sentry, etc.)

### Performance Optimization

1. Enable response compression
2. Add output caching for statistics endpoints
3. Consider CDN for static frontend assets
4. Implement database indexes (already in place)
5. Add Redis cache for frequently accessed data

## Testing Production Build Locally

1. Build everything:
   ```bash
   cd MoodMapApp/clientapp
   npm run build
   cd ../
   mkdir -p wwwroot
   cp -r clientapp/dist/* wwwroot/
   dotnet build -c Release
   ```

2. Run in production mode:
   ```bash
   ASPNETCORE_ENVIRONMENT=Production dotnet run --configuration Release
   ```

3. Test at http://localhost:5000
