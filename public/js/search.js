(function () {
  var input = document.getElementById('search-input');
  var results = document.getElementById('search-results');
  var wrapper = document.getElementById('search-wrapper');
  if (!input) return;

  var posts = null;
  var loading = null;

  function loadPosts() {
    if (posts) return Promise.resolve(posts);
    if (!loading) {
      loading = fetch('/search.json')
        .then(function (r) { return r.json(); })
        .then(function (data) { posts = data; return posts; })
        .catch(function () { loading = null; return []; });
    }
    return loading;
  }

  function renderResults(data, q) {
    var matches = data.filter(function (p) {
      return p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q);
    }).slice(0, 8);

    results.textContent = '';

    if (!matches.length) {
      var empty = document.createElement('li');
      empty.className = 'search-no-results';
      empty.textContent = 'No results found.';
      results.appendChild(empty);
    } else {
      matches.forEach(function (p) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        if (p.external_url) a.className = 'external-link';
        a.href = p.external_url || p.url;

        var title = document.createElement('span');
        title.className = 'search-result-title';
        title.textContent = p.title;

        var date = document.createElement('span');
        date.className = 'search-result-date';
        date.textContent = p.date;

        a.appendChild(title);
        a.appendChild(date);
        li.appendChild(a);
        results.appendChild(li);
      });
    }

    results.hidden = false;
  }

  input.addEventListener('focus', loadPosts);

  input.addEventListener('input', function () {
    var q = this.value.trim().toLowerCase();
    if (!q) { results.hidden = true; return; }

    loadPosts().then(function (data) {
      if (input.value.trim().toLowerCase() === q) {
        renderResults(data, q);
      }
    });
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { results.hidden = true; this.value = ''; }
  });

  document.addEventListener('click', function (e) {
    if (!wrapper.contains(e.target)) results.hidden = true;
  });
})();
