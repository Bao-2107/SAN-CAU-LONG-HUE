import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import QRCode from 'qrcode';

async function resolvePublicAppOrigin(signal: AbortSignal): Promise<string> {
    const configuredUrl = import.meta.env.VITE_PUBLIC_APP_URL?.trim();
    if (configuredUrl) return configuredUrl;

    const isLocalhost = ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
    if (import.meta.env.DEV && isLocalhost) {
        try {
            const response = await fetch('/__lan-origin', { cache: 'no-store', signal });
            if (response.ok) {
                const payload = (await response.json()) as { origin?: string | null };
                if (payload.origin) return payload.origin;
            }
        } catch (error) {
            if ((error as Error).name === 'AbortError') throw error;
        }
    }

    return window.location.origin;
}

export default function BookingCheckInQr({ token }: { token: string }) {
    const [image, setImage] = useState('');
    const [error, setError] = useState(false);
    useEffect(() => {
        let active = true;
        const controller = new AbortController();
        setImage('');
        setError(false);

        (async () => {
            try {
                const publicAppUrl = await resolvePublicAppOrigin(controller.signal);
                const checkInUrl = new URL(`/check-in/${encodeURIComponent(token)}`, `${publicAppUrl.replace(/\/+$/, '')}/`).toString();
                const dataUrl = await QRCode.toDataURL(checkInUrl, { errorCorrectionLevel: 'M', margin: 2, width: 320 });
                if (active) setImage(dataUrl);
            } catch (generationError) {
                if ((generationError as Error).name === 'AbortError') return;
                console.error('Không thể tạo mã QR check-in:', generationError);
                if (active) setError(true);
            }
        })();

        return () => {
            active = false;
            controller.abort();
        };
    }, [token]);

    if (error) {
        return <p role="alert" className="rounded-lg bg-white px-3 py-2 text-sm font-medium text-red-700">Không tạo được mã QR. Vui lòng tải lại trang.</p>;
    }
    if (!image) {
        return <div aria-label="Đang tạo mã QR check-in" className="h-44 w-44 max-w-full animate-pulse rounded-lg bg-white/80" />;
    }
    return (
        <div className="flex shrink-0 flex-col items-center gap-2">
            <img src={image} alt="Mã QR xem lịch đặt sân" className="h-44 w-44 max-w-full rounded-lg bg-white p-2" />
            <a
                href={image}
                download="ma-qr-lich-dat-san.png"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50"
            >
                <Download className="h-3.5 w-3.5" />
                Tải mã QR
            </a>
        </div>
    );
}
