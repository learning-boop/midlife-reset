<?php
/**
 * Write and edit an article.
 *
 * The body is edited with Quill and arrives as HTML, which is then rebuilt
 * from an allowlist on save — see sanitise_html. Nothing the editor sends is
 * trusted, including what it was given by a paste from Word.
 */

declare(strict_types=1);

require_once __DIR__ . '/../inc/auth.php';
require_once __DIR__ . '/../inc/html.php';
require_once __DIR__ . '/../inc/admin-ui.php';
require_once __DIR__ . '/../inc/posts.php';

require_login();

$id = (int) ($_GET['id'] ?? 0);
$post = $id > 0 ? post_by_id($id) : null;
if ($id > 0 && !$post) {
    flash('That article no longer exists.', 'bad');
    header('Location: /admin/');
    exit;
}

$errors = [];

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    check_csrf();

    if (($_POST['action'] ?? '') === 'delete' && $post) {
        delete_post((int) $post['id']);
        flash('That article has been deleted.');
        header('Location: /admin/');
        exit;
    }

    $in = [
        'title' => trim((string) ($_POST['title'] ?? '')),
        'slug' => trim((string) ($_POST['slug'] ?? '')),
        'excerpt' => trim((string) ($_POST['excerpt'] ?? '')),
        'body' => (string) ($_POST['body'] ?? ''),
        'image' => trim((string) ($_POST['image'] ?? '')),
        'image_alt' => trim((string) ($_POST['image_alt'] ?? '')),
        'meta_title' => trim((string) ($_POST['meta_title'] ?? '')),
        'meta_description' => trim((string) ($_POST['meta_description'] ?? '')),
        'status' => ($_POST['action'] ?? '') === 'publish' ? 'published' : 'draft',
    ];

    if ($in['title'] === '') {
        $errors[] = 'An article needs a title.';
    }
    if (trim(strip_tags($in['body'])) === '') {
        $errors[] = 'An article needs some words in it.';
    }
    if ($in['image'] !== '' && !safe_url($in['image'])) {
        $errors[] = 'That image address does not look right. Use a path like /images/sleep.jpg.';
    }

    $when = trim((string) ($_POST['published_at'] ?? ''));
    if ($when !== '') {
        $t = strtotime($when);
        if ($t === false) {
            $errors[] = 'That publication date could not be read.';
        } else {
            $in['published_at'] = date('Y-m-d H:i:s', $t);
        }
    }

    if (!$errors) {
        $savedId = save_post($in, $post['id'] ?? null);
        flash($in['status'] === 'published'
            ? 'Published. It is live, and in the sitemap.'
            : 'Saved as a draft. Nobody can see it yet.');
        header('Location: /admin/edit.php?id=' . $savedId);
        exit;
    }

    // Keep what was typed so a validation error does not throw the work away.
    $post = array_merge($post ?? [], $in);
}

$v = function (string $key, string $fallback = '') use ($post): string {
    return (string) ($post[$key] ?? $fallback);
};
$isPublished = ($post['status'] ?? 'draft') === 'published';

