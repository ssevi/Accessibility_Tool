# Accessibility Tool

A comprehensive accessibility testing tool for web applications that helps you identify and fix accessibility issues in compliance with WCAG guidelines.

## Features

- **Comprehensive Checks**: Detects common accessibility issues including:
  - Missing alt text on images
  - Missing form labels
  - Empty links and buttons
  - ARIA attribute issues
  - Duplicate IDs
  - Missing language attributes
  - Document structure issues

- **WCAG Compliance**: Supports WCAG 2.1 levels A, AA, and AAA
- **Configurable**: Customize checks based on your needs
- **TypeScript Support**: Full TypeScript definitions included
- **Zero Dependencies**: Lightweight with no external dependencies
- **Easy Integration**: Works in browser and Node.js environments

## Installation

```bash
npm install @accessibility-tool/core
```

or

```bash
yarn add @accessibility-tool/core
```

## Usage

### Basic Usage

```javascript
import { AccessibilityChecker } from '@accessibility-tool/core';

// Create a new checker instance
const checker = new AccessibilityChecker();

// Check the entire document
const result = checker.check(document);

console.log(`Total issues found: ${result.summary.total}`);
console.log(`Critical issues: ${result.summary.critical}`);

// Print all issues
result.issues.forEach(issue => {
  console.log(`[${issue.severity}] ${issue.message}`);
  if (issue.suggestion) {
    console.log(`  Suggestion: ${issue.suggestion}`);
  }
});
```

### Check a Specific Element

```javascript
const element = document.querySelector('#my-container');
const issues = checker.checkElement(element);

issues.forEach(issue => {
  console.log(`Issue: ${issue.message}`);
});
```

### Configuration Options

```javascript
import { AccessibilityChecker, WCAGLevel, IssueType } from '@accessibility-tool/core';

const checker = new AccessibilityChecker({
  // Set WCAG compliance level (A, AA, or AAA)
  wcagLevel: WCAGLevel.AA,

  // Include best practices (default: true)
  includeBestPractices: true,

  // Ignore specific issue types
  ignoreIssueTypes: [IssueType.COLOR_CONTRAST],

  // Add custom rules
  customRules: [
    {
      name: 'custom-check',
      check: (element) => {
        // Your custom logic here
        if (element.classList.contains('my-class') && !element.hasAttribute('data-label')) {
          return {
            type: IssueType.MISSING_ARIA_LABEL,
            severity: 'moderate',
            wcagLevel: WCAGLevel.AA,
            message: 'Custom check failed',
            suggestion: 'Add data-label attribute'
          };
        }
        return null;
      }
    }
  ]
});
```

### Understanding Results

The `check()` method returns an `AccessibilityResult` object:

```typescript
{
  passed: boolean,           // true if no issues found
  issues: AccessibilityIssue[],  // Array of all issues
  summary: {
    total: number,           // Total number of issues
    critical: number,        // Critical severity count
    serious: number,         // Serious severity count
    moderate: number,        // Moderate severity count
    minor: number           // Minor severity count
  },
  timestamp: Date           // When the check was performed
}
```

Each issue contains:

```typescript
{
  type: IssueType,          // Type of issue
  severity: IssueSeverity,  // Severity level
  wcagLevel: WCAGLevel,     // WCAG level (A, AA, AAA)
  message: string,          // Description of the issue
  element?: string,         // HTML element description
  selector?: string,        // CSS selector for the element
  wcagCriteria?: string,    // WCAG success criteria
  suggestion?: string       // How to fix the issue
}
```

## Issue Types

- `MISSING_ALT_TEXT` - Images without alt attributes
- `MISSING_ARIA_LABEL` - Interactive elements without accessible names
- `INVALID_ARIA` - Invalid ARIA attributes
- `COLOR_CONTRAST` - Insufficient color contrast
- `MISSING_FORM_LABEL` - Form inputs without labels
- `KEYBOARD_NAVIGATION` - Keyboard accessibility issues
- `SEMANTIC_HTML` - Semantic HTML issues
- `MISSING_LANG` - Missing language attribute
- `DUPLICATE_ID` - Duplicate ID attributes
- `MISSING_HEADING` - Missing or improper heading structure
- `EMPTY_LINK` - Links without text content
- `EMPTY_BUTTON` - Buttons without text content

## Severity Levels

- `CRITICAL` - Must be fixed immediately
- `SERIOUS` - Should be fixed soon
- `MODERATE` - Important to fix
- `MINOR` - Nice to fix

## Browser Support

Works in all modern browsers that support ES2019.

## Node.js Usage

For testing in Node.js environments, you'll need a DOM implementation like jsdom:

```javascript
import { JSDOM } from 'jsdom';
import { AccessibilityChecker } from '@accessibility-tool/core';

const dom = new JSDOM(`<!DOCTYPE html><html><body>
  <img src="photo.jpg">
</body></html>`);

const checker = new AccessibilityChecker();
const result = checker.check(dom.window.document);

console.log(result.issues);
```

## Examples

### React Integration

```jsx
import { useEffect } from 'react';
import { AccessibilityChecker } from '@accessibility-tool/core';

function App() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      const checker = new AccessibilityChecker();
      const result = checker.check(document);

      if (!result.passed) {
        console.group('Accessibility Issues');
        result.issues.forEach(issue => {
          console.warn(`[${issue.severity}] ${issue.message}`);
        });
        console.groupEnd();
      }
    }
  }, []);

  return <div>Your app content</div>;
}
```

### Testing with Jest

```javascript
import { AccessibilityChecker } from '@accessibility-tool/core';

test('component should be accessible', () => {
  document.body.innerHTML = `
    <button aria-label="Close">X</button>
    <img src="logo.png" alt="Company Logo">
  `;

  const checker = new AccessibilityChecker();
  const result = checker.check(document.body);

  expect(result.passed).toBe(true);
  expect(result.summary.critical).toBe(0);
});
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see LICENSE file for details

## Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [WAI-ARIA Practices](https://www.w3.org/WAI/ARIA/apg/)
- [WebAIM](https://webaim.org/)

## Support

For issues and questions, please use the [GitHub issue tracker](https://github.com/ssevi/Accessibility_Tool/issues).
