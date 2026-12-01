// The Linux container ships only the server and its traced dependencies.
export default process.env.SAVTECH_STANDALONE === '1' ? { output: 'standalone' } : {};