admin_head($post ? 'Edit article' : 'New article', true);
admin_bar();
?>
<main>
  <div class="wrap">
    <h1><?= $post && !empty($post['id']) ? 'Edit article' : 'Write a new article' ?></h1>
    <p class="lede">
      <?php if ($isPublished && !empty($post['slug'])): ?>
        Live at <a href="/articles/<?= e($v('slug')) ?>" target="_blank" rel="noopener">/articles/<?= e($v('slug')) ?></a>
      <?php else: ?>
        Save a draft as often as you like — nothing is public until you publish.
      <?php endif; ?>
    </p>

    <?php show_flash(); ?>
    <?php foreach ($errors as $err): ?>
      <p class="note bad"><?= e($err) ?></p>
    <?php endforeach; ?>

    <form method="post" id="form">
      <?= csrf_field() ?>

      <div class="card">
        <label for="title">Title</label>
        <input type="text" id="title" name="title" required maxlength="200"
               value="<?= e($v('title')) ?>" placeholder="Am I in perimenopause?">
        <p class="hint">A question readers actually ask works better than a clever heading.</p>

        <label for="editor">The article</label>
        <div id="editor"><?= $v('body') ?></div>
        <input type="hidden" name="body" id="body">
        <p class="hint">Use Heading 2 for sections. Paste from anywhere — the formatting is cleaned when you save.</p>
      </div>

      <div class="card" style="margin-top:20px">
        <h2 style="margin-top:0">Summary and picture</h2>

        <label for="excerpt">Summary</label>
        <textarea id="excerpt" name="excerpt" maxlength="400"
                  placeholder="Left empty, the opening of the article is used."><?= e($v('excerpt')) ?></textarea>
        <p class="hint">Shown in the article list.</p>

        <label for="image">Picture (optional)</label>
        <input type="text" id="image" name="image" value="<?= e($v('image')) ?>"
               placeholder="/images/articles/sleep.jpg">
        <p class="hint">Upload the file in cPanel first, then put its path here. This is also the picture that shows when the article is shared.</p>

        <label for="image_alt">What the picture shows</label>
        <input type="text" id="image_alt" name="image_alt" maxlength="255"
               value="<?= e($v('image_alt')) ?>" placeholder="A woman walking in a park at dawn">
        <p class="hint">Read aloud to anyone using a screen reader. Leave blank if the picture is decorative.</p>
      </div>

      <div class="card" style="margin-top:20px">
        <h2 style="margin-top:0">How it appears in Google</h2>

        <label for="meta_title">Page title <span class="hint count" id="c-mt"></span></label>
        <input type="text" id="meta_title" name="meta_title" maxlength="200"
               value="<?= e($v('meta_title')) ?>" placeholder="Left empty, the title above is used">
        <p class="hint">Google cuts this off after about 60 characters.</p>

        <label for="meta_description">Description <span class="hint count" id="c-md"></span></label>
        <textarea id="meta_description" name="meta_description" maxlength="400"
                  placeholder="Left empty, the summary is used."><?= e($v('meta_description')) ?></textarea>
        <p class="hint">Google cuts this off after about 160 characters.</p>

        <label for="slug">Web address</label>
        <input type="text" id="slug" name="slug" maxlength="100" value="<?= e($v('slug')) ?>"
               placeholder="made from the title">
        <p class="hint">
          /articles/<span id="slug-preview"><?= e($v('slug') ?: '…') ?></span>
          <?php if ($isPublished): ?>
            — <strong>changing this breaks any link already shared.</strong>
          <?php endif; ?>
        </p>

        <label for="published_at">Publication date</label>
        <input type="datetime-local" id="published_at" name="published_at"
               value="<?= e($v('published_at') ? date('Y-m-d\TH:i', strtotime($v('published_at'))) : '') ?>">
        <p class="hint">Leave empty to use the moment you publish. A future date holds it back until then.</p>
      </div>

      <div class="row">
        <button class="btn" type="submit" name="action" value="publish">
          <?= $isPublished ? 'Update the published article' : 'Publish' ?>
        </button>
        <button class="btn btn-ghost" type="submit" name="action" value="draft">
          Save as a draft
        </button>
        <a class="btn btn-ghost" href="/admin/">Back to the list</a>
        <?php if (!empty($post['id'])): ?>
          <span class="spacer"></span>
          <button class="btn btn-danger" type="submit" name="action" value="delete"
                  onclick="return confirm('Delete this article for good? This cannot be undone.')">
            Delete
          </button>
        <?php endif; ?>
      </div>
    </form>
  </div>
</main>

<script src="https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.js"></script>
<script>
(function () {
  var quill = new Quill('#editor', {
    theme: 'snow',
    placeholder: 'Write the article here…',
    modules: {
      // Deliberately short. Heading 1 is missing because the page already has
      // one — the article's title — and a second would muddle the structure
      // that search engines read. No colours or fonts either: the site's
      // design decides those.
      toolbar: [
        [{ header: [2, 3, false] }],
        ['bold', 'italic', 'underline'],
        ['blockquote'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['link'],
        ['clean'],
      ],
    },
  });

  var form = document.getElementById('form');
  var body = document.getElementById('body');
  form.addEventListener('submit', function () {
    // Quill keeps an empty editor as "<p><br></p>"; send nothing instead, so
    // the server's "needs some words" check sees an empty article as empty.
    var html = quill.root.innerHTML;
    body.value = (html === '<p><br></p>') ? '' : html;
  });

  // Character counters, so the SEO limits are visible while typing rather
  // than discovered later in Google.
  function counter(inputId, outId, limit) {
    var input = document.getElementById(inputId);
    var out = document.getElementById(outId);
    function tick() {
      var n = input.value.length;
      out.textContent = n + ' / ' + limit;
      out.classList.toggle('over', n > limit);
    }
    input.addEventListener('input', tick);
    tick();
  }
  counter('meta_title', 'c-mt', 60);
  counter('meta_description', 'c-md', 160);

  // Show the address as the title is typed, but never overwrite one that has
  // been set by hand or is already live.
  var title = document.getElementById('title');
  var slug = document.getElementById('slug');
  var preview = document.getElementById('slug-preview');
  function slugify(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
  }
  function showSlug() {
    preview.textContent = slug.value !== '' ? slugify(slug.value) : (slugify(title.value) || '…');
  }
  title.addEventListener('input', showSlug);
  slug.addEventListener('input', showSlug);
  showSlug();
})();
</script>
<?php admin_foot(); ?>
