# Shubham Rose Farm

Customer-only rose storefront.

## Open
Double-click index.html to open the site in your browser.

For local hosting, run from this folder

    python -m http.server 4174

Then visit http://127.0.0.1:4174/

## Edit
Edit homepage-photos.js to choose the homepage slideshow photos and captions.
Each entry has a path and a name, for example `{ path: "my-rose.png", name: "Pink Rose" }`.
Reorder, add or remove entries to change the slideshow. Paths are relative to index.html and can be independent of the catalog.
The rose names, prices, descriptions and gallery photo paths are in catalog.js.
Prices appear in the individual galleries only.
Keep the referenced image files alongside the site or at their listed paths.
The site includes individual rose galleries and a five-second homepage slideshow.

## Publish
Upload all files in this folder to a static website hosting service.
