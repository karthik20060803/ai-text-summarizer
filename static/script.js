/**
 * Summari — Frontend Script
 * Handles live word count, API calls, loading states, copy-to-clipboard.
 */

document.addEventListener('DOMContentLoaded', () => {

  // ── Element References ──
  const inputText      = document.getElementById('inputText');
  const summaryType    = document.getElementById('summaryType');
  const summarizeBtn   = document.getElementById('summarizeBtn');
  const btnText        = summarizeBtn.querySelector('.btn-text');
  const btnSpinner     = summarizeBtn.querySelector('.btn-spinner');
  const errorAlert     = document.getElementById('errorAlert');
  const errorMessage   = document.getElementById('errorMessage');
  const emptyState     = document.getElementById('emptyState');
  const resultCard     = document.getElementById('resultCard');
  const summaryText    = document.getElementById('summaryText');
  const originalBadge  = document.getElementById('originalWordCount');
  const statOriginal   = document.getElementById('statOriginal');
  const statSummary    = document.getElementById('statSummary');
  const compressionBadge = document.getElementById('compressionBadge');
  const resultTypeBadge  = document.getElementById('resultTypeBadge');
  const copyBtn        = document.getElementById('copyBtn');
  const copyIcon       = document.getElementById('copyIcon');
  const copyLabel      = document.getElementById('copyLabel');

  // ── Utility: word counter ──
  const countWords = (str) => str.trim() ? str.trim().split(/\s+/).length : 0;

  // ── Live word count on textarea ──
  inputText.addEventListener('input', () => {
    const count = countWords(inputText.value);
    originalBadge.textContent = `${count.toLocaleString()} word${count !== 1 ? 's' : ''}`;
  });

  // ── Show / hide error alert ──
  const showError = (msg) => {
    errorMessage.textContent = msg;
    errorAlert.classList.remove('d-none');
    // Auto-dismiss after 6 seconds
    setTimeout(() => errorAlert.classList.add('d-none'), 6000);
  };

  const hideError = () => errorAlert.classList.add('d-none');

  // ── Set loading state ──
  const setLoading = (loading) => {
    summarizeBtn.disabled = loading;
    inputText.disabled    = loading;
    summaryType.disabled  = loading;

    if (loading) {
      btnText.classList.add('d-none');
      btnSpinner.classList.remove('d-none');
    } else {
      btnText.classList.remove('d-none');
      btnSpinner.classList.add('d-none');
    }
  };

  // ── Summary type label map ──
  const typeLabels = {
    short:    'Short Summary',
    medium:   'Medium Summary',
    detailed: 'Detailed Summary',
  };

  // ── Main summarize handler ──
  summarizeBtn.addEventListener('click', async () => {
    const text = inputText.value.trim();
    const type = summaryType.value;

    // Client-side validation
    if (!text) {
      showError('Please paste some text before summarizing.');
      inputText.focus();
      return;
    }

    if (text.length < 50) {
      showError('Your text is too short. Please provide at least 50 characters.');
      inputText.focus();
      return;
    }

    hideError();
    setLoading(true);

    try {
      const response = await fetch('/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, summary_type: type }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Server returned an error with a message
        showError(data.error || 'An unexpected error occurred. Please try again.');
        return;
      }

      // ── Render result ──
      const origWords = data.original_word_count;
      const sumWords  = data.summary_word_count;
      const reduction = origWords > 0
        ? Math.round(((origWords - sumWords) / origWords) * 100)
        : 0;

      summaryText.textContent    = data.summary;
      resultTypeBadge.textContent = typeLabels[type] || 'Summary';
      statOriginal.textContent   = origWords.toLocaleString();
      statSummary.textContent    = sumWords.toLocaleString();
      compressionBadge.textContent = `${reduction}% shorter`;

      // Animate in
      resultCard.classList.remove('d-none');
      emptyState.classList.add('d-none');

      // Reset copy button state
      resetCopyBtn();

      // Scroll output into view on mobile
      if (window.innerWidth < 900) {
        resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

    } catch (err) {
      // Network / fetch failure
      showError('Could not reach the server. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  });

  // ── Allow Ctrl+Enter to trigger summarization ──
  inputText.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      summarizeBtn.click();
    }
  });

  // ── Copy to Clipboard ──
  const resetCopyBtn = () => {
    copyIcon.className  = 'bi bi-clipboard';
    copyLabel.textContent = 'Copy';
    copyBtn.classList.remove('copied');
  };

  copyBtn.addEventListener('click', async () => {
    const text = summaryText.textContent;
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      // Visual feedback
      copyIcon.className    = 'bi bi-clipboard-check';
      copyLabel.textContent = 'Copied!';
      copyBtn.classList.add('copied');

      // Reset after 2.5 seconds
      setTimeout(resetCopyBtn, 2500);
    } catch {
      // Fallback for environments where clipboard API is unavailable
      const range = document.createRange();
      range.selectNodeContents(summaryText);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);

      copyIcon.className    = 'bi bi-clipboard-check';
      copyLabel.textContent = 'Selected!';
      setTimeout(() => {
        selection.removeAllRanges();
        resetCopyBtn();
      }, 2500);
    }
  });

});
