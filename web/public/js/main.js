/**
 * Lua Security - Main JavaScript
 * Handles UI interactions, modals, toasts, and API calls
 */

// ========================================
// Global State
// ========================================
const App = {
  user: null,
  csrfToken: null,
  toasts: []
};

// ========================================
// Utility Functions
// ========================================
function $(selector, context = document) {
  return context.querySelector(selector);
}

function $$(selector, context = document) {
  return Array.from(context.querySelectorAll(selector));
}

function createElement(html) {
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return template.content.firstChild;
}

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function formatDateTime(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function timeAgo(dateStr) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(dateStr);
}

function debounce(fn, delay) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    showToast('Copied to clipboard', 'success');
  }).catch(() => {
    showToast('Failed to copy', 'error');
  });
}

// ========================================
// Toast Notifications
// ========================================
function showToast(message, type = 'info', title = null) {
  const container = getOrCreateToastContainer();
  
  const icons = {
    success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
    warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
  };
  
  const titles = {
    success: 'Success',
    error: 'Error',
    warning: 'Warning',
    info: 'Info'
  };
  
  const toast = createElement(`
    <div class="toast ${type}" role="alert">
      <div class="toast-icon">${icons[type]}</div>
      <div class="toast-content">
        ${title ? `<div class="toast-title">${title || titles[type]}</div>` : ''}
        <div class="toast-message">${message}</div>
      </div>
      <button class="toast-close" aria-label="Dismiss">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    </div>
  `);
  
  container.appendChild(toast);
  
  // Auto dismiss
  const dismissTimeout = setTimeout(() => dismissToast(toast), 5000);
  
  // Manual dismiss
  toast.querySelector('.toast-close').addEventListener('click', () => {
    clearTimeout(dismissTimeout);
    dismissToast(toast);
  });
  
  return toast;
}

function dismissToast(toast) {
  toast.style.animation = 'slideIn 0.3s ease reverse';
  setTimeout(() => toast.remove(), 300);
}

function getOrCreateToastContainer() {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  return container;
}

// ========================================
// Modal Management
// ========================================
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
    // Focus first focusable element
    const focusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (focusable) focusable.focus();
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('show');
    document.body.style.overflow = '';
  }
}

function closeAllModals() {
  $$('.modal-overlay.show').forEach(modal => {
    modal.classList.remove('show');
  });
  document.body.style.overflow = '';
}

// ========================================
// Sidebar Management
// ========================================
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  
  if (sidebar) {
    sidebar.classList.toggle('open');
  }
  if (overlay) {
    overlay.classList.toggle('show');
  }
}

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  
  if (sidebar) sidebar.classList.remove('open');
  if (overlay) overlay.classList.remove('show');
}

// ========================================
// User Menu Dropdown
// ========================================
function toggleUserMenu() {
  const dropdown = document.getElementById('userMenuDropdown');
  if (dropdown) {
    dropdown.classList.toggle('show');
  }
}

function closeUserMenu() {
  const dropdown = document.getElementById('userMenuDropdown');
  if (dropdown) dropdown.classList.remove('show');
}

// ========================================
// Tabs
// ========================================
function initTabs() {
  $$('.tabs').forEach(tabList => {
    const tabs = tabList.querySelectorAll('.tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        const container = tabList.closest('.tab-container') || tabList.parentElement;
        
        // Update tabs
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        // Update panels
        $$('.tab-panel', container).forEach(panel => {
          panel.classList.toggle('active', panel.dataset.panel === target);
        });
      });
    });
  });
}

// ========================================
// Dropdowns (Generic)
// ========================================
function initDropdowns() {
  document.addEventListener('click', (e) => {
    // Close user menu
    if (!e.target.closest('.user-menu')) {
      closeUserMenu();
    }
    
    // Close other dropdowns
    $$('.dropdown.show').forEach(dropdown => {
      if (!dropdown.contains(e.target)) {
        dropdown.classList.remove('show');
      }
    });
  });
  
  $$('[data-dropdown-toggle]').forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetId = trigger.dataset.dropdownToggle;
      const dropdown = document.getElementById(targetId);
      if (dropdown) {
        $$('.dropdown.show').forEach(d => {
          if (d !== dropdown) d.classList.remove('show');
        });
        dropdown.classList.toggle('show');
      }
    });
  });
}

