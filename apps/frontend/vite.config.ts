import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import os from 'os'
import path from 'path'

const VIRTUAL_INTERFACE_PATTERN = /vEthernet|WSL|Docker|VMware|VirtualBox|Hyper-V|Loopback|Tailscale|ZeroTier|Hamachi|utun|tun|tap/i

function isPrivateIpv4(address: string): boolean {
    if (address.startsWith('192.168.') || address.startsWith('10.')) return true
    const match = /^172\.(\d+)\./.exec(address)
    if (!match) return false
    const secondOctet = Number(match[1])
    return secondOctet >= 16 && secondOctet <= 31
}

function pickLanIpv4(): string | null {
    const interfaces = os.networkInterfaces()
    const candidates: Array<{ name: string; address: string; score: number }> = []

    for (const [name, entries] of Object.entries(interfaces)) {
        if (!entries) continue
        for (const entry of entries) {
            const isIpv4 = entry.family === 'IPv4' || (entry.family as unknown) === 4
            if (!isIpv4 || entry.internal) continue

            let score = 0
            if (!VIRTUAL_INTERFACE_PATTERN.test(name)) score += 10
            if (/wi-?fi|wlan/i.test(name)) score += 5
            else if (/ethernet/i.test(name)) score += 3
            if (isPrivateIpv4(entry.address)) score += 2

            candidates.push({ name, address: entry.address, score })
        }
    }

    candidates.sort((a, b) => b.score - a.score)
    return candidates[0]?.address ?? null
}

function lanOriginPlugin(): Plugin {
    return {
        name: 'dev-lan-origin',
        configureServer(server) {
            server.middlewares.use('/__lan-origin', (req, res) => {
                const ip = pickLanIpv4()
                const protocol = server.config.server.https ? 'https' : 'http'
                const hostHeader = req.headers.host || ''
                const portMatch = /:(\d+)$/.exec(hostHeader)
                const port = portMatch ? portMatch[1] : String(server.config.server.port || 5173)
                const origin = ip ? `${protocol}://${ip}:${port}` : null

                res.setHeader('Content-Type', 'application/json')
                res.setHeader('Cache-Control', 'no-store')
                res.end(JSON.stringify({ origin }))
            })
        },
    }
}

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react(), lanOriginPlugin()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    server: {
        host: '0.0.0.0',
        port: 5173,
        allowedHosts: true,
        proxy: {
            '/api': {
                target: 'http://localhost:3000',
                changeOrigin: true,
            },
        },
    },
})
