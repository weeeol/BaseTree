# Contributing Guidelines

Welcome to the project! To maintain a professional and organized workflow, we follow a standard branching strategy (Git Flow).

## Branching Strategy

Our repository uses the following primary branches:

- **`main`**: The production-ready state of the repository. Only thoroughly tested code should be merged here.
- **`develop`**: The primary development branch. This is where features are integrated before they are ready for a release.

### Temporary Branches

When working on new tasks, create a branch off of `develop` using the following naming conventions:

- **Features** (`feature/<feature-name>`): For new additions or enhancements. 
  *Example:* `feature/user-authentication`
- **Bugfixes** (`bugfix/<bug-name>`): For resolving issues found in the `develop` branch.
  *Example:* `bugfix/login-crash`
- **Releases** (`release/<version>`): For finalizing a new release (bumping versions, final testing).
  *Example:* `release/v1.2.0`
- **Hotfixes** (`hotfix/<issue-name>`): For urgent fixes directly to the `main` branch.
  *Example:* `hotfix/critical-security-patch`

## Workflow Summary
1. Checkout `develop`: `git checkout develop`
2. Update local branch: `git pull origin develop`
3. Create your branch: `git checkout -b feature/your-feature-name`
4. Commit your changes.
5. Push to origin and open a Pull Request against `develop`.
