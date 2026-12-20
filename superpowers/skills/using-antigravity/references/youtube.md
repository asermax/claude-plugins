# YouTube Video Analysis with Antygravity CLI

Use Antygravity CLI to summarize YouTube videos, extract key points, and get information from video content without watching.

## Critical Requirement

**MUST use `--dangerously-skip-permissions` mode.** YouTube access requires web_fetch tool, which needs automatic approval via `--dangerously-skip-permissions`.

## Command Syntax

```bash
agy --dangerously-skip-permissions -p "Your prompt about https://youtube.com/watch?v=VIDEO_ID"
```

## Common Use Cases

### Summarize Video

```bash
agy --dangerously-skip-permissions -p "Summarize this YouTube video: https://youtube.com/watch?v=dQw4w9WgXcQ"
```

### Extract Key Points

```bash
agy --dangerously-skip-permissions -p "List the main points from https://youtube.com/watch?v=abc123"
```

### Get Specific Information

```bash
agy --dangerously-skip-permissions -p "What is the main thesis of the video at https://youtube.com/watch?v=xyz789?"
```

### Technical Content

```bash
agy --dangerously-skip-permissions -p "Summarize the tutorial at https://youtube.com/watch?v=tutorial123 and list the steps covered"
```

### Compare Videos

```bash
agy --dangerously-skip-permissions -p "Compare these two videos: https://youtube.com/watch?v=vid1 and https://youtube.com/watch?v=vid2"
```

## Output Formatting

For clean, parseable output:

```bash
agy --dangerously-skip-permissions -p "Summarize https://youtube.com/watch?v=abc" --output-format text
```

## What Antygravity Accesses

Antygravity fetches the YouTube page via web_fetch and can access:
- Video title
- Video description
- Metadata (upload date, channel, etc.)
- Page content

**Note:** Antygravity accesses the YouTube page metadata, not the actual video frames or audio. Summaries are based on title, description, and available text content.

## Prompt Wording Tips

**Detail level:**
- Use "in detail" or "detailed summary" for more comprehensive information
- Use "briefly" for quick summaries
- Different wording produces similar results - the content is limited by available metadata

**Limitation - No Transcriptions:**
Antygravity **cannot provide video transcriptions** with timestamps. It only accesses page metadata (title, description, chapters) via web_fetch, not the actual audio/video content.

```bash
# Works - uses available metadata
agy --dangerously-skip-permissions -p "Summarize https://youtube.com/watch?v=abc"

# Does NOT work - cannot transcribe
agy --dangerously-skip-permissions -p "Give me a transcription with timestamps of https://youtube.com/watch?v=abc"
```

## URL Formats Supported

All standard YouTube URL formats work:

```bash
# Standard format
https://www.youtube.com/watch?v=VIDEO_ID

# Short format
https://youtu.be/VIDEO_ID

# Mobile format
https://m.youtube.com/watch?v=VIDEO_ID
```

## Example Full Workflow

```bash
# Get quick summary
agy --dangerously-skip-permissions -p "Give me a 2-sentence summary of https://youtube.com/watch?v=abc123"

# Extract detailed information
agy --dangerously-skip-permissions -p "From https://youtube.com/watch?v=tutorial456, extract: 1) main topic, 2) key tools mentioned, 3) target audience" --output-format text

# Research workflow
agy --dangerously-skip-permissions -p "I'm researching JavaScript frameworks. Summarize these videos and identify common themes: https://youtube.com/watch?v=react123, https://youtube.com/watch?v=vue456, https://youtube.com/watch?v=angular789"
```

## Best Practices

1. **Be specific in prompts** - Ask for particular information rather than generic summaries
2. **Use --output-format text** - For cleaner output when parsing results
3. **Combine with other tasks** - Chain YouTube analysis with other Antygravity operations
4. **Verify critical info** - Summaries are based on metadata; verify important details

## Limitations

- Antygravity accesses page metadata, not actual video content
- Transcripts may not be available for all videos
- Recent uploads may have limited metadata
- Private or age-restricted videos may not be accessible
