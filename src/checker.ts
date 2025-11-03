import {
  AccessibilityIssue,
  AccessibilityConfig,
  AccessibilityResult,
  IssueType,
  IssueSeverity,
  WCAGLevel,
} from './types';

/**
 * Main AccessibilityChecker class
 */
export class AccessibilityChecker {
  private config: AccessibilityConfig;

  constructor(config: AccessibilityConfig = {}) {
    this.config = {
      wcagLevel: config.wcagLevel || WCAGLevel.AA,
      includeBestPractices: config.includeBestPractices !== false,
      ignoreIssueTypes: config.ignoreIssueTypes || [],
      customRules: config.customRules || [],
    };
  }

  /**
   * Check a single element for accessibility issues
   */
  public checkElement(element: Element): AccessibilityIssue[] {
    const issues: AccessibilityIssue[] = [];

    // Check for missing alt text on images
    if (element.tagName === 'IMG') {
      const altIssue = this.checkImageAlt(element as HTMLImageElement);
      if (altIssue) issues.push(altIssue);
    }

    // Check for form labels
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(element.tagName)) {
      const labelIssue = this.checkFormLabel(element as HTMLInputElement);
      if (labelIssue) issues.push(labelIssue);
    }

    // Check for empty links
    if (element.tagName === 'A') {
      const linkIssue = this.checkEmptyLink(element as HTMLAnchorElement);
      if (linkIssue) issues.push(linkIssue);
    }

    // Check for empty buttons
    if (element.tagName === 'BUTTON') {
      const buttonIssue = this.checkEmptyButton(element as HTMLButtonElement);
      if (buttonIssue) issues.push(buttonIssue);
    }

    // Check ARIA attributes
    const ariaIssues = this.checkAria(element);
    issues.push(...ariaIssues);

    // Apply custom rules
    for (const rule of this.config.customRules || []) {
      const customIssue = rule.check(element);
      if (customIssue) issues.push(customIssue);
    }

