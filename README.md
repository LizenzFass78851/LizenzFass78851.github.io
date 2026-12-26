# LizenzFass78851.github.io

A bilingual, static GitHub profile website that presents live public GitHub data for **LizenzFass78851**. It provides a searchable repository directory, profile statistics, language insights, workflow activity, repository details, and pull request analysis.

**Website:** [lizenzfass78851.github.io](https://lizenzfass78851.github.io/)  
**Languages:** German and English, with automatic browser-language detection and a manual language switch.

> [!IMPORTANT]
> The site is hosted as a static GitHub Pages website and retrieves public data from the GitHub API in the visitor's browser. GitHub API outages, network problems, or unauthenticated rate limits can temporarily affect data and page availability.

## Features

- **Profile overview:** Live public profile information, repository count, total stars and forks, and public gist count.
- **Repository explorer:** Browse public repositories with search, primary-language filters, and grid or list views.
- **Repository details:** Inspect repository descriptions, license, topics, languages, branches, releases, contributors, stars, forks, and open issues.
- **Language statistics:** Explore active public repositories grouped by their primary programming language.
- **GitHub Actions:** View the latest public workflow runs from active repositories.
- **Pull request tools:** Analyse a pull request, review its changed-file list, and open patches, diffs, and file downloads.
- **Gists and GitHub links:** Navigate directly to public gists, repositories, and workflow runs.
- **Responsive interface:** Shared styling for desktop and mobile layouts.

## Privacy and API access

- GitHub API requests start only after the visitor gives explicit consent.
- The consent choice is stored for 30 minutes and can be revoked at any time.
- The website uses public GitHub API data; it does not provide access to private repositories or other private account information.
- Unauthenticated GitHub API requests are subject to rate limits. If a limit is reached, some live content may not load until requests are available again.

## Pages and navigation

The website includes a profile and repository overview, language statistics, recent GitHub Actions activity, individual repository details, and pull request analysis tools. German and English content is available through the site's language selection and browser-language handling.

Page URLs and language entry points are intentionally not listed here so this documentation remains valid when the site's routing or directory structure changes.

## Project structure

- `pages/` — Secondary website pages and views.
- `assets/css/` — Shared responsive styles.
- `assets/js/` — Page logic, GitHub API access, consent handling, statistics, and translations.
- `assets/locales/` — German and English translation files.
- `assets/images/` — Favicons and other image assets.
- `LICENSE` — MIT license for the website source code.

## Data sources and limitations

The site uses public GitHub REST API endpoints for profile, repository, language, branch, release, contributor, gist, issue, pull request, and Actions data. Data is loaded client-side after consent.

Private repository data, repository traffic, and clone statistics are not available through this public, unauthenticated GitHub Pages setup. Availability and freshness depend on GitHub's API and its rate limits.

## License

The website source code is licensed under the [MIT License](./LICENSE). GitHub data, repository content, and third-party assets remain subject to their respective licenses and terms.
