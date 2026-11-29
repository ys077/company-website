/**
 * Join Our Team - Job Application Form Validation & Submission
 * Sends applications (including resume attachment) directly to basixera12@gmail.com
 */
(function () {
  'use strict';

  const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/basixera12@gmail.com';
  const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB
  const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];

  function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  }

  function isValidPhone(phone) {
    const digits = phone.replace(/[\s\-()+]/g, '');
    return /^\d{10,15}$/.test(digits);
  }

  function isValidUrl(value) {
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }

  function initJoinTeamForm() {
    const modal = document.getElementById('join-team-modal');
    const modalCloseBtn = document.getElementById('join-modal-close');
    const openModalBtns = document.querySelectorAll('[data-open-join-modal]');
    const form = document.getElementById('join-team-form');
    if (!form) return;

    function openModal() {
      if (!modal) return;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      const firstInput = document.getElementById('job-fullname');
      if (firstInput && form.style.display !== 'none') {
        setTimeout(() => firstInput.focus(), 120);
      }
    }

    function closeModal() {
      if (!modal) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    openModalBtns.forEach((btn) => {
      btn.addEventListener('click', openModal);
    });

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeModal);
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) {
          closeModal();
        }
      });
    }

    const alertBox = document.getElementById('join-form-alert');
    const successBox = document.getElementById('join-form-success');
    const resetBtn = document.getElementById('join-reset-btn');
    const submitBtn = document.getElementById('join-submit-btn');

    const resumeInput = document.getElementById('job-resume');
    const resumeDropzone = document.getElementById('resume-dropzone');
    const resumeSelected = document.getElementById('resume-selected-file');
    const resumeFileName = document.getElementById('resume-file-name');
    const resumeRemoveBtn = document.getElementById('resume-remove-btn');

    const fields = {
      fullName: {
        el: document.getElementById('job-fullname'),
        validate: (v) => {
          const val = v.trim();
          if (!val) return 'Full name is required.';
          if (val.length < 2) return 'Please enter at least 2 characters.';
          if (!/^[a-zA-Z\s.'-]+$/.test(val)) {
            return 'Full name should only contain letters and spaces.';
          }
          return '';
        },
      },
      email: {
        el: document.getElementById('job-email'),
        validate: (v) => {
          const val = v.trim();
          if (!val) return 'Email address is required.';
          if (!isValidEmail(val)) return 'Please enter a valid email address.';
          return '';
        },
      },
      phone: {
        el: document.getElementById('job-phone'),
        validate: (v) => {
          const val = v.trim();
          if (!val) return 'Phone number is required.';
          if (!isValidPhone(val)) {
            return 'Enter a valid 10 to 15 digit phone number.';
          }
          return '';
        },
      },
      location: {
        el: document.getElementById('job-location'),
        validate: (v) => {
          if (!v.trim()) return 'Current city / location is required.';
          return '';
        },
      },
      position: {
        el: document.getElementById('job-position'),
        validate: (v) => {
          if (!v.trim()) return 'Please select the role you are applying for.';
          return '';
        },
      },
      experience: {
        el: document.getElementById('job-experience'),
        validate: (v) => {
          if (!v.trim()) return 'Please select your experience level.';
          return '';
        },
      },
      availability: {
        el: document.getElementById('job-availability'),
        validate: (v) => {
          if (!v.trim()) return 'Please select your notice period / availability.';
          return '';
        },
      },
      expectedCtc: {
        el: document.getElementById('job-ctc'),
        validate: (v) => {
          if (!v.trim()) return 'Expected compensation is required.';
          return '';
        },
      },
      portfolioUrl: {
        el: document.getElementById('job-portfolio'),
        validate: (v) => {
          const val = v.trim();
          if (!val) return 'LinkedIn, GitHub, or portfolio URL is required.';
          if (!isValidUrl(val)) {
            return 'Please enter a valid URL starting with https:// or http://';
          }
          return '';
        },
      },
      skills: {
        el: document.getElementById('job-skills'),
        validate: (v) => {
          if (!v.trim()) return 'Please list your key technical skills.';
          return '';
        },
      },
      coverLetter: {
        el: document.getElementById('job-cover'),
        validate: (v) => {
          const val = v.trim();
          if (!val) return 'Please tell us why you want to join BASIXERA TECH.';
          if (val.length < 20) {
            return 'Please write at least 20 characters about your background.';
          }
          return '';
        },
      },
      resume: {
        el: resumeInput,
        targetEl: resumeDropzone,
        validate: () => {
          const file = resumeInput && resumeInput.files && resumeInput.files[0];
          if (!file) return 'Please upload your resume (PDF, DOC, or DOCX).';
          const nameLower = file.name.toLowerCase();
          const validExt = ALLOWED_EXTENSIONS.some((ext) => nameLower.endsWith(ext));
          if (!validExt) {
            return 'Invalid file type. Only PDF, DOC, or DOCX files are allowed.';
          }
          if (file.size > MAX_RESUME_BYTES) {
            return 'Resume file must be 5 MB or smaller.';
          }
          return '';
        },
      },
      declaration: {
        el: document.getElementById('job-declaration'),
        validate: () => {
          const el = document.getElementById('job-declaration');
          if (!el || !el.checked) {
            return 'You must confirm that the information provided is accurate.';
          }
          return '';
        },
      },
    };

    function showError(key, message) {
      const cfg = fields[key];
      if (!cfg || !cfg.el) return;
      const group = cfg.el.closest('.join-form-group');
      const errorEl = group ? group.querySelector('.join-field-error') : null;
      const ariaTarget = cfg.targetEl || cfg.el;

      if (message) {
        ariaTarget.setAttribute('aria-invalid', 'true');
        if (errorEl) {
          errorEl.textContent = message;
          errorEl.classList.add('is-visible');
        }
      } else {
        ariaTarget.removeAttribute('aria-invalid');
        if (errorEl) {
          errorEl.textContent = '';
          errorEl.classList.remove('is-visible');
        }
      }
    }

    function validateField(key) {
      const cfg = fields[key];
      if (!cfg || !cfg.el) return true;
      const rawVal = cfg.el.value || '';
      let message = cfg.validate(rawVal);
      if (
        !message &&
        key !== 'resume' &&
        key !== 'declaration' &&
        window.BasixeraFormSecurity &&
        window.BasixeraFormSecurity.containsMaliciousMarkup(rawVal)
      ) {
        message = 'HTML tags, scripts, or unsafe links are not allowed.';
      }
      showError(key, message);
      return !message;
    }

    function updateResumePreview() {
      const file = resumeInput && resumeInput.files && resumeInput.files[0];
      if (file) {
        resumeFileName.textContent = file.name + ' (' + formatFileSize(file.size) + ')';
        resumeSelected.classList.add('is-visible');
      } else {
        resumeFileName.textContent = '';
        resumeSelected.classList.remove('is-visible');
      }
      validateField('resume');
    }

    Object.keys(fields).forEach((key) => {
      const cfg = fields[key];
      if (!cfg.el) return;
      if (key === 'resume') {
        cfg.el.addEventListener('change', updateResumePreview);
      } else if (key === 'declaration' || cfg.el.tagName === 'SELECT') {
        cfg.el.addEventListener('change', () => validateField(key));
      } else {
        cfg.el.addEventListener('blur', () => validateField(key));
        cfg.el.addEventListener('input', () => {
          if (cfg.el.getAttribute('aria-invalid') === 'true') {
            validateField(key);
          }
        });
      }
    });

    if (resumeDropzone) {
      ['dragenter', 'dragover'].forEach((ev) => {
        resumeDropzone.addEventListener(ev, (e) => {
          e.preventDefault();
          resumeDropzone.classList.add('is-dragover');
        });
      });
      ['dragleave', 'drop'].forEach((ev) => {
        resumeDropzone.addEventListener(ev, (e) => {
          e.preventDefault();
          resumeDropzone.classList.remove('is-dragover');
        });
      });
      resumeDropzone.addEventListener('drop', (e) => {
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          resumeInput.files = e.dataTransfer.files;
          updateResumePreview();
        }
      });
    }

    if (resumeRemoveBtn && resumeInput) {
      resumeRemoveBtn.addEventListener('click', (e) => {
        e.preventDefault();
        resumeInput.value = '';
        updateResumePreview();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        form.reset();
        updateResumePreview();
        Object.keys(fields).forEach((key) => showError(key, ''));
        if (alertBox) {
          alertBox.className = 'join-form-alert';
          alertBox.textContent = '';
        }
        successBox.classList.remove('is-visible');
        form.style.display = '';
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (alertBox) {
        alertBox.className = 'join-form-alert';
        alertBox.textContent = '';
      }

      let firstInvalidKey = null;
      Object.keys(fields).forEach((key) => {
        const valid = validateField(key);
        if (!valid && !firstInvalidKey) {
          firstInvalidKey = key;
        }
      });

      if (firstInvalidKey) {
        const target = fields[firstInvalidKey].targetEl || fields[firstInvalidKey].el;
        if (target && typeof target.scrollIntoView === 'function') {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        if (fields[firstInvalidKey].el && typeof fields[firstInvalidKey].el.focus === 'function') {
          fields[firstInvalidKey].el.focus();
        }
        return;
      }

      if (window.BasixeraFormSecurity && resumeInput && resumeInput.files && resumeInput.files[0]) {
        const resumeSecurityMsg = await window.BasixeraFormSecurity.validateResumeFile(
          resumeInput.files[0],
          MAX_RESUME_BYTES
        );
        if (resumeSecurityMsg) {
          showError('resume', resumeSecurityMsg);
          if (resumeDropzone && typeof resumeDropzone.scrollIntoView === 'function') {
            resumeDropzone.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          return;
        }
      }

      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending Application...';

      try {
        const formData = new FormData(form);
        const response = await fetch(FORMSUBMIT_ENDPOINT, {
          method: 'POST',
          body: formData,
          headers: {
            Accept: 'application/json',
          },
        });
        const json = await response.json();

        if (response.ok && (json.success === true || json.success === 'true')) {
          form.style.display = 'none';
          successBox.classList.add('is-visible');
          form.reset();
          updateResumePreview();
        } else {
          throw new Error(json.message || 'Unable to submit application right now.');
        }
      } catch (err) {
        if (alertBox) {
          alertBox.textContent =
            err.message ||
            'Something went wrong while sending your application. Please try again.';
          alertBox.classList.add('is-error');
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initJoinTeamForm);
  } else {
    initJoinTeamForm();
  }
})();
