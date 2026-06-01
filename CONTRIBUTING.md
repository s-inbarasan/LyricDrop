# Contributing to LyricDrop

First off, thank you for considering contributing to LyricDrop. It's people like you that make LyricDrop such a great tool for creators.

## Before You Contribute

Please review the [Code of Conduct](CODE_OF_CONDUCT.md). We expect all contributors to follow these rules to maintain a welcoming environment.

## How Can I Contribute?

### Reporting Bugs

This section guides you through submitting a bug report. Following these guidelines helps maintainers and the community understand your report, reproduce the behavior, and find related reports.

- Use the GitHub repository issues tracker to report bugs.
- Explain the problem and include additional details to help maintainers reproduce the problem:
  - **Use a clear and descriptive title** for the issue to identify the problem.
  - **Describe the exact steps which reproduce the problem** in as many details as possible.
  - **Provide specific examples to demonstrate the steps.** 

### Suggesting Enhancements

This section guides you through submitting an enhancement suggestion, including completely new features and minor improvements to existing functionality.

- **Use a clear and descriptive title** for the issue to identify the suggestion.
- **Provide a step-by-step description of the suggested enhancement** in as many details as possible.
- **Explain why this enhancement would be useful** to most LyricDrop users.

### Pull Requests

Please follow these steps to have your contribution considered by the maintainers:

1. Fork the repo and create your branch from `main`.
2. If you've added code that should be tested, add tests.
3. If you've changed APIs, update the documentation.
4. Ensure the test suite passes (`npm run build` & linting checks).
5. Make sure your code lints (via `npm run lint`).
6. Issue that pull request!

## Setup Instructions

To set up your local development environment:

1. Clone your fork:
   ```bash
   git clone https://github.com/your-username/lyricdrop.git
   ```
2. Navigate to the project directory:
   ```bash
   cd lyricdrop
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open your browser to `http://localhost:3000`.

## Coding Standards

- **TypeScript**: We use strict TypeScript. Avoid `any` where possible.
- **Styling**: We use Tailwind CSS. Please conform to existing utility class structures.
- **Formatting**: We use Prettier. Please ensure your code is formatted before submitting your PR.
