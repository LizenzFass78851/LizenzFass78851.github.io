# LizenzFass78851.github.io

Static GitHub profile website with live repository data.

> [!WARNING]
> This website loads its content live through public GitHub APIs. During API outages,
> maintenance, connectivity issues, or when an API rate limit is reached, repositories,
> statistics, and subpages may be temporarily unavailable.

## Pages

- **German:** [`de/`](./de/)
- **English:** [`en/`](./en/)
- **Repository overview:** Repositories, language filters, search, and grid/list views
- **Repository details:** License, languages, topics, branches, releases, contributors, stars, forks, and issues
- **Language distribution:** Active public repositories grouped by primary language
- **GitHub Actions:** Latest public workflow runs from active repositories

## Features

- Automatic browser-language detection on the main page
- Fork repositories are displayed
- Archived repositories are filtered out
- Live public repository, profile, and gist data
- GitHub API data loads after explicit consent, stored for 30 minutes and revocable at any time
- Stars, forks, and open issues
- Search and language filters
- GitHub links for repositories, gists, and Actions

## File structure

- `index.html` detects the browser language and redirects to German or English
- `pages/languages.html`, `pages/actions.html`, `pages/repository.html`, and `pages/tools.html` contain the secondary pages
- `pages/tools.html` provides pull request analysis, changed-file views, patch links, diffs, and downloads
- `assets/css/` contains the shared responsive styling
- `assets/js/` contains the shared page scripts
- `assets/images/` contains the favicons
- `assets/locales/` contains the German and English translations

## Data sources

The website uses public GitHub REST API endpoints for user, repository, language,
branch, release, contributor, and Actions data. Automatic API requests start only
after consent; the choice is stored for 30 minutes and can be revoked at any time.

Unauthenticated requests are subject to GitHub API rate limits. Private data,
repository traffic, and clone statistics are not available on GitHub Pages without authentication.

## License

The website source code is licensed under the [MIT License](./LICENSE).
GitHub data, repository content, and third-party assets remain subject to their respective
licenses and terms.
