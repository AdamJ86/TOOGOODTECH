# Key lookup order: -ApiKey, then the YOUTUBE_API_KEY environment variable, then
# YOUTUBE_API_KEY= in a .env file (-EnvFile, else .env next to this script, else
# Desktop\MediaKit\.env in your user folder). The key is never written to the site.
param(
  [string]$ApiKey = $env:YOUTUBE_API_KEY,
  [string]$EnvFile
)

$ErrorActionPreference = 'Stop'

function Read-DotEnvValue([string]$path, [string]$name) {
  foreach ($line in Get-Content -LiteralPath $path -Encoding UTF8) {
    $trimmed = $line.Trim()
    if ($trimmed -eq '' -or $trimmed.StartsWith('#')) { continue }
    $match = [regex]::Match($trimmed, '^(?:export\s+)?' + [regex]::Escape($name) + '\s*=\s*(.*)$')
    if ($match.Success) { return $match.Groups[1].Value.Trim().Trim('"').Trim("'") }
  }
  return $null
}

if ([string]::IsNullOrWhiteSpace($ApiKey)) {
  $candidates = if ($EnvFile) { @($EnvFile) } else {
    @((Join-Path $PSScriptRoot '.env'), (Join-Path $HOME 'Desktop\MediaKit\.env'))
  }
  foreach ($candidate in $candidates) {
    if (-not (Test-Path -LiteralPath $candidate)) { continue }
    $ApiKey = Read-DotEnvValue $candidate 'YOUTUBE_API_KEY'
    if (-not [string]::IsNullOrWhiteSpace($ApiKey)) {
      Write-Host ('Using YOUTUBE_API_KEY from ' + $candidate)
      break
    }
  }
}

if ([string]::IsNullOrWhiteSpace($ApiKey)) {
  throw 'No API key found. Pass -ApiKey, set YOUTUBE_API_KEY, or add YOUTUBE_API_KEY=... to a .env file (see the top of this script).'
}

$channelId = 'UCHPes4lqVxxQ0KG8mNfGcAw'
$uploadsPlaylist = 'UUHPes4lqVxxQ0KG8mNfGcAw'
$outputPath = Join-Path $PSScriptRoot 'channel-data.json'

function Get-IsoDurationSeconds([string]$duration) {
  $match = [regex]::Match($duration, '^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$')
  if (-not $match.Success) { return 0 }
  return ([int]$match.Groups[1].Value * 3600) + ([int]$match.Groups[2].Value * 60) + [int]$match.Groups[3].Value
}

