# Changelog

## Unreleased

- Mascots with `follow` move their pupils towards the pointer.
- `stage.pan` shifts the view.

## 0.5.0

- `ClayMascot`: type a name, get its own clay character. The same name always gives the same one, and `variant` gives another.
- New moods for live 3D: `listening`, `thinking` and `talking`.
- `audio` moves a mascot's mouth with an audio element or a `MediaStream`.
- `thumbclay/mascot` for use without React, and `addObject` in `thumbclay/stage` for your own shapes.
- The website opens with a mascot maker. The objects moved to their own page.

## 0.4.0

- `ClayBuddy`, `ClayPeek`, `ClayLump`, `useClayStatus` and `useClayTime`.
- `ClayLoader` with hop, orbit and morph animations.
- Clay confetti on the success state.
- `ClayState`: ready-made loading, empty, success, error, not-found and offline states.
- `stopMotion` for claymation-style movement, and an optional squish `sound` for live 3D.
- Moods for live 3D: `mood="loading"`, `"success"`, `"error"` or `"sleeping"`.
- The same moods for pictures, `ClayAvatar`, `ClayScene` items and `<thumb-clay>`.
- Fixed a console error when a live object's canvas had no size yet.

## 0.3.1

- Live 3D is much lighter on the GPU: fewer pixels, samples and frames.

## Website

- Much lighter on every device: live 3D draws fewer pixels and frames, and off-screen pictures stop moving.
- Pictures load one by one as needed, instead of whole palettes up front.
- Cache headers, so repeat visits download less.
- Contributing guide, code of conduct, security policy, roadmap and issue templates.
- A still picture on the home page while the live 3D loads.
- `llms.txt`, a short guide for AI coding tools.
- A page for each object, with its own link preview, code and downloads.
- Visitor counts with Vercel Web Analytics. No cookies.

## 0.3.0

- `ClayScene`: several objects arranged together, with four ready-made `scenes`.
- A scene builder on the website: drag objects, save a large PNG, copy the code or a link.
- The code sample on the home page is no longer hidden behind its Copy button on phones.

## 0.2.0

- `ClayAvatar`: an avatar that stays the same for the same name, email or id.
- `avatarFor()` for use without React.
- Tests, and checks that run on every push.
- The website has a link preview image, "Copy link" for each picture, and docs for avatars and image links.
- The npm page now links to the source and the website.

## 0.1.0

- First release: 39 objects as animated pictures, live 3D and a custom element.
