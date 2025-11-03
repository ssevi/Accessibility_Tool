/**
 * Severity levels for accessibility issues
 */
export enum IssueSeverity {
  CRITICAL = 'critical',
  SERIOUS = 'serious',
  MODERATE = 'moderate',
  MINOR = 'minor',
}

/**
 * WCAG compliance levels
 */
export enum WCAGLevel {
  A = 'A',
  AA = 'AA',
  AAA = 'AAA',
}

/**
 * Types of accessibility issues
 */
export enum IssueType {
  MISSING_ALT_TEXT = 'missing-alt-text',
  MISSING_ARIA_LABEL = 'missing-aria-label',
  INVALID_ARIA = 'invalid-aria',
  COLOR_CONTRAST = 'color-contrast',
  MISSING_FORM_LABEL = 'missing-form-label',
  KEYBOARD_NAVIGATION = 'keyboard-navigation',
  SEMANTIC_HTML = 'semantic-html',
  MISSING_LANG = 'missing-lang',
  DUPLICATE_ID = 'duplicate-id',
  MISSING_HEADING = 'missing-heading',
  EMPTY_LINK = 'empty-link',
  EMPTY_BUTTON = 'empty-button',
}

/**
 * Represents a single accessibility issue found
 */
export interface AccessibilityIssue {
  type: IssueType;
  severity: IssueSeverity;
  wcagLevel: WCAGLevel;
  message: string;
  element?: string;
  selector?: string;
  wcagCriteria?: string;
  suggestion?: string;
}

/**
 * Configuration options for the accessibility checker
 */
export interface AccessibilityConfig {
  wcagLevel?: WCAGLevel;
  includeBestPractices?: boolean;
  ignoreIssueTypes?: IssueType[];
  customRules?: AccessibilityRule[];
}

/**
 * Custom rule interface
 */
export interface AccessibilityRule {
  name: string;
  check: (element: Element) => AccessibilityIssue | null;
}

/**
 * Result of accessibility check
 */
export interface AccessibilityResult {
  passed: boolean;
  issues: AccessibilityIssue[];
  summary: {
    total: number;
    critical: number;
    serious: number;
    moderate: number;
    minor: number;
  };
  timestamp: Date;
}