    return issues.filter(
      (issue) => !this.config.ignoreIssueTypes?.includes(issue.type)
    );
  }

  /**
   * Check an entire document or container for accessibility issues
   */
  public check(root: Element | Document = document): AccessibilityResult {
    const issues: AccessibilityIssue[] = [];

    // Check document-level issues
    if (root === document || root instanceof Document) {
      const docIssues = this.checkDocument(root);
      issues.push(...docIssues);
    }

    // Get all elements
    const elements = root.querySelectorAll('*');

    // Check each element
    elements.forEach((element) => {
      const elementIssues = this.checkElement(element);
      issues.push(...elementIssues);
    });

    // Check for duplicate IDs
    const duplicateIdIssues = this.checkDuplicateIds(root);
    issues.push(...duplicateIdIssues);

    // Generate summary
    const summary = this.generateSummary(issues);

    return {
      passed: issues.length === 0,
      issues,
      summary,
      timestamp: new Date(),
    };
  }

  /**
   * Check document-level accessibility issues
   */
  private checkDocument(doc: Document): AccessibilityIssue[] {
    const issues: AccessibilityIssue[] = [];

    // Check for missing lang attribute
    if (!doc.documentElement.hasAttribute('lang')) {
      issues.push({
        type: IssueType.MISSING_LANG,
        severity: IssueSeverity.SERIOUS,
        wcagLevel: WCAGLevel.A,
        message: 'Document is missing lang attribute',
        element: '<html>',
        wcagCriteria: '3.1.1',
        suggestion: 'Add a lang attribute to the html element (e.g., <html lang="en">)',
      });
    }

    // Check for h1 heading
    const h1Elements = doc.querySelectorAll('h1');
    if (h1Elements.length === 0) {
      issues.push({
        type: IssueType.MISSING_HEADING,
        severity: IssueSeverity.MODERATE,
        wcagLevel: WCAGLevel.AA,
        message: 'Document is missing an h1 heading',
        wcagCriteria: '2.4.6',
        suggestion: 'Include at least one h1 heading on the page',
      });
    }

    return issues;
  }

  /**
   * Check image alt text
   */
  private checkImageAlt(img: HTMLImageElement): AccessibilityIssue | null {
    if (!img.hasAttribute('alt')) {
      return {
        type: IssueType.MISSING_ALT_TEXT,
        severity: IssueSeverity.CRITICAL,
        wcagLevel: WCAGLevel.A,
        message: 'Image is missing alt attribute',
        element: this.getElementDescription(img),
        selector: this.getSelector(img),
        wcagCriteria: '1.1.1',
        suggestion: 'Add an alt attribute to describe the image or use alt="" for decorative images',
      };
    }
    return null;
  }

  /**
   * Check form label
   */
  private checkFormLabel(input: HTMLInputElement): AccessibilityIssue | null {
    // Skip if input has type="hidden"
    if (input.type === 'hidden') return null;

    const id = input.id;
    const hasLabel = id && document.querySelector(`label[for="${id}"]`);
    const hasAriaLabel = input.hasAttribute('aria-label') || input.hasAttribute('aria-labelledby');
    const wrappedInLabel = input.closest('label');

    if (!hasLabel && !hasAriaLabel && !wrappedInLabel) {
      return {
        type: IssueType.MISSING_FORM_LABEL,
        severity: IssueSeverity.CRITICAL,
        wcagLevel: WCAGLevel.A,
        message: 'Form input is missing a label',
        element: this.getElementDescription(input),
        selector: this.getSelector(input),
        wcagCriteria: '4.1.2',
        suggestion: 'Add a <label> element, aria-label, or aria-labelledby attribute',
      };
    }
    return null;
  }

  /**
   * Check for empty links
   */
  private checkEmptyLink(link: HTMLAnchorElement): AccessibilityIssue | null {
    const text = link.textContent?.trim() || '';
    const hasAriaLabel = link.hasAttribute('aria-label') || link.hasAttribute('aria-labelledby');
    const hasTitle = link.hasAttribute('title');

    if (!text && !hasAriaLabel && !hasTitle) {
      return {
        type: IssueType.EMPTY_LINK,
        severity: IssueSeverity.SERIOUS,
        wcagLevel: WCAGLevel.A,
        message: 'Link has no accessible text',
        element: this.getElementDescription(link),
        selector: this.getSelector(link),
        wcagCriteria: '2.4.4',
        suggestion: 'Add descriptive text content, aria-label, or aria-labelledby',
      };
    }
    return null;
  }

  /**
   * Check for empty buttons
   */
  private checkEmptyButton(button: HTMLButtonElement): AccessibilityIssue | null {
    const text = button.textContent?.trim() || '';
    const hasAriaLabel = button.hasAttribute('aria-label') || button.hasAttribute('aria-labelledby');

    if (!text && !hasAriaLabel) {
      return {
        type: IssueType.EMPTY_BUTTON,
        severity: IssueSeverity.CRITICAL,
        wcagLevel: WCAGLevel.A,
        message: 'Button has no accessible text',
        element: this.getElementDescription(button),
        selector: this.getSelector(button),
        wcagCriteria: '4.1.2',
        suggestion: 'Add descriptive text content, aria-label, or aria-labelledby',
      };
    }
    return null;
  }

  /**
   * Check ARIA attributes
   */
  private checkAria(element: Element): AccessibilityIssue[] {
    const issues: AccessibilityIssue[] = [];

    // Check for interactive elements without accessible names
    const interactiveRoles = ['button', 'link', 'menuitem', 'tab', 'option'];
    const role = element.getAttribute('role');

    if (role && interactiveRoles.includes(role)) {
      const hasAccessibleName =
        element.hasAttribute('aria-label') ||
        element.hasAttribute('aria-labelledby') ||
        element.textContent?.trim();

      if (!hasAccessibleName) {
        issues.push({
          type: IssueType.MISSING_ARIA_LABEL,
          severity: IssueSeverity.SERIOUS,
          wcagLevel: WCAGLevel.A,
          message: `Element with role="${role}" is missing an accessible name`,
          element: this.getElementDescription(element),
          selector: this.getSelector(element),
          wcagCriteria: '4.1.2',
          suggestion: 'Add aria-label, aria-labelledby, or text content',
        });
      }
    }

    return issues;
  }

  /**
   * Check for duplicate IDs
   */
  private checkDuplicateIds(root: Element | Document): AccessibilityIssue[] {
    const issues: AccessibilityIssue[] = [];
    const idMap = new Map<string, Element[]>();

    const elements = root.querySelectorAll('[id]');
    elements.forEach((element) => {
      const id = element.id;
      if (!idMap.has(id)) {
        idMap.set(id, []);
      }
      idMap.get(id)?.push(element);
    });

    idMap.forEach((elements, id) => {
      if (elements.length > 1) {
        issues.push({
          type: IssueType.DUPLICATE_ID,
          severity: IssueSeverity.SERIOUS,
          wcagLevel: WCAGLevel.A,
          message: `Duplicate ID found: "${id}" (${elements.length} occurrences)`,
          wcagCriteria: '4.1.1',
          suggestion: 'Ensure all IDs are unique within the document',
        });
      }
    });

    return issues;
  }

  /**
   * Generate summary of issues
   */
  private generateSummary(issues: AccessibilityIssue[]) {
    return {
      total: issues.length,
      critical: issues.filter((i) => i.severity === IssueSeverity.CRITICAL).length,
      serious: issues.filter((i) => i.severity === IssueSeverity.SERIOUS).length,
      moderate: issues.filter((i) => i.severity === IssueSeverity.MODERATE).length,
      minor: issues.filter((i) => i.severity === IssueSeverity.MINOR).length,
    };
  }

  /**
   * Get a description of an element
   */
  private getElementDescription(element: Element): string {
    let desc = `<${element.tagName.toLowerCase()}`;
    if (element.id) desc += ` id="${element.id}"`;
    if (element.className) desc += ` class="${element.className}"`;
    desc += '>';
    return desc;
  }

  /**
   * Get a CSS selector for an element
   */
  private getSelector(element: Element): string {
    if (element.id) return `#${element.id}`;

    let selector = element.tagName.toLowerCase();
    if (element.className) {
      selector += '.' + Array.from(element.classList).join('.');
    }

    return selector;
  }
}
