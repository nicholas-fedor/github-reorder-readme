# GitHub Reorder README

GitHub Reorder README is a Tampermonkey userscript that shows a repository's README above its file list.
It also adds a button to collapse the README when you want to get to the code.

![A repository page switching between GitHub's normal layout and the script's layout, where the README moves above the file list](assets/reorder.gif)

> [!WARNING]
> This script depends on GitHub's page structure, so a GitHub redesign may break it.
> If that happens, pages should return to GitHub's normal layout.

## Installation

1. Install Tampermonkey for your browser:
   - [Firefox](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/)
   - [Chrome](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo)
   - [Edge](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd)
   - [Safari](https://apps.apple.com/us/app/tampermonkey/id1482490089)
2. Open the [userscript](https://github.com/nicholas-fedor/github-reorder-readme/raw/main/github-reorder-readme.user.js).
3. Click **Install** when Tampermonkey prompts you.

## Usage

Open any repository's main page. The README appears first, with the file list below it.

Use the arrow button at the right end of the README's tab bar to collapse or expand it.
The tab bar stays visible while you scroll, so you can collapse a long README from anywhere in it.

![Clicking the arrow button collapses the README to its tab bar and brings the file list into view. Clicking it again expands the README.](assets/collapse.gif)

- Your choice is remembered and applies to every repository.
- A link to a README tab or heading expands the README without changing your saved choice.
- Pages for individual folders keep GitHub's normal layout.

## Limitations

The script changes only the visual order.
Keyboard navigation and screen readers still reach the file list before the README.

## Support

Report bugs and suggest features on the [issues page](https://github.com/nicholas-fedor/github-reorder-readme/issues).

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE.md) file for details.
