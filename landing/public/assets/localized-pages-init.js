'use strict';
(() => {
  const selectors = [
    '.guide > aside',
    '.guide-content',
    '.legal-nav',
    '[data-legal-document="privacy"]',
    '[data-legal-document="terms"]',
  ];
  const originals = {};
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) originals[selector] = element.innerHTML;
  }
  window.vmLocalizedPageOriginals = originals;
})();
