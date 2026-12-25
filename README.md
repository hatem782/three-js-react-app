# 3D assets

A website that shows every 3D model of this project, folder by folder.

```bash
npm install
npm run dev
```

- Each folder of `public/models/` is a card (and `public/archive/`, the older models). Open one to see all its models in 3D.
- **Show all** shows every model on one page, grouped by folder.
- Point at a model to turn it, or drag it.
- **Copy path** copies `/models/Animals_T/cow.glb`, or the full path on this computer: choose it at the top. The full path is only offered by `npm run dev`, never by a build.
- Models that you add to `public/` or remove from it appear by themselves.

| File | Job |
|---|---|
| `vite.config.ts` | Lists the models |
| `src/browser/tree.ts` | Folders, names, search |
| `src/browser/studio.ts` | Light, camera, loading and drawing |
| `src/browser/ModelView.tsx` | One 3D model in a card |
| `src/App.tsx` | The page |

The earlier city scene is still in `src/Scenes/ApocalypseCity/`; `ApocalypseCityApp.tsx` shows it.
