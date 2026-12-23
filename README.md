# The Talk Lounge of 401
 
Website for the weekly talk series of Lab 401 (GitHub Pages, no build step).
 
```
index.html            home page (next talk, coming up)
speakers.html         speakers and their talks
talks.html            all talks, with abstracts and slides
admin/add-talk.html   add, edit or delete a talk (shared password)
admin/setup.html      connect the admin page to GitHub (repository owner only)
data/talks.js         the talks
data/series.js        day, venue, speakers
data/lounge-key.js    GitHub key, encrypted with the shared password
assets/css, assets/js styles and scripts
assets/img            logo; speaker photos in speakers/<id>.jpg
```
 
**Add a talk or slides:** use "Add or edit" on the site. For slides, edit the talk and paste the link.
 
**Add a speaker:** add a line to `SPEAKERS` in `data/series.js` and a square photo at `assets/img/speakers/<id>.jpg`.
 
**Password leaked, or someone left:** delete the key on GitHub, then run `admin/setup.html` with a new key and a new password. Changing only the password is not enough, because the old encrypted key stays in the git history.