# Read as UTF-8 explicitly: Windows PowerShell 5.1 otherwise assumes the ANSI
# code page and garbles characters such as em dashes on every run.
$existing = [System.IO.File]::ReadAllText($outputPath, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$channelUri = 'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=' + $channelId + '&key=' + $ApiKey
$playlistUri = 'https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&playlistId=' + $uploadsPlaylist + '&maxResults=30&key=' + $ApiKey

$channel = (Invoke-RestMethod -Uri $channelUri).items[0]
$playlistItems = (Invoke-RestMethod -Uri $playlistUri).items
$videoIds = ($playlistItems | ForEach-Object { $_.contentDetails.videoId }) -join ','
$videosUri = 'https://www.googleapis.com/youtube/v3/videos?part=statistics,contentDetails&id=' + $videoIds + '&key=' + $ApiKey
$videoItems = (Invoke-RestMethod -Uri $videosUri).items
$videoById = @{}
foreach ($video in $videoItems) { $videoById[$video.id] = $video }

$recentVideos = @()
foreach ($entry in $playlistItems) {
  $video = $videoById[$entry.contentDetails.videoId]
  if ($null -eq $video) { continue }
  $seconds = Get-IsoDurationSeconds $video.contentDetails.duration
  if ($seconds -lt 180 -or $seconds -gt 1800) { continue }
  $recentVideos += [ordered]@{
    id = $video.id
    title = $entry.snippet.title
    publishedAt = $entry.contentDetails.videoPublishedAt
    views = [int64]$video.statistics.viewCount
    likes = [int64]$video.statistics.likeCount
    comments = [int64]$video.statistics.commentCount
    duration = $video.contentDetails.duration
  }
  if ($recentVideos.Count -ge 6) { break }
}

$campaignId = $existing.brandProof.featuredCampaign.videoId
$campaignVideo = $null
if ($campaignId) {
  # Fetch the campaign video directly: it can be older than the latest uploads,
  # and its title is taken fresh from YouTube rather than carried over.
  $campaignUri = 'https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=' + $campaignId + '&key=' + $ApiKey
  $campaignVideo = (Invoke-RestMethod -Uri $campaignUri).items | Select-Object -First 1
}
$featuredCampaign = $existing.brandProof.featuredCampaign
if ($null -ne $campaignVideo) {
  $featuredCampaign.title = $campaignVideo.snippet.title
  $featuredCampaign.views = [int64]$campaignVideo.statistics.viewCount
  $featuredCampaign.likes = [int64]$campaignVideo.statistics.likeCount
  $featuredCampaign.comments = [int64]$campaignVideo.statistics.commentCount
}

$payload = [ordered]@{
  schemaVersion = 1
  source = 'YouTube Data API v3'
  channelId = $channelId
  handle = '@toogoodtech'
  fetchedAt = (Get-Date).ToUniversalTime().ToString('o')
  public = [ordered]@{
    title = $channel.snippet.title
    subscriberCount = [int64]$channel.statistics.subscriberCount
    viewCount = [int64]$channel.statistics.viewCount
    videoCount = [int64]$channel.statistics.videoCount
  }
  creatorAnalytics = $existing.creatorAnalytics
  brandProof = [ordered]@{
    paidPartnerships = [int]$existing.brandProof.paidPartnerships
    paidPartnerNames = @($existing.brandProof.paidPartnerNames)
    productCollaborations = [int]$existing.brandProof.productCollaborations
    productCollaborationNames = @($existing.brandProof.productCollaborationNames)
    featuredCampaign = $featuredCampaign
  }
  recentVideos = $recentVideos
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$channelJson = ($payload | ConvertTo-Json -Depth 10)
[System.IO.File]::WriteAllText($outputPath, $channelJson, $utf8NoBom)
Write-Host ('Updated channel-data.json from the official YouTube API at ' + $payload.fetchedAt)

# ---------------------------------------------------------------------------
# The live pages (index.html, media-kit.html, ...) are self-contained bundles:
# each one carries its own gzipped copy of channel-data.json and site-data.js
# and never fetches the files above. Sync those copies so the refresh is live.
# ---------------------------------------------------------------------------

function ConvertTo-GzipBase64([string]$text) {
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($text)
  $buffer = New-Object System.IO.MemoryStream
  $gzip = New-Object System.IO.Compression.GZipStream($buffer, [System.IO.Compression.CompressionMode]::Compress)
  $gzip.Write($bytes, 0, $bytes.Length)
  $gzip.Close()
  return [Convert]::ToBase64String($buffer.ToArray())
}

# 1. Embedded fallback snapshot inside assets/js/site-data.js
$siteDataPath = Join-Path $PSScriptRoot 'assets\js\site-data.js'
$siteData = [System.IO.File]::ReadAllText($siteDataPath, [System.Text.Encoding]::UTF8)
$newline = if ($siteData.Contains("`r`n")) { "`r`n" } else { "`n" }
$fallbackPattern = '(?s)export const FALLBACK = \{.*?\r?\n\};\r?\n'
if (-not [regex]::IsMatch($siteData, $fallbackPattern)) { throw 'Could not find the FALLBACK block in assets/js/site-data.js' }
$fallbackJson = ($channelJson -replace "\r?\n", $newline)
$fallbackEvaluator = [System.Text.RegularExpressions.MatchEvaluator] { param($m) 'export const FALLBACK = ' + $fallbackJson + ';' + $newline }
$siteData = ([regex]$fallbackPattern).Replace($siteData, $fallbackEvaluator, 1)
$dateEvaluator = [System.Text.RegularExpressions.MatchEvaluator] { param($m) 'snapshot dated ' + $payload.fetchedAt + ' and is used' }
$siteData = ([regex]'snapshot dated \S+ and is used').Replace($siteData, $dateEvaluator, 1)
[System.IO.File]::WriteAllText($siteDataPath, $siteData, $utf8NoBom)
Write-Host 'Updated the fallback snapshot in assets/js/site-data.js'

# 2. Gzipped copies embedded in every bundled page
$replacements = @{ channelData = $channelJson; siteDataJs = $siteData }
$bundles = Get-ChildItem -LiteralPath $PSScriptRoot -Filter '*.html' | Where-Object { $_.Name -notlike '*.dc.html' }
foreach ($bundle in $bundles) {
  $html = [System.IO.File]::ReadAllText($bundle.FullName, [System.Text.Encoding]::UTF8)
  $extMatch = [regex]::Match($html, '(?s)<script type="__bundler/ext_resources">(.*?)</script>')
  if (-not $extMatch.Success) { continue }
  $resources = $extMatch.Groups[1].Value | ConvertFrom-Json
  $synced = @()
  foreach ($resource in $resources) {
    if (-not $replacements.ContainsKey($resource.id)) { continue }
    # Manifest entries look like "<uuid>":{"mime":"...","compressed":true,"data":"<base64>"}
    $entryPattern = '"' + [regex]::Escape($resource.uuid) + '"\s*:\s*\{[^{}]*\}'
    $entry = [regex]::Match($html, $entryPattern)
    if (-not $entry.Success) { throw ('Missing bundled resource ' + $resource.id + ' in ' + $bundle.Name) }
    $dataMatch = [regex]::Match($entry.Value, '"data"\s*:\s*"([A-Za-z0-9+/=]*)"')
    $compressed = [regex]::IsMatch($entry.Value, '"compressed"\s*:\s*true')
    $text = $replacements[$resource.id]
    $encoded = if ($compressed) { ConvertTo-GzipBase64 $text } else { [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($text)) }
    $start = $entry.Index + $dataMatch.Groups[1].Index
    $html = $html.Substring(0, $start) + $encoded + $html.Substring($start + $dataMatch.Groups[1].Length)
    $synced += $resource.id
  }
  if ($synced.Count -gt 0) {
    [System.IO.File]::WriteAllText($bundle.FullName, $html, $utf8NoBom)
    Write-Host ('Synced ' + ($synced -join ' + ') + ' into ' + $bundle.Name)
  }
}
Write-Host 'Done. Commit and push the changed files to publish the refresh.'
