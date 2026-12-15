---
title: 'Accessible web from day one: the checks I never skip'
excerpt: 'Accessibility is not an option to add at the end of a project: it is part of code quality. These are the checks I run in every release.'
date: '2026-11-25'
tags: ['Accessibility', 'Frontend', 'Quality']
---

Web accessibility is often treated as a task to do “before launch” or, worse, as optional. In reality it is part of code quality: an interface that not everyone can use is an incomplete product. These are the checks I apply in every project.

## 1. Keyboard first

Every interactive element — button, link, input, menu — must be reachable and operable with the keyboard alone. If a component does not work with `Tab` and `Enter`, it is not ready for production. I check the focus order and make sure there are no traps (focus stuck inside an element).

## 2. Contrast and size

Colours must meet WCAG contrast ratios: at least 4.5:1 for body text, 3:1 for large text and graphical components. I do not rely on my eyes: I use verification tools and test in grayscale. Touch targets must be at least 44×44 px, especially on mobile.

## 3. Semantic structure

Semantic HTML is not aesthetics: `header`, `nav`, `main`, `section`, `article`, `footer` and headings in hierarchical order (`h1` → `h2` → `h3`) tell assistive technologies how the page is organised. I avoid `div` where a native element is enough.

## 4. Labels and visible states

Every field has an associated `<label>` (or `aria-label`), every button has meaningful text, every loading or error state is also announced to screen readers. Visible focus outlines must never be removed with `outline: none`.

## 5. Testing with real users

No automated tool replaces testing with people who use screen readers or navigate by keyboard only. When I can, I have the product tested by users with different needs before release.

Accessibility does not slow a project down: it avoids having to redo the work later. If you want to check your site's accessibility, we can run a focused audit.
