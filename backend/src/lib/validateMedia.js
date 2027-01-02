const IMAGE_DATA_URL_RE =
  /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const AUDIO_DATA_URL_RE =
  /^data:audio\/(webm|mp4|mpeg|mp3|ogg|wav|x-m4a|aac)(?:;[a-z0-9=.,-]+)*;base64,[A-Za-z0-9+/=]+$/i;
const VIDEO_DATA_URL_RE =
  /^data:video\/(mp4|webm|quicktime|ogg)(?:;[a-z0-9=.,-]+)*;base64,[A-Za-z0-9+/=]+$/i;

export const MEDIA_LIMITS = {
  profilePic: 2_000_000,
  chatImage: 4_500_000,
  postImage: 4_500_000,
  audio: 6_000_000,
  video: 8_000_000,
};

export const isValidImageDataUrl = (value, maxLength = MEDIA_LIMITS.chatImage) =>
  typeof value === "string" &&
  value.length > 0 &&
  value.length <= maxLength &&
  IMAGE_DATA_URL_RE.test(value);

export const isValidAudioDataUrl = (value, maxLength = MEDIA_LIMITS.audio) =>
  typeof value === "string" &&
  value.length > 0 &&
  value.length <= maxLength &&
  AUDIO_DATA_URL_RE.test(value);

export const isValidVideoDataUrl = (value, maxLength = MEDIA_LIMITS.video) =>
  typeof value === "string" &&
  value.length > 0 &&
  value.length <= maxLength &&
  VIDEO_DATA_URL_RE.test(value);
