import {
  S3Client,
  ListObjectsV2Command,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const VIDEO_EXT = /\.(mp4|m4v|webm|mov|mkv|avi)$/i;
// Formats that phone browsers play reliably.
const SAFE_EXT = /\.(mp4|m4v|webm)$/i;

let client;

function getClient() {
  if (!client) {
    client = new S3Client({
      region: "auto",
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
      },
    });
  }
  return client;
}

export async function listMovies() {
  const movies = [];
  let token;

  do {
    const res = await getClient().send(
      new ListObjectsV2Command({
        Bucket: process.env.R2_BUCKET,
        ContinuationToken: token,
      })
    );

    for (const obj of res.Contents ?? []) {
      if (!VIDEO_EXT.test(obj.Key)) continue;
      movies.push({
        key: obj.Key,
        size: obj.Size ?? 0,
        modified: obj.LastModified ? obj.LastModified.toISOString() : null,
        playable: SAFE_EXT.test(obj.Key),
      });
    }

    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token);

  movies.sort((a, b) => (b.modified ?? "").localeCompare(a.modified ?? ""));
  return movies;
}

// The phone streams straight from R2 using this temporary link,
// so no movie data passes through Vercel.
export async function signMovie(key, seconds = 6 * 60 * 60) {
  return getSignedUrl(
    getClient(),
    new GetObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key }),
    { expiresIn: seconds }
  );
}
