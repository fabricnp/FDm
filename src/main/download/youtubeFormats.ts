import type { YoutubeFormat, YoutubeVideoQuality } from '../../shared/types'

export interface YoutubeTrack {
  url: string
  protocol: string
  height?: number
  fps?: number | null
  vcodec: string
  acodec: string
  language?: string
  has_drm?: boolean
  filesize?: number
  http_headers?: Record<string, string>
}

interface VideoTracks {
  quality: YoutubeVideoQuality
  tracks: YoutubeTrack[]
}

/** yt-dlp orders tracks from least to most preferred. Preserve that ranking within a quality. */
export function youtubeTracks(formats: YoutubeTrack[]): {
  audio: YoutubeTrack
  audioTracks: YoutubeTrack[]
  videos: VideoTracks[]
} {
  const usable = formats
    .filter(
      (track) => !track.has_drm && track.protocol === 'https' && track.url?.startsWith('https://')
    )
    .reverse()
  const hasAudio = (track: YoutubeTrack): boolean => !!track.acodec && track.acodec !== 'none'
  const audioTracks = usable.filter((track) => track.vcodec === 'none' && hasAudio(track))
  const dedicatedAudio = audioTracks[0]
  const audio = dedicatedAudio ?? usable.find(hasAudio)
  if (!audio) throw new Error('YouTube did not offer downloadable audio for this recording.')

  const videos: VideoTracks[] = []
  for (const track of usable) {
    const { height } = track
    if (
      !height ||
      !Number.isSafeInteger(height) ||
      height < 1 ||
      !track.vcodec ||
      track.vcodec === 'none'
    )
      continue
    const fps = track.fps && Number.isFinite(track.fps) && track.fps > 0 ? track.fps : null
    if (videos.some(({ quality }) => quality.height === height && quality.fps === fps)) continue
    if (hasAudio(track)) videos.push({ quality: { height, fps }, tracks: [track] })
    else if (dedicatedAudio)
      videos.push({ quality: { height, fps }, tracks: [track, dedicatedAudio] })
  }
  return { audio, audioTracks, videos }
}

export function youtubeOutput(
  formats: YoutubeTrack[],
  choice: YoutubeFormat
): { tracks: YoutubeTrack[]; args: string[] } {
  const { audio, audioTracks, videos } = youtubeTracks(formats)
  if (choice.format === 'mkv' || choice.format === 'mp4') {
    // Old queued downloads have no FPS preference. A new choice (including unknown FPS)
    // must still match when its short-lived CDN URLs are refreshed.
    const video = videos.find(
      ({ quality }) =>
        quality.height === choice.height && (choice.fps === undefined || quality.fps === choice.fps)
    )
    if (!video)
      throw new Error(
        'This video quality is no longer available. Add the video again to choose another quality.'
      )
    if (choice.format === 'mkv')
      return {
        tracks: video.tracks,
        args: [
          '-map',
          '0:v:0',
          '-map',
          video.tracks.length === 2 ? '1:a:0' : '0:a:0',
          '-c',
          'copy',
          '-f',
          'matroska'
        ]
      }

    const videoTrack = video.tracks[0]
    const videoAudio = video.tracks.length === 2 ? video.tracks[1] : videoTrack
    const isAac = (track: YoutubeTrack): boolean => /^(aac|mp4a\.40)/i.test(track.acodec)
    const audioTrack =
      audioTracks.find((track) => track.language === videoAudio.language && isAac(track)) ??
      audioTracks.find(isAac) ??
      videoAudio
    const tracks = audioTrack === videoTrack ? [videoTrack] : [videoTrack, audioTrack]
    const videoIsH264 = /^(avc|h264)/i.test(videoTrack.vcodec)
    return {
      tracks,
      args: [
        '-map',
        '0:v:0',
        '-map',
        tracks.length === 2 ? '1:a:0' : '0:a:0',
        '-c:v',
        ...(videoIsH264 ? ['copy'] : ['libx264', '-crf', '18', '-preset', 'medium']),
        '-c:a',
        ...(isAac(audioTrack) ? ['copy'] : ['aac', '-b:a', '192k']),
        '-movflags',
        '+faststart',
        '-f',
        'mp4'
      ]
    }
  }
  const nativeCodec = (track: YoutubeTrack): boolean =>
    choice.format === 'm4a' ? /^(aac|mp4a\.40)/i.test(track.acodec) : track.acodec === choice.format
  const source =
    audioTracks.find((track) => track.language === audio.language && nativeCodec(track)) ?? audio
  const encoders = {
    mp3: ['-c:a', 'libmp3lame', '-q:a', '2'],
    m4a: ['-c:a', 'aac', '-b:a', '192k'],
    opus: ['-c:a', 'libopus', '-b:a', '128k']
  }
  const encoding = nativeCodec(source) ? ['-c:a', 'copy'] : encoders[choice.format]
  return {
    tracks: [source],
    args: ['-map', '0:a:0', ...encoding, '-f', choice.format === 'm4a' ? 'ipod' : choice.format]
  }
}
