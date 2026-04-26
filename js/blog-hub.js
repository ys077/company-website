/**
 * Blog Hub — Live Technology Insights
 * Sources: Hacker News Algolia + Dev.to
 */

(function () {
  /* ── helpers ─────────────────────────────────────── */
  const fmt = (d) =>
    new Date(d).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });

  function renderCard(article) {
    return `
      <div class="blog-card">
        <div class="blog-card-source-tag">${article.source}</div>
        <h3>${article.title}</h3>
        <p class="blog-source">${fmt(article.date)}</p>
        <a href="${article.url || '#'}" target="_blank" rel="noopener noreferrer">Read Article →</a>
      </div>`;
  }

  function renderCards(articles) {
    const container = document.getElementById('blog-container');
    if (!container) return;
    if (!articles.length) {
      container.innerHTML = '<p style="text-align:center;color:#888;">No articles available right now. Try refreshing.</p>';
      return;
    }
    container.innerHTML = articles.map(renderCard).join('');
  }

  function showLoading() {
    const container = document.getElementById('blog-container');
    if (container) container.innerHTML = '<p style="text-align:center;color:#888;padding:40px 0;">Fetching latest technology insights...</p>';
  }

  /* ── API fetchers ─────────────────────────────────── */
  async function fetchHN(query) {
    const res = await fetch(
      `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&hitsPerPage=10`
    );
    const data = await res.json();
    return (data.hits || [])
      .filter(h => h.title && h.url)
      .slice(0, 10)
      .map(h => ({
        source: 'Hacker News',
        title: h.title,
        url: h.url,
        date: h.created_at
      }));
  }

  async function fetchDevTo(tag) {
    const res = await fetch(
      `https://dev.to/api/articles?tag=${encodeURIComponent(tag)}&per_page=10`
    );
    const data = await res.json();
    return (Array.isArray(data) ? data : [])
      .slice(0, 10)
      .map(a => ({
        source: 'Dev.to',
        title: a.title,
        url: a.url,
        date: a.published_at
      }));
  }

  /* ── category → query/tag mapping ────────────────── */
  const CATEGORIES = {
    ''           : { hn: 'technology',    devto: 'technology'  },
    'ai'         : { hn: 'AI',            devto: 'ai'          },
    'cloud'      : { hn: 'cloud',         devto: 'cloud'       },
    'devops'     : { hn: 'DevOps',        devto: 'devops'      },
    'security'   : { hn: 'cybersecurity', devto: 'security'    },
    'datascience': { hn: 'data science',  devto: 'datascience' }
  };

  let currentTag = '';

  async function loadArticles(tag) {
    showLoading();
    const { hn, devto } = CATEGORIES[tag] || CATEGORIES[''];

    try {
      const [hnArticles, devtoArticles] = await Promise.allSettled([
        fetchHN(hn),
        fetchDevTo(devto)
      ]);

      let combined = [];
      if (hnArticles.status === 'fulfilled')    combined.push(...hnArticles.value);
      if (devtoArticles.status === 'fulfilled') combined.push(...devtoArticles.value);

      // Shuffle so sources are mixed
      combined.sort(() => Math.random() - 0.5);

      renderCards(combined);
    } catch (err) {
      const container = document.getElementById('blog-container');
      if (container) container.innerHTML = '<p style="text-align:center;color:#888;">Unable to load technology insights right now.</p>';
      console.error('Blog hub error:', err);
    }
  }

  /* ── filter buttons ───────────────────────────────── */
  function bindFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentTag = btn.getAttribute('data-tag') || '';
        loadArticles(currentTag);
      });
    });
  }

  /* ── search ───────────────────────────────────────── */
  function bindSearch() {
    const input = document.getElementById('blog-search');
    if (!input) return;
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      document.querySelectorAll('.blog-card').forEach(card => {
        const text = card.innerText.toLowerCase();
        card.style.display = text.includes(q) ? '' : 'none';
      });
    });
  }

  /* ── init ─────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    bindFilters();
    bindSearch();
    loadArticles('');
    setInterval(() => loadArticles(currentTag), 1800000);
  });
})();