// ========================================
// Form Handling
// ========================================
function initForms() {
  // Auto-submit on Enter for search inputs
  $$('.search-input').forEach(input => {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const form = input.closest('form');
        if (form) form.requestSubmit();
      }
    });
  });
  
  // Character counter for textareas
  $$('[data-max-length]').forEach(textarea => {
    const maxLength = parseInt(textarea.dataset.maxLength);
    const counter = document.getElementById(textarea.dataset.counterId);
    
    function updateCounter() {
      const remaining = maxLength - textarea.value.length;
      if (counter) {
        counter.textContent = `${textarea.value.length}/${maxLength}`;
        counter.style.color = remaining < 0 ? 'var(--danger)' : remaining < 20 ? 'var(--warning)' : 'var(--text-muted)';
      }
    }
    
    textarea.addEventListener('input', updateCounter);
    updateCounter();
  });
}

// ========================================
// API Client
// ========================================
const Api = {
  baseUrl: '/api',
  
  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      credentials: 'include',
      ...options
    };
    
    if (options.body && !(options.body instanceof FormData)) {
      config.body = JSON.stringify(options.body);
    }
    
    try {
      const response = await fetch(url, config);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }
      
      return data;
    } catch (error) {
      console.error(`API Error [${options.method || 'GET'} ${endpoint}]:`, error);
      throw error;
    }
  },
  
  get(endpoint) {
    return this.request(endpoint);
  },
  
  post(endpoint, data) {
    return this.request(endpoint, { method: 'POST', body: data });
  },
  
  put(endpoint, data) {
    return this.request(endpoint, { method: 'PUT', body: data });
  },
  
  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
};

// ========================================
// Specific Page Functions
// ========================================

// Dashboard
function initDashboard() {
  // Refresh stats periodically
  setInterval(async () => {
    try {
      const stats = await Api.get('/user/stats');
      updateStatCards(stats);
    } catch (e) {
      // Silently fail
    }
  }, 60000);
}

function updateStatCards(stats) {
  Object.entries(stats).forEach(([key, value]) => {
    const card = document.querySelector(`[data-stat="${key}"] .stat-value`);
    if (card) {
      card.textContent = typeof value === 'number' ? formatNumber(value) : value;
    }
  });
}

// Scripts Page
function initScriptsPage() {
  // Delete script confirmation
  $$('[data-delete-script]').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const scriptId = btn.dataset.deleteScript;
      const scriptName = btn.dataset.scriptName;
      
      if (confirm(`Delete "${scriptName}"? This cannot be undone.`)) {
        try {
          await Api.delete(`/scripts/${scriptId}`);
          showToast('Script deleted', 'success');
          btn.closest('.script-item, tr').remove();
        } catch (err) {
          showToast(err.message, 'error');
        }
      }
    });
  });
  
  // Copy script ID
  $$('[data-copy-script-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      copyToClipboard(btn.dataset.copyScriptId);
    });
  });
}

// Script Editor
function initScriptEditor() {
  const textarea = document.getElementById('scriptContent');
  const lineNumbers = document.getElementById('lineNumbers');
  const preview = document.getElementById('previewContent');
  
  if (textarea && lineNumbers) {
    function updateLineNumbers() {
      const lines = textarea.value.split('\n').length;
      lineNumbers.textContent = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
      // Sync scroll
      lineNumbers.scrollTop = textarea.scrollTop;
    }
    
    textarea.addEventListener('input', updateLineNumbers);
    textarea.addEventListener('scroll', updateLineNumbers);
    updateLineNumbers();
  }
  
  if (textarea && preview) {
    function updatePreview() {
      // Simple syntax highlighting for Lua
      let html = textarea.value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/("--\[\[[\s\S]*?\]\])/g, '<span class="comment">$1</span>')
        .replace(/("--.*$)/gm, '<span class="comment">$1</span>')
        .replace(/\b(function|end|if|then|else|elseif|for|while|do|repeat|until|return|break|local|in|and|or|not|true|false|nil)\b/g, '<span class="keyword">$1</span>')
        .replace(/\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g, '<span class="function">$1</span>(')
        .replace(/(".*?"|'.*?')/g, '<span class="string">$1</span>')
        .replace(/\b(\d+\.?\d*)\b/g, '<span class="number">$1</span>');
      
      preview.innerHTML = html;
    }
    
    let previewTimeout;
    textarea.addEventListener('input', () => {
      clearTimeout(previewTimeout);
      previewTimeout = setTimeout(updatePreview, 300);
    });
    updatePreview();
  }
  
  // Save script
  const saveBtn = document.getElementById('saveScriptBtn');
  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      const form = document.getElementById('scriptForm');
      if (!form) return;
      
      const formData = new FormData(form);
      const data = Object.fromEntries(formData);
      data.content = textarea.value;
      
      saveBtn.disabled = true;
      saveBtn.innerHTML = '<svg class="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle><path d="M12 2a10 10 0 0 1 10 10" stroke-opacity="1"></path></svg> Saving...';
      
      try {
        const isNew = saveBtn.dataset.isNew === 'true';
        const endpoint = isNew ? '/scripts' : `/scripts/${saveBtn.dataset.scriptId}`;
        const method = isNew ? 'post' : 'put';
        
        await Api[method](endpoint, data);
        showToast(isNew ? 'Script created' : 'Script saved', 'success');
        
        if (isNew) {
          // Redirect to edit page
          setTimeout(() => window.location.href = '/scripts', 1000);
        }
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        saveBtn.disabled = false;
        saveBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg> Save';
      }
    });
  }
}

