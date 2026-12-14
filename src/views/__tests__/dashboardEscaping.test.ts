/**
 * Copyright (c) 2025 OpenShort.link Contributors
 *
 * Licensed under the GNU Affero General Public License Version 3 (AGPL-3.0)
 * See LICENSE file or https://www.gnu.org/licenses/agpl-3.0.txt
 */

import { describe, it, expect } from 'vitest';
import { dashboardHtml } from '../dashboard';

// Pre-split string assertions (the client code is still an inline string here).
// Phase 2 replaces these with jsdom tests that render hostile input.
describe('dashboard escapes user-controlled text written into innerHTML', () => {
  const html = String(dashboardHtml('csrf', 'nonce'));

  it('tag filter dropdown escapes tag.name', () => {
    expect(html).toContain("display: inline-block;\"></span><span>' + escapeHtml(tag.name) + '</span>';");
    expect(html).not.toContain("display: inline-block;\"></span><span>' + tag.name + '</span>';");
  });

  it('API key picker escapes the search term in the no-match row', () => {
    expect(html).toContain("No API keys found matching \"' + escapeHtml(searchTerm) + '\"</td></tr>';");
    expect(html).not.toContain("No API keys found matching \"' + searchTerm + '\"</td></tr>';");
  });
});
