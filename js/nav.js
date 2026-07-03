/* ==========================================================================
   dGTL Clarity — fixed left-navigation shell (BRD §10)
   Rendered into a #sidebar-root placeholder present on every page.
   ========================================================================== */

const NAV_ITEMS = [
  {
    page: "dashboard",
    href: "index.html",
    label: "Dashboard",
    icon:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
  },
  {
    page: "queue",
    href: "request-queue.html",
    label: "Request Queue",
    icon:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="14" y2="18"/></svg>',
  },
  {
    page: "attention",
    href: "needs-attention.html",
    label: "Needs Attention",
    icon:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3 2 20h20L12 3z"/><line x1="12" y1="10" x2="12" y2="14"/><circle cx="12" cy="17" r="0.6" fill="currentColor"/></svg>',
  },
  {
    page: "analytics",
    href: "analytics.html",
    label: "Analytics",
    icon:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="20" x2="5" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="19" y1="20" x2="19" y2="14"/></svg>',
  },
];

function renderSidebar(activePage) {
  const root = document.getElementById("sidebar-root");
  if (!root) return;

  const navHtml = NAV_ITEMS.map((item) => {
    const activeClass = item.page === activePage ? " active" : "";
    return `<a class="nav-item${activeClass}" href="${item.href}">${item.icon}<span>${item.label}</span></a>`;
  }).join("");

  root.innerHTML = `
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-name">dGTL Clarity</div>
        <div class="brand-sub">Document &amp; Correspondence Intelligence</div>
      </div>
      <nav class="sidebar-nav">${navHtml}</nav>
      <div class="sidebar-footer">
        <div class="footer-role">Processing Analyst</div>
        <div class="footer-org">Grant Thornton — dGTL Practice</div>
      </div>
    </aside>
  `;
}
