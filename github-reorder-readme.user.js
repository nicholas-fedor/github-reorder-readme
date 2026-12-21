// ==UserScript==
// @name         GitHub Reorder README
// @namespace    https://github.com/nicholas-fedor/github-reorder-readme
// @version      1.0.0
// @description  Shows a GitHub repository's README above its file list and adds a button to collapse it
// @author       Nick Fedor
// @match        https://github.com/*
// @icon         https://github.com/favicon.ico
// @homepageURL  https://github.com/nicholas-fedor/github-reorder-readme
// @supportURL   https://github.com/nicholas-fedor/github-reorder-readme/issues
// @updateURL    https://github.com/nicholas-fedor/github-reorder-readme/raw/main/github-reorder-readme.user.js
// @downloadURL  https://github.com/nicholas-fedor/github-reorder-readme/raw/main/github-reorder-readme.user.js
// @license      MIT
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  // GitHub generates its class names at build time, so these selectors rely on
  // accessibility labels instead.
  const FILE_TABLE = 'table[aria-labelledby="folders-and-files"]';
  const README_TABS = 'nav[aria-label="Repository files"]';

  // The README section and the file list are siblings in a flex column. The
  // README section is the sibling that holds the tabs but not the file table.
  const README_SECTION = `div:has(${FILE_TABLE}) > div:has(${README_TABS}):not(:has(${FILE_TABLE}))`;

  const COLLAPSED_ATTRIBUTE = 'data-readme-collapsed';
  const COLLAPSED_KEY = 'collapsed';
  const TOGGLE_ID = 'readme-collapse-toggle';

  const root = document.documentElement;

  // GitHub renders these elements with React, so the layout changes through CSS
  // and the elements stay where React expects them.
  GM_addStyle(`
    ${README_SECTION} {
      order: -1;
    }

    [${COLLAPSED_ATTRIBUTE}] ${README_SECTION} :has(> ${README_TABS}) ~ * {
      display: none;
    }

    [${COLLAPSED_ATTRIBUTE}] ${README_SECTION} :has(> ${README_TABS}) {
      border-bottom: 0;
      border-radius: 6px;
    }

    #${TOGGLE_ID} {
      flex: none;
      display: grid;
      place-items: center;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: 6px;
      background: none;
      color: var(--fgColor-muted, currentColor);
      cursor: pointer;
    }

    #${TOGGLE_ID}:hover {
      background: var(--button-invisible-bgColor-hover, rgb(128 128 128 / 20%));
    }

    #${TOGGLE_ID}::before {
      content: '';
      width: 7px;
      height: 7px;
      border: solid currentColor;
      border-width: 2px 0 0 2px;
      transform: translateY(2px) rotate(45deg);
    }

    #${TOGGLE_ID}[aria-expanded='false']::before {
      transform: translateY(-2px) rotate(225deg);
    }
  `);

  const isCollapsed = () => root.hasAttribute(COLLAPSED_ATTRIBUTE);

  /**
   * Collapses or expands the README without saving the choice.
   * @param {boolean} collapsed - Whether to hide the README's content
   */
  const setCollapsed = collapsed => {
    root.toggleAttribute(COLLAPSED_ATTRIBUTE, collapsed);
    const toggle = document.getElementById(TOGGLE_ID);
    if (!toggle) return;
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.title = collapsed ? 'Expand README' : 'Collapse README';
    toggle.setAttribute('aria-label', toggle.title);
  };

  /**
   * Applies the saved choice. A URL that points at a README tab or heading
   * always shows the README.
   */
  const applySavedState = () => {
    const isLinkedTo =
      location.hash !== '' || new URLSearchParams(location.search).has('tab');
    setCollapsed(!isLinkedTo && GM_getValue(COLLAPSED_KEY, false));
  };

  /**
   * Adds the collapse button to the README header if it is missing. GitHub
   * discards the button whenever it renders a new header.
   */
  const ensureToggle = () => {
    if (document.getElementById(TOGGLE_ID)) return;
    const tabs = document.querySelector(README_TABS);
    if (!tabs?.closest(README_SECTION)) return;

    const header = tabs.parentElement;
    const toggle = document.createElement('button');
    toggle.id = TOGGLE_ID;
    toggle.type = 'button';
    toggle.addEventListener('click', () => {
      setCollapsed(!isCollapsed());
      GM_setValue(COLLAPSED_KEY, isCollapsed());
      // The header is sticky. Collapsing from deep inside a README would
      // otherwise leave the header above the visible area.
      header.scrollIntoView({ block: 'nearest' });
    });
    header.append(toggle);
    applySavedState();
  };

  // README tabs and heading links lead to content that a collapsed README
  // hides. The capture phase expands it before the browser scrolls.
  document.addEventListener(
    'click',
    event => {
      const link = event.target.closest('a[href*="#"]');
      if (link?.pathname === location.pathname) setCollapsed(false);
    },
    true
  );

  // Covers headings opened without a click, such as from the address bar.
  window.addEventListener('hashchange', applySavedState);

  // GitHub changes pages without reloading. Checks run at most once per frame.
  let isCheckPending = false;
  new MutationObserver(() => {
    if (isCheckPending) return;
    isCheckPending = true;
    requestAnimationFrame(() => {
      isCheckPending = false;
      ensureToggle();
    });
  }).observe(root, { childList: true, subtree: true });

  applySavedState();
})();
