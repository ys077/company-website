/**
 * BASIXERA TECH — Client-Side Form & Input Security Shield
 * Protects all forms and user inputs against HTML/script injection (XSS),
 * dangerous URI schemes, spoofed file uploads, honeypot bots, and rapid spam.
 */
(function () {
  'use strict';

  const PAGE_LOAD_TIME = Date.now();
  const MIN_HUMAN_TIME_MS = 1200;
  const SUBMIT_COOLDOWN_MS = 15000;

  // Patterns that indicate HTML/script injection or active payload attempts
  const MALICIOUS_PATTERNS = [
    /<\s*\/?\s*[a-z!/?][^>]*>/i, // Any HTML/XML/script/style/iframe/svg tag
    /\b(?:javascript|vbscript|data)\s*:/i, // Dangerous URI schemes
    /\bon(?:abort|blur|change|click|dblclick|error|focus|input|keydown|keypress|keyup|load|mousedown|mousemove|mouseout|mouseover|mouseup|reset|resize|scroll|select|submit|unload)\s*=/i, // Inline event handlers
    /<\s*script|&lt;\s*script/i, // Encoded or raw script tags
    /\$\{[^}]*\}|\{\{[^}]*\}\}/, // Template injection syntax
    /^[=+\-@]\s*(?:cmd|powershell|system|exec|import|hyperlink)\b/i, // Formula injection
  ];

  const DANGEROUS_EXTENSIONS = [
    '.exe', '.bat', '.cmd', '.sh', '.ps1', '.vbs', '.js', '.mjs', '.cjs',
    '.php', '.py', '.rb', '.pl', '.html', '.htm', '.svg', '.xml', '.jar',
    '.msi', '.dll', '.scr', '.com', '.pif', '.hta',
  ];

  function stripControlChars(str) {
    return String(str || '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  }

  function sanitizeText(value, maxLength) {
    const cleaned = stripControlChars(value).trim();
    if (maxLength && cleaned.length > maxLength) {
      return cleaned.slice(0, maxLength);
    }
    return cleaned;
  }

  function containsMaliciousMarkup(value) {
    if (!value) return false;
    const text = stripControlChars(value);
    return MALICIOUS_PATTERNS.some((regex) => regex.test(text));
  }

  function getFieldLabel(el) {
    if (!el) return 'This field';
    const id = el.id;
    if (id) {
      const label = document.querySelector('label[for="' + id + '"]');
      if (label) {
        return label.textContent.replace(/\*/g, '').trim();
      }
    }
    return el.name || 'This field';
  }

  function getOrCreateSecurityBanner(form) {
    let banner = form.querySelector('.sec-form-banner');
    if (banner) return banner;

    banner = document.createElement('div');
    banner.className = 'sec-form-banner';
    banner.setAttribute('role', 'alert');
    banner.style.cssText =
      'display:none;margin-bottom:1rem;padding:0.85rem 1rem;border-radius:6px;' +
      'background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;font-size:0.875rem;line-height:1.45;';
    form.insertBefore(banner, form.firstChild);
    return banner;
  }

  function showSecurityBanner(form, message) {
    const banner = getOrCreateSecurityBanner(form);
    if (message) {
      banner.textContent = message;
      banner.style.display = 'block';
    } else {
      banner.textContent = '';
      banner.style.display = 'none';
    }
  }

  /**
   * Checks file extension, size, and magic header bytes to prevent spoofed uploads
   * (e.g. an HTML/script/executable file renamed to resume.pdf).
   */
  async function validateResumeFile(file, maxBytes) {
    if (!file) {
      return 'Please upload your resume (PDF, DOC, or DOCX).';
    }
    const nameLower = (file.name || '').toLowerCase();
    const allowedExt = ['.pdf', '.doc', '.docx'];
    const hasAllowedExt = allowedExt.some((ext) => nameLower.endsWith(ext));

    // Block double extensions like "resume.html.pdf" or "payload.exe.docx"
    const parts = nameLower.split('.');
    const hasDangerousInnerExt =
      parts.length > 2 &&
      parts.slice(1, -1).some((p) => DANGEROUS_EXTENSIONS.includes('.' + p));

    if (!hasAllowedExt || hasDangerousInnerExt) {
      return 'Invalid file type. Only genuine PDF, DOC, or DOCX files are allowed.';
    }

    if (file.size <= 0) {
      return 'The selected file appears to be empty.';
    }
    if (file.size > (maxBytes || 5 * 1024 * 1024)) {
      return 'Resume file must be 5 MB or smaller.';
    }

    // Verify magic bytes when File.slice/arrayBuffer is supported
    if (typeof file.slice === 'function') {
      try {
        const buffer = await file.slice(0, 8).arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const isPdf =
          bytes[0] === 0x25 &&
          bytes[1] === 0x50 &&
          bytes[2] === 0x44 &&
          bytes[3] === 0x46; // %PDF
        const isDoc =
          bytes[0] === 0xd0 &&
          bytes[1] === 0xcf &&
          bytes[2] === 0x11 &&
          bytes[3] === 0xe0; // OLE2 Compound (.doc)
        const isDocx =
          bytes[0] === 0x50 &&
          bytes[1] === 0x4b &&
          (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07); // ZIP (.docx)

        if (nameLower.endsWith('.pdf') && !isPdf) {
          return 'The uploaded PDF file failed security verification. Please upload a valid PDF.';
        }
        if (nameLower.endsWith('.doc') && !isDoc) {
          return 'The uploaded DOC file failed security verification. Please upload a valid Word document.';
        }
        if (nameLower.endsWith('.docx') && !isDocx) {
          return 'The uploaded DOCX file failed security verification. Please upload a valid Word document.';
        }
      } catch (_err) {
        // Ignore if browser environment lacks FileReader/slice arrayBuffer
      }
    }

    return '';
  }

  function checkRateLimit(formId) {
    try {
      const key = 'basixera_form_last_' + (formId || 'default');
      const last = Number(sessionStorage.getItem(key) || 0);
      if (last && Date.now() - last < SUBMIT_COOLDOWN_MS) {
        const waitSec = Math.ceil((SUBMIT_COOLDOWN_MS - (Date.now() - last)) / 1000);
        return 'Please wait ' + waitSec + ' seconds before submitting again.';
      }
    } catch (_err) {
      // Ignore storage errors
    }
    return '';
  }

  function recordSubmit(formId) {
    try {
      const key = 'basixera_form_last_' + (formId || 'default');
      sessionStorage.setItem(key, String(Date.now()));
    } catch (_err) {
      // Ignore storage errors
    }
  }

  function enforceMaxLengths(form) {
    const textInputs = form.querySelectorAll(
      'input[type="text"], input[type="email"], input[type="tel"], input[type="url"]'
    );
    textInputs.forEach((input) => {
      if (input.name === '_honey') return;
      if (!input.hasAttribute('maxlength')) {
        input.setAttribute(
          'maxlength',
          input.type === 'url' ? '300' : input.type === 'email' ? '160' : '150'
        );
      }
    });
    form.querySelectorAll('textarea').forEach((ta) => {
      if (!ta.hasAttribute('maxlength')) {
        ta.setAttribute('maxlength', '2500');
      }
    });
  }

  function validateFormSecurity(form) {
    showSecurityBanner(form, '');

    // 1. Honeypot bot check
    const honey = form.querySelector('input[name="_honey"]');
    if (honey && honey.value.trim() !== '') {
      return { ok: false, silent: true, message: 'Bot submission blocked.' };
    }

    // 2. Minimum human interaction time check
    if (Date.now() - PAGE_LOAD_TIME < MIN_HUMAN_TIME_MS) {
      return {
        ok: false,
        message: 'Submission blocked: please take a moment to review your entries.',
      };
    }

    // 3. Cooldown check
    const rateMsg = checkRateLimit(form.id);
    if (rateMsg) {
      return { ok: false, message: rateMsg };
    }

    // 4. Scan all visible text/email/tel/url/textarea inputs for HTML or script injection
    const inputs = form.querySelectorAll(
      'input[type="text"], input[type="email"], input[type="tel"], input[type="url"], textarea'
    );
    for (let i = 0; i < inputs.length; i++) {
      const el = inputs[i];
      if (el.name === '_honey' || el.type === 'hidden') continue;
      const maxLen = Number(el.getAttribute('maxlength') || 2500);
      const cleaned = sanitizeText(el.value, maxLen);
      if (el.value !== cleaned && stripControlChars(el.value).trim() !== el.value) {
        el.value = cleaned;
      }
      if (containsMaliciousMarkup(cleaned)) {
        const label = getFieldLabel(el);
        return {
          ok: false,
          field: el,
          message:
            'Security alert: HTML tags, scripts, or unsafe links are not allowed in "' +
            label +
            '".',
        };
      }
    }

    return { ok: true };
  }

  function attachGlobalFormShield() {
    const forms = document.querySelectorAll('form');
    forms.forEach((form) => {
      if (form.classList.contains('wa-input-row')) return;

      enforceMaxLengths(form);

      // Capture phase runs BEFORE any form's own submit handler
      form.addEventListener(
        'submit',
        function (e) {
          const result = validateFormSecurity(form);
          if (!result.ok) {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (!result.silent) {
              showSecurityBanner(form, result.message);
              if (result.field && typeof result.field.focus === 'function') {
                result.field.focus();
              }
            }
            return;
          }
          recordSubmit(form.id);
        },
        true
      );
    });
  }

  window.BasixeraFormSecurity = {
    sanitizeText,
    containsMaliciousMarkup,
    validateResumeFile,
    validateFormSecurity,
    showSecurityBanner,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachGlobalFormShield);
  } else {
    attachGlobalFormShield();
  }
})();
