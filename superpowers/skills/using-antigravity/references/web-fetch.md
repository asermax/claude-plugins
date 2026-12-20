# Web Fetch with Antygravity CLI

Use Antygravity CLI to fetch and analyze content from any URL: articles, documentation, blog posts, or web pages.

## Critical Requirement

**MUST use `--dangerously-skip-permissions` mode.** Web fetching requires web_fetch tool, which needs automatic approval via `--dangerously-skip-permissions`.

## Command Syntax

```bash
agy --dangerously-skip-permissions -p "Your prompt about https://example.com/page"
```

## Common Use Cases

### Summarize Article

```bash
agy --dangerously-skip-permissions -p "Summarize this article: https://example.com/blog/post"
```

### Extract Specific Information

```bash
agy --dangerously-skip-permissions -p "From https://docs.example.com/api, extract all the authentication methods"
```

### Analyze Documentation

```bash
agy --dangerously-skip-permissions -p "What are the main features described at https://product.com/features?"
```

### Compare Pages

```bash
agy --dangerously-skip-permissions -p "Compare the approaches in https://blog1.com/article and https://blog2.com/article"
```

### Research and Synthesis

```bash
agy --dangerously-skip-permissions -p "Read these three articles and identify common themes: https://site1.com/a, https://site2.com/b, https://site3.com/c"
```

## Output Formatting

For clean, parseable output:

```bash
agy --dangerously-skip-permissions -p "Summarize https://example.com/article" --output-format text
```

## What Antygravity Accesses

Antygravity fetches the web page via web_fetch and can access:
- Page HTML content
- Visible text
- Page metadata
- Links and structure

Antygravity converts HTML to readable format and analyzes the content.

## Supported URL Types

Works with any publicly accessible URL:

```bash
# Blog posts
agy --dangerously-skip-permissions -p "Summarize https://blog.example.com/my-post"

# Documentation
agy --dangerously-skip-permissions -p "Extract code examples from https://docs.lib.com/guide"

# News articles
agy --dangerously-skip-permissions -p "What are the key points in https://news.com/article"

# Product pages
agy --dangerously-skip-permissions -p "List features from https://product.com/pricing"

# GitHub repositories
agy --dangerously-skip-permissions -p "Summarize the README at https://github.com/user/repo"
```

## Example Full Workflows

### Research Workflow

```bash
# Collect information from multiple sources
agy --dangerously-skip-permissions -p "Read these documentation pages and create a comparison table of their rate limits: https://api1.com/docs, https://api2.com/docs, https://api3.com/docs" --output-format text
```

### Documentation Extraction

```bash
# Extract specific information
agy --dangerously-skip-permissions -p "From https://framework.com/docs/config, extract all available configuration options and their default values"
```

### Content Analysis

```bash
# Analyze writing or content
agy --dangerously-skip-permissions -p "Analyze the writing style and main arguments in https://blog.com/opinion-piece"
```

### Quick Facts

```bash
# Get quick answers
agy --dangerously-skip-permissions -p "What is the release date mentioned at https://product.com/announcement?"
```

## Advanced Usage

### Structured Extraction

```bash
agy --dangerously-skip-permissions -p "From https://recipe.com/chocolate-cake, extract in JSON format: ingredients (list), prep time, cook time, difficulty level"
```

### Multi-Step Analysis

```bash
# First get overview
agy --dangerously-skip-permissions -p "What are the main sections covered in https://guide.com/tutorial?"

# Then dive deeper
agy --dangerously-skip-permissions -p "From https://guide.com/tutorial section 3, explain the authentication flow in detail"
```

## Best Practices

1. **Be specific** - Ask for particular information rather than "summarize everything"
2. **Use --output-format text** - For cleaner output when parsing results
3. **Verify critical information** - Web content may be outdated or incorrect
4. **Respect robots.txt** - Don't fetch pages that prohibit automated access
5. **Chain requests** - Build on previous answers for multi-step research

## Limitations

- Cannot access pages behind authentication/paywalls
- May struggle with heavily JavaScript-rendered content
- Rate limits may apply for repeated requests
- Some sites may block automated access
- Content freshness depends on when page was last updated

## Difference from Web Search

| Web Fetch | Web Search |
|-----------|------------|
| Fetches specific URL | Searches Google |
| Needs `--dangerously-skip-permissions` | No special flags |
| Analyzes exact page content | Finds and summarizes results |
| Use when you have the URL | Use when you need to find information |
