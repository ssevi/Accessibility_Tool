/**
 * @accessibility-tool/core
 * A comprehensive accessibility testing tool for web applications
 */

export { AccessibilityChecker } from './checker';
export {
  AccessibilityIssue,
  AccessibilityConfig,
  AccessibilityResult,
  AccessibilityRule,
  IssueType,
  IssueSeverity,
  WCAGLevel,
} from './types';

// Default export for convenience
export { AccessibilityChecker as default } from './checker';
