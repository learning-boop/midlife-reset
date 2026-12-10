<?php
/**
 * Write and edit an article.
 *
 * Two columns: the writing on the left, everything about the article on the
 * right, each group in its own bordered panel. The point is that it is always
 * obvious which settings belong together and what is still to fill in.
 *
 * The body arrives as HTML from Quill and is rebuilt from an allowlist on
 * save — see sanitise_html. Nothing the editor sends is trusted, including
 * whatever came with a paste from Word.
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
        $errors[] = 'That picture address does not look right.';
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
        header('Location: /admin/edit?id=' . $savedId);
        exit;
    }

    // Keep what was typed, so a validation error does not throw the work away.
    $post = array_merge($post ?? [], $in);
}

$v = function (string $key, string $fallback = '') use ($post): string {
    return (string) ($post[$key] ?? $fallback);
};
$isPublished = ($post['status'] ?? 'draft') === 'published';
$image = $v('image');

admin_head($post && !empty($post['id']) ? 'Edit article' : 'New article', true);
admin_bar(true, 'articles');
?>
<main>
  <div class="wrap">
    <h1><?= $post && !empty($post['id']) ? 'Edit article' : 'Write a new article' ?></h1>
    <p class="lede">
      <?php if ($isPublished && $v('slug') !== ''): ?>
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

      <div class="editor-grid">

        <!-- ── the writing ───────────────────────────────────────── -->
        <div class="col-main">
          <div class="panel">
            <div class="panel-head"><h2>The article</h2></div>
            <div class="panel-body">
              <label for="title">Title</label>
              <input type="text" id="title" name="title" required maxlength="200"
                     value="<?= e($v('title')) ?>" placeholder="Am I in perimenopause?">
              <p class="hint">A question readers actually ask works better than a clever heading.</p>

              <label for="editor">The words</label>
              <div id="editor"><?= $v('body') ?></div>
              <input type="hidden" name="body" id="body">
              <p class="hint">
                Heading 2 for sections. Use the picture button in the toolbar to put a
                photograph inside the article. Paste from anywhere — the formatting is
                cleaned when you save.
              </p>
            </div>
          </div>
        </div>

        <!-- ── everything about it ───────────────────────────────── -->
        <div class="col-side">

          <div class="panel">
            <div class="panel-head"><h2>Main picture</h2></div>
            <div class="panel-body">
              <div class="pic<?= $image !== '' ? ' has' : '' ?>" id="pic">
                <?php if ($image !== ''): ?>
                  <img class="pic-preview" id="pic-preview" src="<?= e($image) ?>" alt="">
                <?php else: ?>
                  <div class="pic-empty" id="pic-empty">
                    No picture yet.<br>This is what shows when the article is shared.
                  </div>
                  <img class="pic-preview" id="pic-preview" src="" alt="" hidden>
                <?php endif; ?>

                <input type="hidden" name="image" id="image" value="<?= e($image) ?>">
                <input type="file" id="pic-file" accept="image/jpeg,image/png,image/webp,image/gif" hidden>

                <div class="row">
                  <button type="button" class="btn btn-ghost btn-small" id="pic-choose">
                    <?= $image !== '' ? 'Replace picture' : 'Upload a picture' ?>
                  </button>
                  <button type="button" class="btn btn-danger btn-small" id="pic-clear"
                          <?= $image === '' ? 'hidden' : '' ?>>Remove</button>
                  <span class="uploading" id="pic-status"></span>
                </div>
              </div>

              <label for="image_alt">What the picture shows</label>
              <input type="text" id="image_alt" name="image_alt" maxlength="255"
                     value="<?= e($v('image_alt')) ?>" placeholder="A woman walking at dawn">
              <p class="hint">Read aloud to anyone using a screen reader. Leave blank if it is decorative.</p>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head"><h2>Summary</h2></div>
            <div class="panel-body">
              <textarea id="excerpt" name="excerpt" maxlength="400"
                        placeholder="Left empty, the opening of the article is used."><?= e($v('excerpt')) ?></textarea>
              <p class="hint">Shown in the article list.</p>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head">
              <h2>In Google</h2>
              <span class="aside">how it appears in search</span>
            </div>
            <div class="panel-body">
              <label for="meta_title">Page title <span class="count" id="c-mt"></span></label>
              <input type="text" id="meta_title" name="meta_title" maxlength="200"
                     value="<?= e($v('meta_title')) ?>" placeholder="Left empty, the title is used">
              <p class="hint">Cut off after about 60 characters.</p>

              <label for="meta_description">Description <span class="count" id="c-md"></span></label>
              <textarea id="meta_description" name="meta_description" maxlength="400"
                        placeholder="Left empty, the summary is used."><?= e($v('meta_description')) ?></textarea>
              <p class="hint">Cut off after about 160 characters.</p>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head"><h2>Address and date</h2></div>
            <div class="panel-body">
              <label for="slug">Web address</label>
              <input type="text" id="slug" name="slug" maxlength="100" value="<?= e($v('slug')) ?>"
                     placeholder="made from the title">
              <p class="hint">
                /articles/<span id="slug-preview"><?= e($v('slug') ?: '…') ?></span>
                <?php if ($isPublished): ?><br><strong>Changing this breaks any link already shared.</strong><?php endif; ?>
              </p>

              <label for="published_at">Publication date</label>
              <input type="datetime-local" id="published_at" name="published_at"
                     value="<?= e($v('published_at') ? date('Y-m-d\TH:i', (int) strtotime($v('published_at'))) : '') ?>">
              <p class="hint">Empty means the moment you publish. A future date holds it back.</p>
            </div>
          </div>

        </div>
      </div>

      <div class="actions">
        <div class="row">
          <button class="btn" type="submit" name="action" value="publish">
            <?= $isPublished ? 'Update the published article' : 'Publish' ?>
          </button>
          <button class="btn btn-ghost" type="submit" name="action" value="draft">Save as a draft</button>
          <a class="btn btn-ghost" href="/admin/">Back to the list</a>
          <?php if (!empty($post['id'])): ?>
            <span class="spacer"></span>
            <button class="btn btn-danger" type="submit" name="action" value="delete"
                    onclick="return confirm('Delete this article for good? This cannot be undone.')">Delete</button>
          <?php endif; ?>
        </div>
      </div>
    </form>
  </div>
</main>

<script src="https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.js"></script>
<script>
(function () {
  var csrf = document.querySelector('input[name=csrf]').value;

  /* Sends one file to the upload endpoint and hands back its address. Everything that
     can go wrong is reported in words rather than left as a silent failure:
     an upload that appears to do nothing is the worst kind. */
  function upload(file) {
    var data = new FormData();
    data.append('csrf', csrf);
    data.append('file', file);
    return fetch('/admin/upload', { method: 'POST', body: data })
      .then(function (r) { return r.json().catch(function () {
        throw new Error('The server did not answer properly. Is the uploads folder there?');
      }); })
      .then(function (d) {
        if (!d.ok) { throw new Error(d.error || 'The upload failed.'); }
        return d.url;
      });
  }

  /* ── the main picture ───────────────────────────────────────────── */
  var pic = document.getElementById('pic');
  var field = document.getElementById('image');
  var fileInput = document.getElementById('pic-file');
  var preview = document.getElementById('pic-preview');
  var empty = document.getElementById('pic-empty');
  var status = document.getElementById('pic-status');
  var chooseBtn = document.getElementById('pic-choose');
  var clearBtn = document.getElementById('pic-clear');

  function showPicture(url) {
    field.value = url;
    if (url) {
      preview.src = url;
      preview.hidden = false;
      if (empty) { empty.hidden = true; }
      pic.classList.add('has');
      chooseBtn.textContent = 'Replace picture';
      clearBtn.hidden = false;
    } else {
      preview.src = '';
      preview.hidden = true;
      if (empty) { empty.hidden = false; }
      pic.classList.remove('has');
      chooseBtn.textContent = 'Upload a picture';
      clearBtn.hidden = true;
    }
  }

  chooseBtn.addEventListener('click', function () { fileInput.click(); });
  clearBtn.addEventListener('click', function () { showPicture(''); });

  fileInput.addEventListener('change', function () {
    var file = fileInput.files && fileInput.files[0];
    if (!file) { return; }
    status.textContent = 'Uploading…';
    chooseBtn.disabled = true;
    upload(file)
      .then(function (url) { showPicture(url); status.textContent = 'Uploaded.'; })
      .catch(function (err) { status.textContent = err.message; })
      .then(function () {
        chooseBtn.disabled = false;
        fileInput.value = '';
        setTimeout(function () {
          if (status.textContent === 'Uploaded.') { status.textContent = ''; }
        }, 2500);
      });
  });

  /* ── the editor ─────────────────────────────────────────────────── */
  var quill = new Quill('#editor', {
    theme: 'snow',
    placeholder: 'Write the article here…',
    modules: {
      toolbar: {
        // Heading 1 is missing because the page already has one — the
        // article's title — and a second muddles the structure search
        // engines read. No colours or fonts: the site decides those.
        container: [
          [{ header: [2, 3, false] }],
          ['bold', 'italic', 'underline'],
          ['blockquote'],
          [{ list: 'ordered' }, { list: 'bullet' }],
          ['link', 'image'],
          ['clean'],
        ],
        handlers: {
          // Quill's own image button embeds the file into the page as a
          // base64 string, which bloats the article and cannot be cached.
          // This uploads it and inserts an ordinary <img src>.
          image: function () {
            var input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/jpeg,image/png,image/webp,image/gif';
            input.onchange = function () {
              var file = input.files && input.files[0];
              if (!file) { return; }
              var range = quill.getSelection(true);
              quill.insertText(range.index, 'Uploading…\n');
              upload(file)
                .then(function (url) {
                  quill.deleteText(range.index, 'Uploading…\n'.length);
                  quill.insertEmbed(range.index, 'image', url, 'user');
                  quill.setSelection(range.index + 1);
                })
                .catch(function (err) {
                  quill.deleteText(range.index, 'Uploading…\n'.length);
                  alert(err.message);
                });
            };
            input.click();
          },
        },
      },
    },
  });

  var form = document.getElementById('form');
  var body = document.getElementById('body');
  form.addEventListener('submit', function () {
    // Quill keeps an empty editor as "<p><br></p>"; send nothing instead, so
    // the server's "needs some words" check sees empty as empty.
    var html = quill.root.innerHTML;
    body.value = (html === '<p><br></p>') ? '' : html;
  });

  /* ── counters and the address preview ───────────────────────────── */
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

  var title = document.getElementById('title');
  var slug = document.getElementById('slug');
  var slugOut = document.getElementById('slug-preview');
  function slugify(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
  }
  function showSlug() {
    slugOut.textContent = slug.value !== '' ? slugify(slug.value) : (slugify(title.value) || '…');
  }
  title.addEventListener('input', showSlug);
  slug.addEventListener('input', showSlug);
  showSlug();
})();
</script>
<?php admin_foot(); ?>
