const [owner, repo] = process.env.GITHUB_REPOSITORY.split('/')
export default {
  extends: './electron-builder.yml',
  publish: [{ provider: 'github', owner, repo }],
  ...(process.platform === 'darwin' &&
    !process.env.CSC_LINK && {
      mac: { identity: '-', hardenedRuntime: false }
    })
}
