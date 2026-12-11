# R2 Movie Player (Next.js + Cloudflare R2 + Vercel)

A private, password-protected movie player. Movies live in Cloudflare R2, the site runs on Vercel, and your phone streams the video straight from R2. Your PC can be off.

Movie data never passes through Vercel, so Vercel bandwidth limits do not apply to the video itself.

## 1. Prepare the movie

Phones play **MP4 (H.264 video + AAC audio)** best. If your file is MKV or AVI, convert it with HandBrake (preset "Fast 1080p30" or "Fast 720p30", format MP4).

## 2. Create the R2 bucket

1. Cloudflare dashboard > **R2 Object Storage** > **Create bucket** (example name: `my-movies`).
2. R2 overview page > **Manage API tokens** > **Create API token**.
   - Permission: **Object Read & Write**
   - Scope: only your movie bucket
3. Copy these four values:
   - Account ID (shown on the R2 overview page)
   - Access Key ID
   - Secret Access Key
   - Bucket name

## 3. Upload the movie

- **Small files:** drag and drop in the bucket page of the dashboard (the dashboard limits uploads to roughly 300 MB per file).
- **Full movies:** use **rclone** (free, resumable):

```
rclone config
#   n) New remote, name: r2, type: s3, provider: Cloudflare
#   paste Access Key ID, Secret Access Key
#   endpoint: https://<ACCOUNT_ID>.r2.cloudflarestorage.com
rclone copy "D:\Movies\MyMovie.mp4" r2:my-movies --progress
```

Files in subfolders are fine too.

## 4. Run locally (optional)

```
npm install
cp .env.example .env.local      # then fill in the values
npm run dev
```

Open http://localhost:3000

## 5. Deploy to Vercel

1. Push this folder to a GitHub repository.
2. Vercel dashboard > **Add New > Project** > import the repository.
3. Under **Environment Variables**, add all six from `.env.example`:

| Name | Value |
|---|---|
| `R2_ACCOUNT_ID` | your Cloudflare account ID |
| `R2_ACCESS_KEY_ID` | R2 token access key |
| `R2_SECRET_ACCESS_KEY` | R2 token secret |
| `R2_BUCKET` | bucket name |
| `APP_PASSWORD` | the password you will type on your phone |
| `SESSION_SECRET` | any long random text |

4. Click **Deploy**, then open the Vercel link on your phone, enter the password, and tap a movie.

## How it works

- `middleware.js` blocks every page and API route until you log in.
- `lib/r2.js` lists the bucket and creates a temporary 6-hour signed link for the chosen movie.
- `components/Player.jsx` plays that link with the browser's native video player, with:
  - resume from where you stopped
  - -10s / +10s buttons
  - speed control (0.75x to 2x)
  - screen stays awake while playing
  - automatic link refresh if it expires mid-movie
- R2 supports range requests, so seeking works without downloading the whole file.

## Notes

- Only upload movies you have the right to store and watch this way.
- Keep your password private. Anyone with it can watch.
- Playing uses mobile data (about 1 to 3 GB for a typical movie). The page only works with internet.
