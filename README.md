# LizenzFass78851.github.io

Zensical-based GitHub profile website with live repository data.

## Development

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r zensical.txt
zensical serve
```

Build the deployable static site with:

```bash
zensical build --clean
```

The generated site is written to `site/`. Pushes to `main` are deployed to GitHub Pages
through `.github/workflows/gh_page.yml`.

The GitHub Actions build uses the Python installation provided by `ubuntu-slim` and caches
Pip packages with `actions/cache` based on `zensical.txt`. The workflow can also be started
manually with `workflow_dispatch`.

> [!WARNING]
> This website loads its content live through public GitHub APIs. During API outages,
> maintenance, connectivity issues, or when an API rate limit is reached, repositories,
> statistics, and subpages may be temporarily unavailable.

## Pages

- **German:** [`docs/de/`](./docs/de/)
- **English:** [`docs/en/`](./docs/en/)
- **Repository overview:** Repositories, language filters, search, and grid/list views
- **Repository details:** License, languages, topics, branches, releases, contributors, stars, forks, and issues
- **Language distribution:** Active public repositories grouped by primary language
- **GitHub Actions:** Latest public workflow runs from active repositories

## Features

- Automatic browser-language detection on the main page
- Fork repositories are displayed
- Archived repositories are filtered out
- Live public repository, profile, and gist data
- Stars, forks, and open issues
- Search and language filters
- GitHub links for repositories, gists, and Actions

## File structure

- `zensical.toml` contains the Zensical project configuration
- `docs/styles.css` contains the shared responsive styling
- `docs/app.js` loads and filters the repository overview
- `docs/detail.js` loads repository detail pages
- `docs/statistics.js` loads language distribution and GitHub Actions
- `docs/de/` contains the German pages
- `docs/en/` contains the English pages
- `zensical.txt` pins the Zensical package version
- `.github/workflows/gh_page.yml` builds and deploys the site to GitHub Pages
- `.github/workflows/automerge.yml` enables Rebase-Auto-Merge for Dependabot pull requests

## Data sources

The website uses public GitHub REST API endpoints for user, repository, language,
branch, release, contributor, and Actions data.

Unauthenticated requests are subject to GitHub API rate limits. Private data,
repository traffic, and clone statistics are not available on GitHub Pages without authentication.

## License

The website source code is licensed under the [MIT License](./LICENSE).
GitHub data, repository content, and third-party assets remain subject to their respective
licenses and terms.
