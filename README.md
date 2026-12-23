# The Talk Lounge of 401

Website for the weekly talk series of Lab 401 (GitHub Pages, no build step).

```
index.html            home page
admin/add-talk.html   add, edit or delete a talk (shared password)
admin/setup.html      connect the admin page to GitHub (repository owner only)
data/talks.js         the talks
data/series.js        day, venue, speakers
data/lounge-key.js    GitHub key, encrypted with the shared password
assets/css, assets/js styles and scripts
assets/img            logo; speaker photos in speakers/<id>.jpg
```

**Add a talk:** use "Add or edit a talk" on the site.

**Add a speaker:** add a line to `SPEAKERS` in `data/series.js` and a square photo at `assets/img/speakers/<id>.jpg`.
