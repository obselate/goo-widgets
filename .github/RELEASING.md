# Releasing Goo Widgets

NuGet publication uses `.github/workflows/ci.yml` and the GitHub environment `release`.

Goo Widgets stays below 1.0.0. Use patch increments for fixes and small additions. Reserve minor increments for substantial feature batches.

Releases are milestones approved by the repository owner. Merged changes and consumer requests do not trigger a release. Before approval, present the milestone contents, regression evidence, and open known issues. Do not open a release PR, bump a version, tag, or publish until the owner approves the milestone.

## Trusted Publishing setup

On NuGet.org, configure a trusted publishing policy for the `obselate` owner:

- Repository owner: `obselate`
- Repository: `goo-widgets`
- Workflow file: `ci.yml`
- Environment: `release`
- Package scope: `Goo.Widgets`

Set the GitHub repository variable `NUGET_USER` to `obselate`.

## Release

1. Confirm approval for the milestone. If it needs an unreleased Goo change, ask the owner for the approved dependency path. Do not create a stable Goo release only to unblock this package.
2. After milestone approval, update `<GooWidgetsVersion>` in `Directory.Build.props`, dependency pins in `Directory.Packages.props`, installation documentation in `README.md`, and the dated `CHANGELOG.md` entry.
3. Run `dotnet build Goo.Widgets.slnx -c Release`, `dotnet test Goo.Widgets.slnx -c Release --no-build`, and `dotnet pack src/Goo.Widgets/Goo.Widgets.gsproj -c Release --no-build`.
4. Commit and merge to `main` via PR. Require a green CI run for that commit.
5. After milestone approval and green CI on the exact release commit, create the matching annotated tag (`v<version>`) and push it.
6. The tag run verifies and packs `Goo.Widgets`, validates clean package consumers, publishes through NuGet Trusted Publishing and GitHub Packages after `release` environment approval, and creates a GitHub release with the package and checksums. Portable debug symbols are embedded in the library.
7. Confirm the version is available from NuGet.org and install it in a clean package consumer.

Do not move a published tag or reuse a published package version. A failed release job can be rerun for the same tag.
