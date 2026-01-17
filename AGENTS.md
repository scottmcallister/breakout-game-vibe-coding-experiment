# AGENTS.md

This file contains information and guidelines for agentic coding agents working in this repository. Follow these practices to keep the codebase consistent, clean, and maintainable.

---

## 1. Build, Lint, and Test Commands

### Build Commands
- **To build the project:**
  ```bash
  # Placeholder: Update with the actual build command (e.g., npm run build)
  echo "Building the project..."
  ```

### Linting Commands
- **To lint the entire codebase:**
  ```bash
  # Placeholder: Update with the actual lint command (e.g., npm run lint)
  echo "Running the linter..."
  ```

- **To fix lint issues automatically:**
  ```bash
  # Placeholder: Update with auto-fix lint command (e.g., npm run lint --fix)
  echo "Fixing lint issues..."
  ```

### Testing Commands
- **To run all tests:**
  ```bash
  # Placeholder: Update with the command to run all tests (e.g., npm test)
  echo "Running all tests..."
  ```

- **To run a single test:**
  ```bash
  # Placeholder: Update with the command to run a single test file (e.g., npm test -- myTestFile.js)
  echo "Running a single test..."
  ```

- **To watch tests for changes:**
  ```bash
  # Placeholder
  echo "Watching tests..."
  ```

- **To display test coverage reports:**
  ```bash
  # Placeholder
  echo "Running coverage report..."
  ```

---

## 2. Code Style Guidelines

### General Formatting
- Follow the [Prettier](https://prettier.io/) defaults for consistent code formatting.
  - Maximum line length: 80 characters.
  - Use 2 spaces for indentation.
  - Avoid trailing commas wherever possible, except in multiline objects/arrays.

### Imports
- Organize imports into blocks:
  1. Core/Standard library imports.
  2. External library imports.
  3. Internal imports (absolute or relative).
- Leave a blank line between each block.
- Example:
  ```javascript
  import fs from 'fs';
  import path from 'path';

  import express from 'express';

  import myHelper from './helpers/myHelper';
  ```

### Type Annotations (If using TypeScript)
- Use `strict` mode.
- Prefer `interface` over `type` unless union types are required.
- Annotate all function signatures explicitly.
- Opt for `unknown` over `any` to enforce stricter checks.
  ```typescript
  const example = (input: unknown): string => {
    // ...
  };
  ```

### Naming Conventions
- Use `camelCase` for variable and function names.
- Use `PascalCase` for class and component names.
- Constants should be in `UPPER_SNAKE_CASE`.
- File names should be `kebab-case`.
  ```javascript
  const myVariable = true;
  class MyClass {
    static CONSTANT_NAME = 'example';
  }
  ```

### Error Handling
- Always handle errors explicitly:
  - Use `try-catch` for synchronous and asynchronous code.
  - Log all unexpected errors for debugging:
    ```javascript
    try {
      const data = await fetchData();
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    ```

### Comments
- Prefer self-explanatory code over comments.
- Use comments to explain _why_ and not _what_, unless the logic is complex.
- Use `TODO`, `FIXME`, or `NOTE` for reminders, explanations, or areas needing review.

### Commit Messages
- Use the [Conventional Commits](https://www.conventionalcommits.org/) format:
  ```
  feat: add new button component
  fix: resolve issue with rendering logic
  chore: update dependencies
  ```

---

## 3. Cursor and Copilot Rules

### Cursor Rules
- This repository does not currently contain Cursor rules.

### Copilot Rules
- This repository does not currently include `.github/copilot-instructions.md`. If added, update this section.

---

**Note to Agents:** As the codebase evolves, ensure this document stays updated. When enforcing rules or guidelines, reference this file to avoid unnecessary disruptions or inconsistencies.