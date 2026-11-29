import { expect, test } from '@playwright/test'
import {
  youtubeOutput,
  youtubeTracks,
  type YoutubeTrack
} from '../src/main/download/youtubeFormats'

const audio: YoutubeTrack = {
  url: 'https://example.org/audio',
  protocol: 'https',
  vcodec: 'none',
  acodec: 'opus',
  language: 'en'
}
const video: YoutubeTrack = {
  url: 'https://example.org/video',
  protocol: 'https',
  height: 1080,
  fps: 60,
  vcodec: 'vp9',
  acodec: 'none'
}

test('YouTube preserves distinct frame rates and a queued choice after refreshing the tracks', () => {
  const slow = { ...video, fps: 29.97 }
  const unknown = { ...video, fps: undefined }
  const tracks = [
    audio,
    slow,
    unknown,
    video,
    { ...video, has_drm: true, fps: 120 },
    { ...video, protocol: 'm3u8', fps: 50 }
  ]
  expect(youtubeTracks([...tracks, video]).videos.map((v) => v.quality.fps)).toEqual([
    60,
    null,
    29.97
  ])
  for (const [fps, expected] of [
    [29.97, slow],
    [60, video],
    [null, unknown],
    [undefined, video]
  ] as const) {
    expect(youtubeOutput(tracks, { format: 'mkv', height: 1080, fps }).tracks).toEqual([
      expected,
      audio
    ])
  }
  expect(() => youtubeOutput(tracks, { format: 'mkv', height: 1080, fps: 30 })).toThrow(
    /no longer available/
  )
})

test('audio output uses one audio stream and keeps the selected language when copying or encoding', () => {
  const aac = { ...audio, acodec: 'mp4a.40.2' }
  const otherLanguage = { ...aac, language: 'fr' }
  expect(youtubeTracks([audio]).videos).toEqual([])
  expect(youtubeOutput([aac, otherLanguage, audio, video], { format: 'm4a' })).toEqual({
    tracks: [aac],
    args: ['-map', '0:a:0', '-c:a', 'copy', '-f', 'ipod']
  })
  expect(youtubeOutput([otherLanguage, audio], { format: 'm4a' }).tracks).toEqual([audio])
  expect(youtubeOutput([audio, video], { format: 'opus' }).args).toContain('copy')
  const combined = { ...video, acodec: 'aac' }
  const mp3 = youtubeOutput([combined], { format: 'mp3' })
  expect(mp3.tracks).toEqual([combined])
  expect(mp3.args).toEqual(['-map', '0:a:0', '-c:a', 'libmp3lame', '-q:a', '2', '-f', 'mp3'])
})