// Keys Page
function initKeysPage() {
  // Generate key
  const generateBtn = document.getElementById('generateKeyBtn');
  if (generateBtn) {
    generateBtn.addEventListener('click', async () => {
      const scriptSelect = document.getElementById('keyScriptSelect');
      const durationInput = document.getElementById('keyDuration');
      const amountInput = document.getElementById('keyAmount');
      
      if (!scriptSelect.value) {
        showToast('Please select a script', 'warning');
        return;
      }
      
      generateBtn.disabled = true;
      generateBtn.textContent = 'Generating...';
      
      try {
        const result = await Api.post('/keys', {
          scriptId: scriptSelect.value,
          duration: parseInt(durationInput.value) || 0,
          amount: parseInt(amountInput.value) || 1
        });
        
        showToast(`${result.keys.length} key(s) generated`, 'success');
        
        // Add to table
        result.keys.forEach(key => {
          addKeyToTable(key);
        });
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        generateBtn.disabled = false;
        generateBtn.textContent = 'Generate Key';
      }
    });
  }
  
  // Copy key
  $$('[data-copy-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      copyToClipboard(btn.dataset.copyKey);
    });
  });
  
  // Revoke key
  $$('[data-revoke-key]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm('Revoke this key?')) return;
      
      const keyId = btn.dataset.revokeKey;
      try {
        await Api.delete(`/keys/${keyId}`);
        showToast('Key revoked', 'success');
        btn.closest('tr').remove();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

function addKeyToTable(key) {
  const tbody = document.querySelector('#keysTable tbody');
  if (!tbody) return;
  
  const row = document.createElement('tr');
  row.innerHTML = `
    <td><code class="key-code">${key.key}</code></td>
    <td>${key.scriptName || key.scriptId}</td>
    <td>${key.duration === 0 ? 'Lifetime' : key.duration + ' days'}</td>
    <td>${formatDate(key.createdAt)}</td>
    <td>
      <button class="btn btn-ghost btn-sm btn-icon" data-copy-key="${key.key}" title="Copy">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
      </button>
      <button class="btn btn-ghost btn-sm btn-icon danger" data-revoke-key="${key.id}" title="Revoke">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
      </button>
    </td>
  `;
  tbody.prepend(row);
  
  // Re-init events for new buttons
  row.querySelector('[data-copy-key]').addEventListener('click', (e) => copyToClipboard(e.currentTarget.dataset.copyKey));
  row.querySelector('[data-revoke-key]').addEventListener('click', (e) => {
    if (!confirm('Revoke this key?')) return;
    const keyId = e.currentTarget.dataset.revokeKey;
    Api.delete(`/keys/${keyId}`).then(() => {
      showToast('Key revoked', 'success');
      row.remove();
    }).catch(err => showToast(err.message, 'error'));
  });
}

// Panels Page
function initPanelsPage() {
  // Create panel form
  const form = document.getElementById('createPanelForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const submitBtn = form.querySelector('button[type="submit"]');
      const formData = new FormData(form);
      const data = Object.fromEntries(formData);
      
      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating...';
      
      try {
        const result = await Api.post('/panels', data);
        showToast('Panel created', 'success');
        form.reset();
        closeModal('createPanelModal');
        // Refresh page or add to grid
        setTimeout(() => window.location.reload(), 1000);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Panel';
      }
    });
  }
  
  // Delete panel
  $$('[data-delete-panel]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this panel?')) return;
      
      const panelId = btn.dataset.deletePanel;
      try {
        await Api.delete(`/panels/${panelId}`);
        showToast('Panel deleted', 'success');
        btn.closest('.panel-card').remove();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

// Premium Page
function initPremiumPage() {
  // Redeem key
  const redeemBtn = document.getElementById('redeemKeyBtn');
  if (redeemBtn) {
    redeemBtn.addEventListener('click', async () => {
      const input = document.getElementById('redeemKeyInput');
      const key = input.value.trim();
      
      if (!key) {
        showToast('Enter a premium key', 'warning');
        return;
      }
      
      redeemBtn.disabled = true;
      redeemBtn.textContent = 'Redeeming...';
      
      try {
        await Api.post('/premium/redeem', { key });
        showToast('Premium activated!', 'success');
        input.value = '';
        setTimeout(() => window.location.reload(), 1500);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        redeemBtn.disabled = false;
        redeemBtn.textContent = 'Redeem';
      }
    });
  }
}

// Settings Page
function initSettingsPage() {
  // Settings navigation
  $$('.settings-nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const target = item.dataset.section;
      
      $$('.settings-nav-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      
      $$('.settings-section').forEach(s => s.classList.remove('active'));
      document.getElementById(`section-${target}`)?.classList.add('active');
    });
  });
  
  // Save settings forms
  $$('.settings-form').forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const submitBtn = form.querySelector('button[type="submit"]');
      const formData = new FormData(form);
      const data = Object.fromEntries(formData);
      
      submitBtn.disabled = true;
      submitBtn.textContent = 'Saving...';
      
      try {
        await Api.put(`/settings/${form.dataset.section}`, data);
        showToast('Settings saved', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Save Changes';
      }
    });
  });
}

// Admin Page
function initAdminPage() {
  // Admin tabs
  initTabs();
  
  // Generate premium key
  const genKeyBtn = document.getElementById('genPremiumKeyBtn');
  if (genKeyBtn) {
    genKeyBtn.addEventListener('click', async () => {
      const planSelect = document.getElementById('adminPlanSelect');
      const durationInput = document.getElementById('adminDurationInput');
      const amountInput = document.getElementById('adminAmountInput');
      
      genKeyBtn.disabled = true;
      genKeyBtn.textContent = 'Generating...';
      
      try {
        const result = await Api.post('/admin/premium-keys', {
          plan: planSelect.value,
          duration: durationInput.value,
          amount: parseInt(amountInput.value) || 1
        });
        
        showToast(`${result.keys.length} premium key(s) created`, 'success');
        
        // Display keys
        const container = document.getElementById('generatedKeysContainer');
        if (container) {
          container.innerHTML = result.keys.map(key => `
            <div class="key-display">
              <code>${key}</code>
              <button class="btn btn-ghost btn-sm btn-icon" data-copy-key="${key}" title="Copy">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
              </button>
            </div>
          `).join('');
          
          container.querySelectorAll('[data-copy-key]').forEach(btn => {
            btn.addEventListener('click', () => copyToClipboard(btn.dataset.copyKey));
          });
        }
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        genKeyBtn.disabled = false;
        genKeyBtn.textContent = 'Generate Keys';
      }
    });
  }
}

// ========================================
// Initialize on DOM Ready
// ========================================
document.addEventListener('DOMContentLoaded', () => {
  // Initialize all components
  initTabs();
  initDropdowns();
  initForms();
  
  // Sidebar toggle
  const sidebarToggle = document.getElementById('sidebarToggle');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  
  if (sidebarToggle) sidebarToggle.addEventListener('click', toggleSidebar);
  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', toggleSidebar);
  if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);
  
  // User menu
  const userMenuTrigger = document.getElementById('userMenuTrigger');
  if (userMenuTrigger) userMenuTrigger.addEventListener('click', toggleUserMenu);
  
  // Modal close buttons
  $$('.modal-close, [data-modal-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-overlay');
      if (modal) closeModal(modal.id);
    });
  });
  
  // Close modal on overlay click
  $$('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });
  
  // Escape key to close modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      closeSidebar();
      closeUserMenu();
    }
  });
  
  // Page-specific initialization
  const page = document.body.dataset.page;
  switch (page) {
    case 'dashboard': initDashboard(); break;
    case 'scripts': initScriptsPage(); break;
    case 'script-editor': initScriptEditor(); break;
    case 'keys': initKeysPage(); break;
    case 'panels': initPanelsPage(); break;
    case 'premium': initPremiumPage(); break;
    case 'settings': initSettingsPage(); break;
    case 'admin': initAdminPage(); break;
  }
  
  // Global search
  const globalSearch = document.getElementById('globalSearch');
  if (globalSearch) {
    globalSearch.addEventListener('input', debounce((e) => {
      const query = e.target.value.toLowerCase();
      // Implement search logic per page
      console.log('Search:', query);
    }, 300));
  }
  
  // Add copy buttons to all code elements
  $$('code.key-code, [data-copy]').forEach(el => {
    if (!el.querySelector('.copy-btn')) {
      const btn = createElement(`
        <button class="copy-btn btn btn-ghost btn-sm btn-icon" title="Copy">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
        </button>
      `);
      btn.addEventListener('click', () => copyToClipboard(el.textContent.trim()));
      el.style.position = 'relative';
      el.appendChild(btn);
    }
  });
  
  console.log('Lua Security Dashboard initialized');
});

// Export for global access
window.App = App;
window.Api = Api;
window.showToast = showToast;
window.openModal = openModal;
window.closeModal = closeModal;
window.copyToClipboard = copyToClipboard;